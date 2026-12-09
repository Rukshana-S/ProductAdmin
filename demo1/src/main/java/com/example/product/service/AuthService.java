package com.example.product.service;

import com.example.product.dto.AuthResponse;
import com.example.product.dto.ChangePasswordRequest;
import com.example.product.dto.LoginRequest;
import com.example.product.dto.RegisterRequest;
import com.example.product.dto.RegistrationStatusResponse;
import com.example.product.dto.UpdateProfileRequest;
import com.example.product.dto.UserResponse;
import com.example.product.entity.User;
import com.example.product.exception.BadRequestException;
import com.example.product.exception.DuplicateEmailException;
import com.example.product.exception.RegistrationClosedException;
import com.example.product.repository.UserRepository;
import com.example.product.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final String ADMIN_ROLE = "ADMIN";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public RegistrationStatusResponse getRegistrationStatus() {
        boolean open = userRepository.count() == 0;
        String message = open
                ? "Initial admin registration is available."
                : "Admin registration is closed because an administrator account already exists.";
        return new RegistrationStatusResponse(open, message);
    }

    @Transactional
    public UserResponse registerAdmin(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match.");
        }

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateEmailException("An account with this email address already exists.");
        }

        // Single-admin enforcement: permit registration only while no admin exists.
        if (userRepository.count() > 0) {
            throw new RegistrationClosedException(
                    "Admin registration is closed. Only the initial administrator account can be registered."
            );
        }

        String hashedPassword = passwordEncoder.encode(request.getPassword());
        User admin = new User(
                request.getName().trim(),
                normalizedEmail,
                hashedPassword,
                ADMIN_ROLE
        );

        User saved = userRepository.save(admin);
        return UserResponse.from(saved);
    }

    public AuthResponse loginAdmin(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        User admin = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Admin account not found"));

        if (!ADMIN_ROLE.equalsIgnoreCase(admin.getRole())) {
            throw new RegistrationClosedException("Administrator privileges are required.");
        }

        String token = jwtService.generateToken(admin);
        return new AuthResponse(token, UserResponse.from(admin));
    }

    public UserResponse getCurrentAdmin(String email) {
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase();
        User admin = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Admin account not found"));
        return UserResponse.from(admin);
    }

    @Transactional
    public UserResponse updateProfile(String currentEmail, UpdateProfileRequest request) {
        String normalizedCurrentEmail = currentEmail == null ? "" : currentEmail.trim().toLowerCase();
        User admin = userRepository.findByEmail(normalizedCurrentEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Admin account not found"));

        String newEmail = request.getEmail().trim().toLowerCase();
        if (!newEmail.equals(admin.getEmail()) && userRepository.existsByEmail(newEmail)) {
            throw new DuplicateEmailException("An account with this email address already exists.");
        }

        // Preserve existing role; never allow updating role through profile endpoint.
        admin.setName(request.getName().trim());
        admin.setEmail(newEmail);

        User saved = userRepository.save(admin);
        return UserResponse.from(saved);
    }

    @Transactional
    public void changePassword(String currentEmail, ChangePasswordRequest request) {
        String normalizedCurrentEmail = currentEmail == null ? "" : currentEmail.trim().toLowerCase();
        User admin = userRepository.findByEmail(normalizedCurrentEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Admin account not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), admin.getPassword())) {
            throw new BadRequestException("Current password is incorrect.");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("New password and confirm password do not match.");
        }

        if (passwordEncoder.matches(request.getNewPassword(), admin.getPassword())) {
            throw new BadRequestException("New password must be different from your current password.");
        }

        admin.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(admin);
    }
}

