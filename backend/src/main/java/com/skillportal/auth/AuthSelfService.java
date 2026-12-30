package com.skillportal.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillportal.admin.AdminDto;
import com.skillportal.admin.AdminRepository;
import com.skillportal.exception.BadRequestException;
import com.skillportal.exception.UnauthorizedException;
import com.skillportal.user.User;
import com.skillportal.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Year;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthSelfService {

    private final JdbcTemplate jdbcTemplate;
    private final AdminRepository adminRepository;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Value("${google.client-id:}")
    private String configuredGoogleClientId;

    public AuthSelfService(
            JdbcTemplate jdbcTemplate,
            AdminRepository adminRepository,
            UserRepository userRepository,
            AuthService authService,
            PasswordEncoder passwordEncoder,
            ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.adminRepository = adminRepository;
        this.userRepository = userRepository;
        this.authService = authService;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public String getGoogleClientId() {
        if (configuredGoogleClientId != null && !configuredGoogleClientId.isBlank()) {
            return configuredGoogleClientId.trim();
        }
        String env = System.getenv("GOOGLE_CLIENT_ID");
        return env != null ? env.trim() : "";
    }

    public List<AuthDto.DomainOption> getPublicDomains() {
        String sql = "SELECT id, title, description FROM courses " +
                     "WHERE is_published = TRUE AND is_deleted = FALSE " +
                     "ORDER BY order_index ASC, id ASC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AuthDto.DomainOption item = new AuthDto.DomainOption();
            item.setId(rs.getLong("id"));
            item.setTitle(rs.getString("title"));
            item.setDescription(rs.getString("description"));
            return item;
        });
    }

    @Transactional
    public AuthDto.AuthResponse registerStudent(AuthDto.StudentRegisterRequest req) {
        if (req.getFullName() == null || req.getFullName().trim().length() < 2) {
            throw new BadRequestException("Full name is required.");
        }
        if (req.getEmail() == null || !req.getEmail().contains("@")) {
            throw new BadRequestException("A valid email address is required.");
        }
        if (req.getPassword() == null || req.getPassword().length() < 6) {
            throw new BadRequestException("Password must be at least 6 characters long.");
        }
        if (req.getPhone() == null || req.getPhone().trim().length() < 7) {
            throw new BadRequestException("Valid mobile number is required.");
        }
        if (req.getCollege() == null || req.getCollege().trim().length() < 2) {
            throw new BadRequestException("College name is required.");
        }
        if (req.getCourseId() == null) {
            throw new BadRequestException("Please select your Domain.");
        }

        String cleanEmail = req.getEmail().trim().toLowerCase();
        if (adminRepository.existsByEmail(cleanEmail)) {
            throw new BadRequestException("An account with this email already exists. Please Sign In.");
        }

        Long userId = createStudentUser(
                req.getFullName().trim(),
                cleanEmail,
                req.getPassword(),
                req.getPhone().trim(),
                req.getCollege().trim(),
                req.getCourseId(),
                req.getSemesterOrYear(),
                null
        );

        User createdUser = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("Failed to retrieve created student account."));
        return authService.issueAuthResponse(createdUser);
    }

    @Transactional
    public AuthDto.GoogleAuthResponse authenticateWithGoogle(AuthDto.GoogleAuthRequest req) {
        String idToken = req.getIdToken();
        if (idToken == null || idToken.isBlank()) {
            throw new BadRequestException("Google credential token is required.");
        }

        JsonNode tokenInfo = verifyGoogleIdToken(idToken.trim());
        String email = tokenInfo.path("email").asText("").trim().toLowerCase();
        boolean emailVerified = "true".equalsIgnoreCase(tokenInfo.path("email_verified").asText(""));
        String fullName = tokenInfo.path("name").asText("").trim();
        String avatarUrl = tokenInfo.path("picture").asText("").trim();
        String aud = tokenInfo.path("aud").asText("").trim();

        if (email.isBlank() || !emailVerified) {
            throw new UnauthorizedException("Google account email is not verified.");
        }

        String expectedClientId = getGoogleClientId();
        if (!expectedClientId.isBlank() && !expectedClientId.equals(aud)) {
            throw new UnauthorizedException("Google token audience does not match this application.");
        }

        Optional<User> existingOpt = userRepository.findByEmail(email);
        if (existingOpt.isPresent()) {
            User existing = existingOpt.get();
            if (!"ACTIVE".equalsIgnoreCase(existing.getStatus())) {
                throw new UnauthorizedException("Your account is currently inactive. Please contact Admin.");
            }
            if (!"ROLE_STUDENT".equals(existing.getRole())) {
                throw new UnauthorizedException("Please use Admin login for administrator accounts.");
            }
            return new AuthDto.GoogleAuthResponse(
                    false,
                    existing.getEmail(),
                    existing.getFullName(),
                    avatarUrl,
                    authService.issueAuthResponse(existing)
            );
        }

        // First-time Google user: require Mobile Number, College Name, and Domain before finishing account creation
        if (req.getCourseId() == null
                || req.getPhone() == null || req.getPhone().trim().length() < 7
                || req.getCollege() == null || req.getCollege().trim().length() < 2) {
            return new AuthDto.GoogleAuthResponse(
                    true,
                    email,
                    fullName.isBlank() ? email.split("@")[0] : fullName,
                    avatarUrl,
                    null
            );
        }

        Long userId = createStudentUser(
                fullName.isBlank() ? email.split("@")[0] : fullName,
                email,
                UUID.randomUUID().toString(),
                req.getPhone().trim(),
                req.getCollege().trim(),
                req.getCourseId(),
                null,
                avatarUrl.isBlank() ? null : avatarUrl
        );

        User createdUser = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("Failed to create Google student account."));
        return new AuthDto.GoogleAuthResponse(
                false,
                createdUser.getEmail(),
                createdUser.getFullName(),
                avatarUrl,
                authService.issueAuthResponse(createdUser)
        );
    }

    private Long createStudentUser(
            String fullName,
            String email,
            String rawPassword,
            String phone,
            String college,
            Long courseId,
            String semesterOrYear,
            String avatarUrl) {
        AdminDto.StudentCreateRequest dto = new AdminDto.StudentCreateRequest();
        dto.setFullName(fullName);
        dto.setEmail(email);
        dto.setStudentCode(generateUniqueStudentCode());
        dto.setPhone(phone);
        dto.setCollege(college);
        dto.setCourseId(courseId);
        dto.setSemesterOrYear(semesterOrYear);
        dto.setAvatarUrl(avatarUrl);
        dto.setStatus("ACTIVE");
        String passwordHash = passwordEncoder.encode(rawPassword);
        return adminRepository.createStudent(dto, passwordHash);
    }

    private String generateUniqueStudentCode() {
        String year = String.valueOf(Year.now().getValue());
        for (int i = 0; i < 8; i++) {
            String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 5).toUpperCase();
            String candidate = "STU-" + year + "-" + suffix;
            if (!adminRepository.existsByStudentCode(candidate)) {
                return candidate;
            }
        }
        return "STU-" + year + "-" + (System.currentTimeMillis() % 100000);
    }

    private JsonNode verifyGoogleIdToken(String idToken) {
        try {
            String encoded = URLEncoder.encode(idToken, StandardCharsets.UTF_8);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://oauth2.googleapis.com/tokeninfo?id_token=" + encoded))
                    .timeout(Duration.ofSeconds(10))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new UnauthorizedException("Invalid or expired Google Sign-In token.");
            }
            return objectMapper.readTree(response.body());
        } catch (UnauthorizedException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BadRequestException("Could not verify Google Sign-In token right now.");
        }
    }
}
