package com.skillportal.auth;

import com.skillportal.common.ApiResponse;
import com.skillportal.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Endpoints for Student & Admin authentication, self-registration, Google Sign-In, token refresh, and logout")
public class AuthController {

    private final AuthService authService;
    private final AuthSelfService authSelfService;

    public AuthController(AuthService authService, AuthSelfService authSelfService) {
        this.authService = authService;
        this.authSelfService = authSelfService;
    }

    @GetMapping("/domains")
    @Operation(summary = "List public Domains and OAuth config for Login & Create Account page")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPublicDomainsAndConfig() {
        List<AuthDto.DomainOption> domains = authSelfService.getPublicDomains();
        String googleClientId = authSelfService.getGoogleClientId();
        return ResponseEntity.ok(ApiResponse.success(Map.of(
                "domains", domains,
                "googleClientId", googleClientId
        )));
    }

    @PostMapping("/register")
    @Operation(summary = "Self-register a new student account and issue login tokens immediately")
    public ResponseEntity<ApiResponse<AuthDto.AuthResponse>> registerStudent(
            @Valid @RequestBody AuthDto.StudentRegisterRequest request) {
        AuthDto.AuthResponse response = authSelfService.registerStudent(request);
        return ResponseEntity.ok(ApiResponse.success("Account created and signed in successfully", response));
    }

    @PostMapping("/google")
    @Operation(summary = "Sign in or register student via verified Google ID token")
    public ResponseEntity<ApiResponse<AuthDto.GoogleAuthResponse>> googleSignIn(
            @RequestBody AuthDto.GoogleAuthRequest request) {
        AuthDto.GoogleAuthResponse response = authSelfService.authenticateWithGoogle(request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/login")
    @Operation(summary = "Unified Login with Email/Student ID and Password")
    public ResponseEntity<ApiResponse<AuthDto.AuthResponse>> login(@Valid @RequestBody AuthDto.LoginRequest request) {
        AuthDto.AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/student/login")
    @Operation(summary = "Student Login with Student ID or Email and Password")
    public ResponseEntity<ApiResponse<AuthDto.AuthResponse>> studentLogin(@Valid @RequestBody AuthDto.LoginRequest request) {
        AuthDto.AuthResponse response = authService.loginStudent(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/admin/login")
    @Operation(summary = "Admin Login with Admin Email and Password")
    public ResponseEntity<ApiResponse<AuthDto.AuthResponse>> adminLogin(@Valid @RequestBody AuthDto.LoginRequest request) {
        AuthDto.AuthResponse response = authService.loginAdmin(request);
        return ResponseEntity.ok(ApiResponse.success("Admin login successful", response));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh JWT Access Token using Refresh Token")
    public ResponseEntity<ApiResponse<AuthDto.AuthResponse>> refresh(@Valid @RequestBody AuthDto.RefreshTokenRequest request) {
        AuthDto.AuthResponse response = authService.refreshToken(request);
        return ResponseEntity.ok(ApiResponse.success("Token refreshed successfully", response));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke Refresh Token and Logout")
    public ResponseEntity<ApiResponse<Void>> logout(@RequestBody(required = false) AuthDto.RefreshTokenRequest request) {
        if (request != null) {
            authService.logout(request.getRefreshToken());
        }
        return ResponseEntity.ok(ApiResponse.success("Logged out successfully", null));
    }

    @PostMapping({"/password-change", "/change-password"})
    @Operation(summary = "Change Password for current authenticated user")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AuthDto.PasswordChangeRequest request) {
        authService.changePassword(principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Password updated successfully", null));
    }
}
