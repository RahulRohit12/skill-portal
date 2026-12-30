package com.skillportal.common;

import com.skillportal.coding.RealJavaExecutor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.lang.management.ManagementFactory;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
@Tag(name = "Health Check", description = "Public liveness and database keep-alive endpoint")
public class HealthController {

    private final JdbcTemplate jdbcTemplate;
    private final RealJavaExecutor compilerExecutor;

    public HealthController(JdbcTemplate jdbcTemplate, RealJavaExecutor compilerExecutor) {
        this.jdbcTemplate = jdbcTemplate;
        this.compilerExecutor = compilerExecutor;
    }

    @GetMapping
    @Operation(summary = "System liveness probe, DB check, and compiler status")
    public ResponseEntity<Map<String, Object>> getHealth() {
        Map<String, Object> status = new HashMap<>();
        status.put("status", "UP");
        status.put("service", "skill-portal-backend");
        status.put("timestamp", Instant.now().toString());
        status.put("uptimeSeconds", ManagementFactory.getRuntimeMXBean().getUptime() / 1000);
        try {
            status.put("compilers", compilerExecutor.getCompilerHealth(false));
        } catch (Exception e) {
            status.put("compilers", Map.of("error", e.getMessage() != null ? e.getMessage() : "unavailable"));
        }

        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            status.put("database", "CONNECTED");
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            status.put("database", "DEGRADED: " + e.getMessage());
            status.put("status", "DEGRADED");
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(status);
        }
    }

    @GetMapping("/compilers")
    @Operation(summary = "Run real OpenJDK 21 and Python 3 smoke execution diagnostics")
    public ResponseEntity<Map<String, Object>> getCompilerDiagnostics(
            @RequestParam(defaultValue = "false") boolean refresh) {
        return ResponseEntity.ok(compilerExecutor.getCompilerHealth(refresh));
    }
}
