package com.skillportal.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillportal.common.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private static final List<String> MODELS = List.of(
            "gemini-2.0-flash",
            "gemini-2.5-flash",
            "gemini-1.5-flash-latest",
            "gemini-1.5-flash"
    );

    @Value("${GEMINI_API_KEY:}")
    private String serverGeminiKey;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public AiController(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatus() {
        boolean configured = serverGeminiKey != null && !serverGeminiKey.isBlank();
        return ResponseEntity.ok(ApiResponse.success(Map.of(
                "serverKeyConfigured", configured,
                "defaultModel", "gemini-2.0-flash"
        )));
    }

    @PostMapping("/gemini")
    public ResponseEntity<ApiResponse<Map<String, String>>> generate(
            @RequestBody Map<String, String> body
    ) {
        String prompt = body != null ? body.getOrDefault("prompt", "").trim() : "";
        String clientKey = body != null ? body.getOrDefault("apiKey", "").trim() : "";
        String keyToUse = (serverGeminiKey != null && !serverGeminiKey.isBlank())
                ? serverGeminiKey.trim()
                : clientKey;

        if (prompt.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Prompt is required."));
        }
        if (keyToUse.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("No Gemini API key configured."));
        }

        String lastError = "Unable to connect to Gemini.";
        for (String model : MODELS) {
            try {
                String payload = objectMapper.writeValueAsString(Map.of(
                        "contents", List.of(Map.of(
                                "parts", List.of(Map.of("text", prompt))
                        ))
                ));

                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/"
                                + model + ":generateContent?key=" + keyToUse))
                        .timeout(Duration.ofSeconds(20))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(payload))
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                JsonNode root = objectMapper.readTree(resp.body());

                if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                    JsonNode textNode = root.path("candidates").path(0)
                            .path("content").path("parts").path(0).path("text");
                    if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                        return ResponseEntity.ok(ApiResponse.success(Map.of(
                                "text", textNode.asText(),
                                "model", model
                        )));
                    }
                }
                String errMsg = root.path("error").path("message").asText("");
                if (!errMsg.isEmpty()) {
                    lastError = errMsg;
                    if (!errMsg.contains("not found") && !errMsg.contains("not supported") && resp.statusCode() != 404) {
                        break;
                    }
                }
            } catch (Exception ex) {
                lastError = ex.getMessage();
            }
        }

        return ResponseEntity.status(502).body(ApiResponse.error(lastError));
    }
}
