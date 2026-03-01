package com.example.realtimechat.service;

import com.example.realtimechat.dto.auth.AuthLoginRequest;
import com.example.realtimechat.dto.auth.AuthRefreshRequest;
import com.example.realtimechat.dto.auth.AuthRegisterRequest;
import com.example.realtimechat.dto.auth.AuthResponse;
import com.example.realtimechat.exception.ApiException;
import com.example.realtimechat.model.User;
import com.example.realtimechat.model.UserRole;
import com.example.realtimechat.repository.UserRepository;
import com.example.realtimechat.security.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;
//Xử lý logic đăng ký, login, refresh token
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public void register(AuthRegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already exists");
        }
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new ApiException(HttpStatus.CONFLICT, "Username already exists");
        }

        String hash = passwordEncoder.encode(req.getPassword());
        User user = new User(req.getUsername(), req.getEmail(), hash, Set.of(UserRole.MEMBER));
        userRepository.save(user);
    }

    public AuthResponse login(AuthLoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        String access = jwtService.generateAccessToken(user.getId(), user.getEmail(), user.getRoles());
        String refresh = jwtService.generateRefreshToken(user.getId());
        return new AuthResponse(access, refresh);
    }

    public AuthResponse refresh(AuthRefreshRequest req) {
        try {
            Jws<Claims> jws = jwtService.parse(req.getRefreshToken());
            if (!jwtService.isRefreshToken(jws)) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
            }

            String userId = jws.getBody().getSubject();
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));

            String access = jwtService.generateAccessToken(user.getId(), user.getEmail(), user.getRoles());
            String refresh = jwtService.generateRefreshToken(user.getId()); // rotate refresh
            return new AuthResponse(access, refresh);
        } catch (JwtException ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
        }
    }
}