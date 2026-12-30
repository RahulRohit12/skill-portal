package com.skillportal.auth;

import com.skillportal.exception.ApiException;
import com.skillportal.exception.UnauthorizedException;
import com.skillportal.security.JwtTokenProvider;
import com.skillportal.security.UserPrincipal;
import com.skillportal.user.StudentProfileRepository;
import com.skillportal.user.User;
import com.skillportal.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AuthServiceTest {

    private UserRepository userRepository;
    private StudentProfileRepository studentProfileRepository;
    private RefreshTokenRepository refreshTokenRepository;
    private JwtTokenProvider tokenProvider;
    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        studentProfileRepository = mock(StudentProfileRepository.class);
        refreshTokenRepository = mock(RefreshTokenRepository.class);
        tokenProvider = mock(JwtTokenProvider.class);
        passwordEncoder = new BCryptPasswordEncoder(4);

        authService = new AuthService(
                userRepository,
                studentProfileRepository,
                refreshTokenRepository,
                tokenProvider,
                passwordEncoder
        );
    }

    @Test
    void loginStudent_SuccessByStudentId() {
        User user = new User(2L, "diggaviprajwal55@gmail.com", passwordEncoder.encode("Student@123"), "Shiva Kumar", "ROLE_STUDENT", "ACTIVE");
        StudentProfileRepository.StudentRecord profile = new StudentProfileRepository.StudentRecord();
        profile.setStudentIdNumber("STU-2026-001");

        when(userRepository.findByEmail("STU-2026-001")).thenReturn(Optional.empty());
        when(userRepository.findByStudentId("STU-2026-001")).thenReturn(Optional.of(user));
        when(studentProfileRepository.findByUserId(2L)).thenReturn(Optional.of(profile));
        when(tokenProvider.generateAccessToken(any(UserPrincipal.class))).thenReturn("access-jwt");
        when(tokenProvider.generateRefreshToken()).thenReturn("refresh-tok");
        when(tokenProvider.getRefreshExpirationMs()).thenReturn(604800000L);

        AuthDto.LoginRequest req = new AuthDto.LoginRequest();
        req.setIdentifier("  STU-2026-001  ");
        req.setPassword("Student@123");

        AuthDto.AuthResponse resp = authService.loginStudent(req);

        assertEquals("access-jwt", resp.getAccessToken());
        assertEquals("refresh-tok", resp.getRefreshToken());
        assertEquals("ROLE_STUDENT", resp.getUser().getRole());
        assertEquals("STU-2026-001", resp.getUser().getStudentIdNumber());
        verify(refreshTokenRepository).save(eq(2L), eq("refresh-tok"), any());
    }

    @Test
    void loginStudent_RejectsInactiveAccount() {
        User user = new User(3L, "inactive@skillportal.com", passwordEncoder.encode("Student@123"), "Inactive User", "ROLE_STUDENT", "INACTIVE");
        when(userRepository.findByEmail("inactive@skillportal.com")).thenReturn(Optional.of(user));

        AuthDto.LoginRequest req = new AuthDto.LoginRequest();
        req.setIdentifier("inactive@skillportal.com");
        req.setPassword("Student@123");

        UnauthorizedException ex = assertThrows(UnauthorizedException.class, () -> authService.loginStudent(req));
        assertTrue(ex.getMessage().toLowerCase().contains("inactive"));
    }

    @Test
    void loginAdmin_RejectsStudentRole() {
        User user = new User(2L, "diggaviprajwal55@gmail.com", passwordEncoder.encode("Student@123"), "Shiva Kumar", "ROLE_STUDENT", "ACTIVE");
        when(userRepository.findByEmail("diggaviprajwal55@gmail.com")).thenReturn(Optional.of(user));

        AuthDto.LoginRequest req = new AuthDto.LoginRequest();
        req.setIdentifier("diggaviprajwal55@gmail.com");
        req.setPassword("Student@123");

        assertThrows(UnauthorizedException.class, () -> authService.loginAdmin(req));
    }

    @Test
    void loginAdmin_Success() {
        User admin = new User(1L, "admin@skillportal.com", passwordEncoder.encode("Admin@123"), "System Administrator", "ROLE_ADMIN", "ACTIVE");
        when(userRepository.findByEmail("admin@skillportal.com")).thenReturn(Optional.of(admin));
        when(tokenProvider.generateAccessToken(any(UserPrincipal.class))).thenReturn("admin-jwt");
        when(tokenProvider.generateRefreshToken()).thenReturn("admin-refresh");
        when(tokenProvider.getRefreshExpirationMs()).thenReturn(604800000L);

        AuthDto.LoginRequest req = new AuthDto.LoginRequest();
        req.setIdentifier("admin@skillportal.com");
        req.setPassword("Admin@123");

        AuthDto.AuthResponse resp = authService.loginAdmin(req);

        assertEquals("admin-jwt", resp.getAccessToken());
        assertEquals("ROLE_ADMIN", resp.getUser().getRole());
    }

    @Test
    void loginStudent_LocksAccountAfterMaxAttempts() {
        User user = new User(2L, "diggaviprajwal55@gmail.com", passwordEncoder.encode("Student@123"), "Shiva Kumar", "ROLE_STUDENT", "ACTIVE");
        user.setFailedLoginAttempts(4);
        when(userRepository.findByEmail("diggaviprajwal55@gmail.com")).thenReturn(Optional.of(user));

        AuthDto.LoginRequest req = new AuthDto.LoginRequest();
        req.setIdentifier("diggaviprajwal55@gmail.com");
        req.setPassword("WrongPass");

        ApiException ex = assertThrows(ApiException.class, () -> authService.loginStudent(req));
        assertEquals("ACCOUNT_LOCKED", ex.getCode());
        verify(userRepository).lockUser(eq(2L), any());
    }
}
