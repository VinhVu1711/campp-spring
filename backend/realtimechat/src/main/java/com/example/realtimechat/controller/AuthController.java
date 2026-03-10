package com.example.realtimechat.controller;

import com.example.realtimechat.dto.auth.AuthLoginRequest;
import com.example.realtimechat.dto.auth.AuthLogoutRequest;
import com.example.realtimechat.dto.auth.AuthRefreshRequest;
import com.example.realtimechat.dto.auth.AuthRegisterRequest;
import com.example.realtimechat.dto.auth.AuthResponse;
import com.example.realtimechat.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

// REST API xác thực: register, login, refresh, logout
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody AuthRegisterRequest req) {
        authService.register(req);
        return ResponseEntity.ok().body(Map.of("message", "Registered successfully"));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthLoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody AuthRefreshRequest req) {
        return ResponseEntity.ok(authService.refresh(req));
    }

    /**
     * Logout: thu hồi refresh token.
     * Client phải xóa cả access token và refresh token khỏi bộ nhớ sau khi gọi
     * endpoint này.
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout(@Valid @RequestBody AuthLogoutRequest req) {
        authService.logout(req.getRefreshToken());
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }
}