package com.example.realtimechat.service;

import com.example.realtimechat.dto.auth.AuthLoginRequest;
import com.example.realtimechat.dto.auth.AuthRefreshRequest;
import com.example.realtimechat.dto.auth.AuthRegisterRequest;
import com.example.realtimechat.dto.auth.AuthResponse;
import com.example.realtimechat.exception.ApiException;
import com.example.realtimechat.model.TokenBlacklist;
import com.example.realtimechat.model.User;
import com.example.realtimechat.model.UserRole;
import com.example.realtimechat.repository.TokenBlacklistRepository;
import com.example.realtimechat.repository.UserRepository;
import com.example.realtimechat.security.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Set;

// Xử lý logic đăng ký, login, refresh token, logout
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenBlacklistRepository blacklistRepository;

    public AuthService(UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            TokenBlacklistRepository blacklistRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.blacklistRepository = blacklistRepository;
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

            // Kiểm tra token có bị blacklist (đã logout) không
            String tokenHash = hashToken(req.getRefreshToken());
            if (blacklistRepository.existsByTokenHash(tokenHash)) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token has been revoked");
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

    /**
     * Logout: thu hồi refresh token bằng cách blacklist nó.
     * Access token không bị thu hồi (short-lived – trade-off chuẩn của stateless
     * JWT).
     */
    public void logout(String refreshToken) {
        try {
            Jws<Claims> jws = jwtService.parse(refreshToken);
            if (!jwtService.isRefreshToken(jws)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Provided token is not a refresh token");
            }

            // Hash trước khi lưu – không lưu raw token
            String tokenHash = hashToken(refreshToken);

            // Idempotent: nếu đã blacklist rồi thì bỏ qua
            if (blacklistRepository.existsByTokenHash(tokenHash)) {
                return;
            }

            // Lấy thời điểm hết hạn từ token để TTL index tự xóa document
            Instant expiresAt = jws.getBody().getExpiration().toInstant();
            blacklistRepository.save(new TokenBlacklist(tokenHash, expiresAt));

        } catch (JwtException ex) {
            // Token đã hết hạn hoặc invalid → coi như đã logout
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired refresh token");
        }
    }

    /** SHA-256 hash của token string */
    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encoded = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(encoded);
        } catch (NoSuchAlgorithmException e) {
            // SHA-256 luôn có mặt trong JDK – không bao giờ xảy ra
            throw new RuntimeException("SHA-256 not available", e);
        }
    }
}