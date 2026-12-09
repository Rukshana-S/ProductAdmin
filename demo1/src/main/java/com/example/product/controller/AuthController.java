package com.example.product.controller;

import com.example.product.dto.AuthResponse;
import com.example.product.dto.ChangePasswordRequest;
import com.example.product.dto.LoginRequest;
import com.example.product.dto.RegisterRequest;
import com.example.product.dto.RegistrationStatusResponse;
import com.example.product.dto.UpdateProfileRequest;
import com.example.product.dto.UserResponse;
import com.example.product.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/registration-status")
    public ResponseEntity<RegistrationStatusResponse> getRegistrationStatus() {
        return ResponseEntity.ok(authService.getRegistrationStatus());
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegisterRequest request) {
        UserResponse created = authService.registerAdmin(request);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", "Admin account registered successfully.");
        body.put("user", created);
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.loginAdmin(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentAdmin(Authentication authentication) {
        return ResponseEntity.ok(authService.getCurrentAdmin(authentication.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(authService.updateProfile(authentication.getName(), request));
    }

    @PutMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(authentication.getName(), request);
        Map<String, String> body = new LinkedHashMap<>();
        body.put("message", "Password updated successfully.");
        return ResponseEntity.ok(body);
    }
}

