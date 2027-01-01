package com.skillportal.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillportal.common.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.core.io.ClassPathResource;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private static final List<String> GEMINI_MODELS = List.of(
            "gemini-2.5-flash-lite",
            "gemini-2.5-flash",
            "gemini-3-flash-preview",
            "gemini-2.0-flash"
    );

    private static final List<String> GROQ_MODELS = List.of(
            "openai/gpt-oss-120b",
            "openai/gpt-oss-20b",
            "meta-llama/llama-4-scout-17b-16e-instruct",
            "llama-3.3-70b-versatile"
    );

    private static final List<String> OPENROUTER_FREE_MODELS = List.of(
            "openrouter/free",
            "nvidia/nemotron-3.5-lightning:free",
            "meta-llama/llama-3.3-70b-instruct:free",
            "mistralai/mistral-small-3.1-24b-instruct:free"
    );

    private static final List<String> MISTRAL_FREE_MODELS = List.of(
            "mistral-small-latest",
            "open-mistral-nemo",
            "codestral-latest"
    );

    private static final List<String> CLOUDFLARE_MODELS = List.of(
            "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
            "@cf/meta/llama-3.1-8b-instruct-fast",
            "@cf/qwen/qwen2.5-coder-32b-instruct"
    );

    private volatile long geminiTtsCooldownUntilMs = 0L;

    @Value("${GEMINI_API_KEY:}")
    private String serverGeminiKey;

    @Value("${ELEVENLABS_API_KEY:}")
    private String serverElevenLabsKey;

    @Value("${GROQ_API_KEY:}")
    private String serverGroqKey;

    @Value("${OPENROUTER_API_KEY:}")
    private String serverOpenRouterKey;

    @Value("${MISTRAL_API_KEY:}")
    private String serverMistralKey;

    @Value("${CLOUDFLARE_API_TOKEN:}")
    private String serverCloudflareToken;

    @Value("${CLOUDFLARE_ACCOUNT_ID:}")
    private String serverCloudflareAccountId;

    @Value("${SARVAM_API_KEY:}")
    private String serverSarvamKey;

    @Value("${DEEPGRAM_API_KEY:}")
    private String serverDeepgramKey;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public AiController(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_2)
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    private static String firstNonBlank(String primary, String fallback) {
        if (primary != null && !primary.trim().isEmpty()) return primary.trim();
        if (fallback != null && !fallback.trim().isEmpty()) return fallback.trim();
        return "";
    }

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatus() {
        boolean configured = serverGeminiKey != null && !serverGeminiKey.isBlank();
        boolean elevenConfigured = serverElevenLabsKey != null && !serverElevenLabsKey.isBlank();
        Map<String, Boolean> providers = new HashMap<>();
        providers.put("gemini", configured);
        providers.put("groq", serverGroqKey != null && !serverGroqKey.isBlank());
        providers.put("openrouter", serverOpenRouterKey != null && !serverOpenRouterKey.isBlank());
        providers.put("mistral", serverMistralKey != null && !serverMistralKey.isBlank());
        providers.put("cloudflare", (serverCloudflareToken != null && !serverCloudflareToken.isBlank())
                && (serverCloudflareAccountId != null && !serverCloudflareAccountId.isBlank()));
        providers.put("elevenlabs", elevenConfigured);
        providers.put("sarvam", serverSarvamKey != null && !serverSarvamKey.isBlank());
        providers.put("deepgram", serverDeepgramKey != null && !serverDeepgramKey.isBlank());

        return ResponseEntity.ok(ApiResponse.success(Map.of(
                "serverKeyConfigured", configured,
                "elevenLabsConfigured", elevenConfigured,
                "defaultModel", "gemini-2.5-flash-lite",
                "providers", providers
        )));
    }

    @PostMapping("/gemini")
    public ResponseEntity<ApiResponse<Map<String, String>>> generate(
            @RequestBody Map<String, Object> body
    ) {
        String prompt = body != null && body.get("prompt") != null ? String.valueOf(body.get("prompt")).trim() : "";
        String clientKey = body != null && body.get("apiKey") != null ? String.valueOf(body.get("apiKey")).trim() : "";
        boolean jsonMode = body != null && Boolean.parseBoolean(String.valueOf(body.getOrDefault("jsonMode", "false")));
        String audioBase64 = body != null && body.get("audioBase64") != null ? String.valueOf(body.get("audioBase64")).trim() : "";
        String rawMime = body != null && body.get("audioMimeType") != null ? String.valueOf(body.get("audioMimeType")).trim() : "audio/webm";
        String cleanAudioMime = rawMime.contains(";") ? rawMime.substring(0, rawMime.indexOf(';')).trim() : rawMime;
        if (cleanAudioMime.isEmpty()) cleanAudioMime = "audio/webm";
        String keyToUse = firstNonBlank(serverGeminiKey, clientKey);

        if (prompt.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Prompt is required."));
        }
        if (keyToUse.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("No Gemini API key configured."));
        }

        Map<String, String> res = callGeminiGenerate(prompt, keyToUse, jsonMode, audioBase64, cleanAudioMime, "");
        if (res.containsKey("text")) {
            return ResponseEntity.ok(ApiResponse.success(Map.of(
                    "text", res.get("text"),
                    "model", res.getOrDefault("model", "gemini-2.5-flash-lite")
            )));
        }
        return ResponseEntity.status(502).body(ApiResponse.error(res.getOrDefault("error", "Unable to connect to Gemini.")));
    }

    /**
     * Unified Multi-Provider AI endpoint supporting Google Gemini, Groq (+ Whisper audio STT),
     * OpenRouter (free :free models strictly enforced), Mistral (free tier), and Cloudflare Workers AI.
     */
    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<Map<String, String>>> generateUnified(
            @RequestBody Map<String, Object> body
    ) {
        if (body == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Request body is required."));
        }
        String prompt = body.get("prompt") != null ? String.valueOf(body.get("prompt")).trim() : "";
        if (prompt.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Prompt is required."));
        }

        String requestedProvider = body.get("provider") != null
                ? String.valueOf(body.get("provider")).trim().toLowerCase()
                : "auto";
        String requestedModel = body.get("model") != null ? String.valueOf(body.get("model")).trim() : "";
        boolean jsonMode = Boolean.parseBoolean(String.valueOf(body.getOrDefault("jsonMode", "false")));
        String audioBase64 = body.get("audioBase64") != null ? String.valueOf(body.get("audioBase64")).trim() : "";
        String rawMime = body.get("audioMimeType") != null ? String.valueOf(body.get("audioMimeType")).trim() : "audio/webm";
        String cleanAudioMime = rawMime.contains(";") ? rawMime.substring(0, rawMime.indexOf(';')).trim() : rawMime;
        if (cleanAudioMime.isEmpty()) cleanAudioMime = "audio/webm";

        String geminiKey = firstNonBlank(
                body.get("geminiKey") != null ? String.valueOf(body.get("geminiKey")) : "",
                firstNonBlank(body.get("apiKey") != null ? String.valueOf(body.get("apiKey")) : "", serverGeminiKey)
        );
        String groqKey = firstNonBlank(body.get("groqKey") != null ? String.valueOf(body.get("groqKey")) : "", serverGroqKey);
        String openRouterKey = firstNonBlank(body.get("openrouterKey") != null ? String.valueOf(body.get("openrouterKey")) : "", serverOpenRouterKey);
        String mistralKey = firstNonBlank(body.get("mistralKey") != null ? String.valueOf(body.get("mistralKey")) : "", serverMistralKey);
        String cfToken = firstNonBlank(body.get("cloudflareToken") != null ? String.valueOf(body.get("cloudflareToken")) : "", serverCloudflareToken);
        String cfAccount = firstNonBlank(body.get("cloudflareAccountId") != null ? String.valueOf(body.get("cloudflareAccountId")) : "", serverCloudflareAccountId);

        // Optional Whisper audio transcription whenever Groq key is available and spoken audio is attached
        String whisperTranscript = "";
        if (!audioBase64.isEmpty() && !groqKey.isEmpty() && audioBase64.length() < 3_500_000) {
            whisperTranscript = transcribeWithGroqWhisper(audioBase64, cleanAudioMime, groqKey);
        }

        String enrichedPrompt = (!whisperTranscript.isEmpty())
                ? prompt + "\n\n[Groq Whisper High-Accuracy Audio Transcript]: \"" + whisperTranscript + "\""
                : prompt;

        // Build ordered provider attempts
        List<String> order = new ArrayList<>();
        if (!"auto".equals(requestedProvider) && !requestedProvider.isEmpty()) {
            order.add(requestedProvider);
        } else {
            if (!geminiKey.isEmpty()) order.add("gemini");
            if (!groqKey.isEmpty()) order.add("groq");
            if (!openRouterKey.isEmpty()) order.add("openrouter");
            if (!mistralKey.isEmpty()) order.add("mistral");
            if (!cfToken.isEmpty() && !cfAccount.isEmpty()) order.add("cloudflare");
        }

        if (order.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error(
                    "No AI provider key configured. Add a Gemini, Groq, OpenRouter, Mistral, or Cloudflare Workers AI key."
            ));
        }

        String lastError = "Unable to connect to any configured AI provider.";
        for (String p : order) {
            Map<String, String> attempt = null;
            switch (p) {
                case "gemini":
                    if (!geminiKey.isEmpty()) {
                        attempt = callGeminiGenerate(enrichedPrompt, geminiKey, jsonMode, audioBase64, cleanAudioMime, requestedModel);
                    } else {
                        lastError = "Google Gemini API key is missing.";
                    }
                    break;
                case "groq":
                    if (!groqKey.isEmpty()) {
                        attempt = callOpenAiCompat(
                                "groq",
                                "https://api.groq.com/openai/v1/chat/completions",
                                groqKey,
                                buildModelList(requestedModel, GROQ_MODELS, false),
                                enrichedPrompt,
                                jsonMode,
                                null
                        );
                    } else {
                        lastError = "Groq API key is missing.";
                    }
                    break;
                case "openrouter":
                    if (!openRouterKey.isEmpty()) {
                        attempt = callOpenAiCompat(
                                "openrouter",
                                "https://openrouter.ai/api/v1/chat/completions",
                                openRouterKey,
                                buildModelList(requestedModel, OPENROUTER_FREE_MODELS, true),
                                enrichedPrompt,
                                jsonMode,
                                Map.of("HTTP-Referer", "https://skill-portal-three.vercel.app", "X-Title", "Skillex Learning")
                        );
                    } else {
                        lastError = "OpenRouter API key is missing.";
                    }
                    break;
                case "mistral":
                    if (!mistralKey.isEmpty()) {
                        attempt = callOpenAiCompat(
                                "mistral",
                                "https://api.mistral.ai/v1/chat/completions",
                                mistralKey,
                                buildModelList(requestedModel, MISTRAL_FREE_MODELS, false),
                                enrichedPrompt,
                                jsonMode,
                                null
                        );
                    } else {
                        lastError = "Mistral API key is missing.";
                    }
                    break;
                case "cloudflare":
                    if (!cfToken.isEmpty() && !cfAccount.isEmpty()) {
                        attempt = callCloudflareWorkersAi(
                                cfAccount,
                                cfToken,
                                buildModelList(requestedModel, CLOUDFLARE_MODELS, false),
                                enrichedPrompt
                        );
                    } else {
                        lastError = "Cloudflare Account ID and Workers AI API Token are required.";
                    }
                    break;
                default:
                    lastError = "Unsupported AI provider: " + p;
                    break;
            }

            if (attempt != null && attempt.containsKey("text")) {
                Map<String, String> out = new HashMap<>();
                out.put("text", attempt.get("text"));
                out.put("model", attempt.getOrDefault("model", requestedModel));
                out.put("provider", p);
                if (!whisperTranscript.isEmpty()) {
                    out.put("heardTranscript", whisperTranscript);
                }
                return ResponseEntity.ok(ApiResponse.success(out));
            }
            if (attempt != null && attempt.containsKey("error")) {
                lastError = attempt.get("error");
            }
        }

        return ResponseEntity.status(502).body(ApiResponse.error(lastError));
    }

    private static List<String> buildModelList(String preferred, List<String> defaults, boolean requireFreeSuffix) {
        List<String> list = new ArrayList<>();
        if (preferred != null && !preferred.isEmpty()) {
            if (!requireFreeSuffix || preferred.endsWith(":free") || "openrouter/free".equals(preferred)) {
                list.add(preferred);
            }
        }
        for (String d : defaults) {
            if (!list.contains(d)) list.add(d);
        }
        return list;
    }

    private Map<String, String> callGeminiGenerate(
            String prompt,
            String keyToUse,
            boolean jsonMode,
            String audioBase64,
            String cleanAudioMime,
            String preferredModel
    ) {
        String lastError = "Unable to connect to Gemini.";
        List<String> models = buildModelList(preferredModel, GEMINI_MODELS, false);
        for (String model : models) {
            try {
                List<Map<String, Object>> parts = new ArrayList<>();
                parts.add(Map.of("text", prompt));
                if (audioBase64 != null && !audioBase64.isEmpty() && audioBase64.length() < 3_500_000) {
                    parts.add(Map.of("inlineData", Map.of(
                            "mimeType", cleanAudioMime,
                            "data", audioBase64
                    )));
                }

                Map<String, Object> reqBody = new HashMap<>();
                reqBody.put("contents", List.of(Map.of("parts", parts)));

                if (jsonMode) {
                    Map<String, Object> genCfg = new HashMap<>();
                    genCfg.put("responseMimeType", "application/json");
                    genCfg.put("temperature", 0.55);
                    genCfg.put("maxOutputTokens", (audioBase64 != null && !audioBase64.isEmpty()) ? 600 : 520);
                    if (model.contains("2.5")) {
                        genCfg.put("thinkingConfig", Map.of("thinkingBudget", 0));
                    }
                    reqBody.put("generationConfig", genCfg);
                }

                String payload = objectMapper.writeValueAsString(reqBody);
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/"
                                + model + ":generateContent?key=" + keyToUse))
                        .timeout(Duration.ofSeconds((audioBase64 != null && !audioBase64.isEmpty()) ? 12 : 8))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(payload))
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                JsonNode root = objectMapper.readTree(resp.body());

                if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                    JsonNode textNode = root.path("candidates").path(0)
                            .path("content").path("parts").path(0).path("text");
                    if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                        return Map.of("text", textNode.asText(), "model", model);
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
                lastError = ex.getMessage() != null ? ex.getMessage() : "Gemini error";
            }
        }
        return Map.of("error", lastError);
    }

    private Map<String, String> callOpenAiCompat(
            String providerName,
            String endpointUrl,
            String apiKey,
            List<String> models,
            String prompt,
            boolean jsonMode,
            Map<String, String> extraHeaders
    ) {
        String lastError = "Unable to connect to " + providerName + ".";
        for (String model : models) {
            try {
                Map<String, Object> reqBody = new HashMap<>();
                reqBody.put("model", model);
                reqBody.put("messages", List.of(
                        Map.of("role", "system", "content", "You are a warm, experienced Indian IT technical interviewer. Respond concisely and strictly follow requested output formatting."),
                        Map.of("role", "user", "content", prompt)
                ));
                reqBody.put("temperature", 0.55);
                reqBody.put("max_tokens", 560);
                if (jsonMode && !"openrouter".equals(providerName)) {
                    reqBody.put("response_format", Map.of("type", "json_object"));
                }

                String payload = objectMapper.writeValueAsString(reqBody);
                HttpRequest.Builder builder = HttpRequest.newBuilder()
                        .uri(URI.create(endpointUrl))
                        .timeout(Duration.ofSeconds(12))
                        .header("Authorization", "Bearer " + apiKey)
                        .header("Content-Type", "application/json");
                if (extraHeaders != null) {
                    extraHeaders.forEach(builder::header);
                }

                HttpResponse<String> resp = httpClient.send(builder.POST(HttpRequest.BodyPublishers.ofString(payload)).build(),
                        HttpResponse.BodyHandlers.ofString());
                JsonNode root = objectMapper.readTree(resp.body());

                if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                    String text = root.path("choices").path(0).path("message").path("content").asText("").trim();
                    if (!text.isEmpty()) {
                        return Map.of("text", text, "model", model);
                    }
                }
                String errMsg = root.path("error").path("message").asText("");
                if (errMsg.isEmpty()) errMsg = "HTTP " + resp.statusCode() + " from " + providerName;
                lastError = errMsg;
                if (resp.statusCode() == 401 || resp.statusCode() == 403) {
                    break;
                }
            } catch (Exception ex) {
                lastError = ex.getMessage() != null ? ex.getMessage() : (providerName + " request failed");
            }
        }
        return Map.of("error", lastError);
    }

    private Map<String, String> callCloudflareWorkersAi(
            String accountId,
            String apiToken,
            List<String> models,
            String prompt
    ) {
        String lastError = "Unable to connect to Cloudflare Workers AI.";
        String safeAccount = URLEncoder.encode(accountId, StandardCharsets.UTF_8);
        for (String model : models) {
            try {
                Map<String, Object> reqBody = new HashMap<>();
                reqBody.put("messages", List.of(
                        Map.of("role", "system", "content", "You are a warm, experienced Indian IT technical interviewer. Respond strictly in JSON when requested."),
                        Map.of("role", "user", "content", prompt)
                ));
                reqBody.put("temperature", 0.55);
                reqBody.put("max_tokens", 560);

                String payload = objectMapper.writeValueAsString(reqBody);
                String url = "https://api.cloudflare.com/client/v4/accounts/" + safeAccount + "/ai/run/" + model;
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .timeout(Duration.ofSeconds(14))
                        .header("Authorization", "Bearer " + apiToken)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(payload))
                        .build();

                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                JsonNode root = objectMapper.readTree(resp.body());
                if (resp.statusCode() >= 200 && resp.statusCode() < 300 && root.path("success").asBoolean(true)) {
                    JsonNode resultNode = root.path("result");
                    String text = resultNode.path("response").asText("").trim();
                    if (text.isEmpty()) {
                        text = resultNode.path("choices").path(0).path("message").path("content").asText("").trim();
                    }
                    if (!text.isEmpty()) {
                        return Map.of("text", text, "model", model);
                    }
                }
                String errMsg = root.path("errors").path(0).path("message").asText("");
                lastError = errMsg.isEmpty() ? ("Cloudflare HTTP " + resp.statusCode()) : errMsg;
                if (resp.statusCode() == 401 || resp.statusCode() == 403) {
                    break;
                }
            } catch (Exception ex) {
                lastError = ex.getMessage() != null ? ex.getMessage() : "Cloudflare Workers AI error";
            }
        }
        return Map.of("error", lastError);
    }

    private String transcribeWithGroqWhisper(String audioBase64, String cleanAudioMime, String groqKey) {
        try {
            byte[] audioBytes = Base64.getDecoder().decode(audioBase64);
            String ext = cleanAudioMime.contains("mp4") ? "mp4" : cleanAudioMime.contains("ogg") ? "ogg" : "webm";
            String boundary = "----SkillXBoundary" + System.currentTimeMillis();

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            writeFormField(baos, boundary, "model", "whisper-large-v3-turbo");
            // Omit fixed language so mixed English, Hinglish, and regional Indian speech auto-detects cleanly
            writeFormField(baos, boundary, "response_format", "json");
            writeFormField(baos, boundary, "prompt",
                    "Java, Spring Boot, Hibernate, JDBC, SQL, MySQL, JVM, JRE, JDK, HashMap, ArrayList, REST API, OOP, Encapsulation, Polymorphism");

            String fileHeader = "--" + boundary + "\r\n"
                    + "Content-Disposition: form-data; name=\"file\"; filename=\"speech." + ext + "\"\r\n"
                    + "Content-Type: " + cleanAudioMime + "\r\n\r\n";
            baos.write(fileHeader.getBytes(StandardCharsets.UTF_8));
            baos.write(audioBytes);
            baos.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.groq.com/openai/v1/audio/transcriptions"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", "Bearer " + groqKey)
                    .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                    .POST(HttpRequest.BodyPublishers.ofByteArray(baos.toByteArray()))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(resp.body());
                return root.path("text").asText("").trim();
            }
        } catch (Exception ignored) {
            // Non-fatal: continue with browser draft text if Whisper fails
        }
        return "";
    }

    private static void writeFormField(ByteArrayOutputStream out, String boundary, String name, String value) throws Exception {
        String part = "--" + boundary + "\r\n"
                + "Content-Disposition: form-data; name=\"" + name + "\"\r\n\r\n"
                + value + "\r\n";
        out.write(part.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Fast standalone speech-to-text endpoint used as a self-healing backup whenever
     * browser Web SpeechRecognition is unavailable or stalled by hardware mic locks.
     */
    @PostMapping("/transcribe")
    public ResponseEntity<ApiResponse<Map<String, String>>> transcribeAudio(
            @RequestBody Map<String, Object> body
    ) {
        if (body == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Request body is required."));
        }
        String audioBase64 = body.get("audioBase64") != null ? String.valueOf(body.get("audioBase64")).trim() : "";
        if (audioBase64.isEmpty() || audioBase64.length() > 3_500_000) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Valid audioBase64 clip is required."));
        }
        String rawMime = body.get("audioMimeType") != null ? String.valueOf(body.get("audioMimeType")).trim() : "audio/webm";
        String cleanAudioMime = rawMime.contains(";") ? rawMime.substring(0, rawMime.indexOf(';')).trim() : rawMime;
        if (cleanAudioMime.isEmpty()) cleanAudioMime = "audio/webm";

        String groqKey = firstNonBlank(body.get("groqKey") != null ? String.valueOf(body.get("groqKey")) : "", serverGroqKey);
        String deepgramKey = firstNonBlank(body.get("deepgramKey") != null ? String.valueOf(body.get("deepgramKey")) : "", serverDeepgramKey);
        String sarvamKey = firstNonBlank(body.get("sarvamKey") != null ? String.valueOf(body.get("sarvamKey")) : "", serverSarvamKey);
        String geminiKey = firstNonBlank(
                body.get("geminiKey") != null ? String.valueOf(body.get("geminiKey")) : "",
                firstNonBlank(body.get("apiKey") != null ? String.valueOf(body.get("apiKey")) : "", serverGeminiKey)
        );

        // 1. Sarvam AI Saaras v4 (Native Indian English + Code-mix precision)
        if (!sarvamKey.isEmpty()) {
            String text = transcribeWithSarvam(audioBase64, cleanAudioMime, sarvamKey);
            if (!text.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.success(Map.of("text", text, "engine", "sarvam-saaras-v4")));
            }
        }

        // 2. Deepgram Nova-3 (en-IN high-speed streaming-grade accuracy)
        if (!deepgramKey.isEmpty()) {
            String text = transcribeWithDeepgram(audioBase64, cleanAudioMime, deepgramKey);
            if (!text.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.success(Map.of("text", text, "engine", "deepgram-nova-3")));
            }
        }

        // 3. Groq Whisper Large v3 Turbo
        if (!groqKey.isEmpty()) {
            String text = transcribeWithGroqWhisper(audioBase64, cleanAudioMime, groqKey);
            if (!text.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.success(Map.of("text", text, "engine", "groq-whisper")));
            }
        }

        // 4. Gemini Multimodal Audio STT (supports English, Hinglish, and regional Indian speech seamlessly)
        if (!geminiKey.isEmpty()) {
            String prompt = "Transcribe the speaker's speech verbatim in the exact language or Hinglish mix spoken. Preserve Java/SQL technical words accurately (Java, SQL, MySQL, JDBC, JVM, Spring Boot, Hibernate, OOP, REST API). Output ONLY the transcribed words and nothing else. If silence or unintelligible, return empty.";
            Map<String, String> res = callGeminiGenerate(prompt, geminiKey, false, audioBase64, cleanAudioMime, "gemini-2.5-flash-lite");
            if (res.containsKey("text")) {
                return ResponseEntity.ok(ApiResponse.success(Map.of("text", res.get("text").trim(), "engine", "gemini-audio")));
            }
        }

        return ResponseEntity.status(400).body(ApiResponse.error("No Sarvam, Deepgram, Groq, or Gemini key configured for audio transcription."));
    }

    private String transcribeWithSarvam(String audioBase64, String cleanAudioMime, String sarvamKey) {
        try {
            byte[] audioBytes = Base64.getDecoder().decode(audioBase64);
            String ext = cleanAudioMime.contains("mp4") ? "mp4" : cleanAudioMime.contains("ogg") ? "ogg" : "webm";
            String boundary = "----SkillXSarvam" + System.currentTimeMillis();

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            writeFormField(baos, boundary, "model", "saaras:v4");
            writeFormField(baos, boundary, "mode", "codemix");

            String fileHeader = "--" + boundary + "\r\n"
                    + "Content-Disposition: form-data; name=\"file\"; filename=\"speech." + ext + "\"\r\n"
                    + "Content-Type: " + cleanAudioMime + "\r\n\r\n";
            baos.write(fileHeader.getBytes(StandardCharsets.UTF_8));
            baos.write(audioBytes);
            baos.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.sarvam.ai/speech-to-text"))
                    .timeout(Duration.ofSeconds(11))
                    .header("api-subscription-key", sarvamKey)
                    .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                    .POST(HttpRequest.BodyPublishers.ofByteArray(baos.toByteArray()))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(resp.body());
                return root.path("transcript").asText("").trim();
            }
        } catch (Exception ignored) {}
        return "";
    }

    private String transcribeWithDeepgram(String audioBase64, String cleanAudioMime, String deepgramKey) {
        try {
            byte[] audioBytes = Base64.getDecoder().decode(audioBase64);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.deepgram.com/v1/listen?model=nova-3&language=multi&smart_format=true&punctuate=true"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", "Token " + deepgramKey)
                    .header("Content-Type", cleanAudioMime)
                    .POST(HttpRequest.BodyPublishers.ofByteArray(audioBytes))
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(resp.body());
                return root.path("results").path("channels").path(0)
                        .path("alternatives").path(0).path("transcript").asText("").trim();
            }
        } catch (Exception ignored) {}
        return "";
    }

    @PostMapping("/tts")
    public ResponseEntity<byte[]> synthesizeSpeech(@RequestBody Map<String, String> body) {
        String text = body != null ? body.getOrDefault("text", "").trim() : "";
        String persona = body != null ? body.getOrDefault("persona", "maya").trim().toLowerCase() : "maya";
        String clientKey = body != null ? body.getOrDefault("apiKey", "").trim() : "";
        String clientElevenKey = body != null ? body.getOrDefault("elevenLabsKey", "").trim() : "";
        String customVoiceId = body != null ? body.getOrDefault("elevenVoiceId", "").trim() : "";
        String clientSarvamKey = body != null ? body.getOrDefault("sarvamKey", "").trim() : "";
        String clientDeepgramKey = body != null ? body.getOrDefault("deepgramKey", "").trim() : "";
        String clientGroqKey = body != null ? body.getOrDefault("groqKey", "").trim() : "";
        String mode = body != null ? body.getOrDefault("mode", "").trim().toLowerCase() : "";
        String preferredProvider = body != null ? body.getOrDefault("preferredProvider", "").trim().toLowerCase() : "";
        boolean strictIndianAccent = !"false".equalsIgnoreCase(body != null ? body.getOrDefault("strictIndianAccent", "true") : "true");

        String keyToUse = firstNonBlank(clientKey, serverGeminiKey);
        String elevenKeyToUse = firstNonBlank(clientElevenKey, serverElevenLabsKey);
        String sarvamKeyToUse = firstNonBlank(clientSarvamKey, serverSarvamKey);
        String deepgramKeyToUse = firstNonBlank(clientDeepgramKey, serverDeepgramKey);
        String groqKeyToUse = firstNonBlank(clientGroqKey, serverGroqKey);

        if (text.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        String clippedText = text.length() > 950 ? text.substring(0, 950) : text;
        StringBuilder fallbackReason = new StringBuilder();

        // Tier 1: ElevenLabs low-latency Indian English voices (Bunty & Monika via eleven_turbo_v2_5)
        boolean tryEleven = !elevenKeyToUse.isEmpty() && !"indian-fast".equals(mode)
                && (preferredProvider.isEmpty() || "elevenlabs".equals(preferredProvider));
        if (tryEleven) {
            String voiceId = !customVoiceId.isEmpty()
                    ? customVoiceId
                    : ("aarav".equals(persona) ? "2I56yvR6ubAyIbBlNfn7" : "1qEiC6qsybMkmnNdVMbK");
            try {
                String elevenPayload = objectMapper.writeValueAsString(Map.of(
                        "text", clippedText,
                        "model_id", "eleven_turbo_v2_5",
                        "voice_settings", Map.of(
                                "stability", 0.52,
                                "similarity_boost", 0.80,
                                "style", 0.25,
                                "use_speaker_boost", true
                        )
                ));
                HttpRequest elevenReq = HttpRequest.newBuilder()
                        .uri(URI.create("https://api.elevenlabs.io/v1/text-to-speech/"
                                + URLEncoder.encode(voiceId, StandardCharsets.UTF_8)
                                + "?optimize_streaming_latency=3&output_format=mp3_44100_128"))
                        .timeout(Duration.ofSeconds(8))
                        .header("xi-api-key", elevenKeyToUse)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(elevenPayload))
                        .build();
                HttpResponse<byte[]> elevenResp = httpClient.send(elevenReq, HttpResponse.BodyHandlers.ofByteArray());
                if (elevenResp.statusCode() >= 200 && elevenResp.statusCode() < 300 && elevenResp.body().length > 256) {
                    return ResponseEntity.ok()
                            .contentType(MediaType.parseMediaType("audio/mpeg"))
                            .header(HttpHeaders.CACHE_CONTROL, "no-store")
                            .header("X-TTS-Provider", "elevenlabs")
                            .body(elevenResp.body());
                }
                fallbackReason.append("elevenlabs-http-").append(elevenResp.statusCode()).append(";");
            } catch (Exception ex) {
                fallbackReason.append("elevenlabs-err;");
            }
        }

        // Tier 2: Sarvam AI Bulbul v3 (consistent expressive Indian English voices: kavya / shubh)
        boolean trySarvam = !sarvamKeyToUse.isEmpty() && !"indian-fast".equals(mode)
                && (preferredProvider.isEmpty() || "sarvam-en-in".equals(preferredProvider) || "sarvam".equals(preferredProvider));
        if (trySarvam) {
            try {
                String speaker = "aarav".equals(persona) ? "shubh" : "kavya";
                Map<String, Object> sarvamBody = new HashMap<>();
                sarvamBody.put("text", clippedText);
                sarvamBody.put("language_code", "en-IN");
                sarvamBody.put("model", "bulbul:v3");
                sarvamBody.put("speaker", speaker);
                sarvamBody.put("pace", 0.94);
                sarvamBody.put("temperature", 0.68);
                sarvamBody.put("speech_sample_rate", 24000);
                sarvamBody.put("output_audio_codec", "wav");

                String payload = objectMapper.writeValueAsString(sarvamBody);
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://api.sarvam.ai/text-to-speech"))
                        .timeout(Duration.ofSeconds(9))
                        .header("api-subscription-key", sarvamKeyToUse)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(payload))
                        .build();
                HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                    String b64 = objectMapper.readTree(resp.body()).path("audios").path(0).asText("");
                    if (!b64.isEmpty()) {
                        byte[] wav = Base64.getDecoder().decode(b64);
                        return ResponseEntity.ok()
                                .header(HttpHeaders.CONTENT_TYPE, "audio/wav")
                                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                                .header("X-TTS-Provider", "sarvam-en-in")
                                .body(wav);
                    }
                }
                fallbackReason.append("sarvam-http-").append(resp.statusCode()).append(";");
            } catch (Exception ex) {
                fallbackReason.append("sarvam-err;");
            }
        }

        // Tier 2.5: Open-Source Edge Neural Indian English (ZERO API key, ZERO payment/card, unlimited en-IN neural)
        boolean tryEdgeIndian = preferredProvider.isEmpty() || "edge-neural-en-in".equals(preferredProvider);
        if (tryEdgeIndian) {
            ResponseEntity<byte[]> edgeRes = callEdgeNeuralIndianTts(clippedText, persona, fallbackReason);
            if (edgeRes != null) return edgeRes;
        }

        // Tier 2.8: Deepgram Aura-2 (US/Neutral English — run before Gemini only if strictIndianAccent is off or explicitly selected)
        boolean allowDeepgramBeforeIndian = !strictIndianAccent
                || "deepgram-aura".equals(preferredProvider)
                || "deepgram".equals(preferredProvider);
        boolean tryDeepgramEarly = allowDeepgramBeforeIndian && !deepgramKeyToUse.isEmpty() && !"indian-fast".equals(mode)
                && (preferredProvider.isEmpty() || "deepgram-aura".equals(preferredProvider) || "deepgram".equals(preferredProvider));
        if (tryDeepgramEarly) {
            ResponseEntity<byte[]> dgRes = callDeepgramTts(clippedText, persona, deepgramKeyToUse, fallbackReason);
            if (dgRes != null) return dgRes;
        }

        // Tier 3 (HD): Gemini 2.5 Flash Native Neural TTS with consistent Indian Audio Profile
        boolean skipGeminiTts = "fast".equals(mode) || "indian-fast".equals(mode)
                || "google-en-in".equals(preferredProvider)
                || (System.currentTimeMillis() < geminiTtsCooldownUntilMs && !clientKey.isEmpty() && serverGeminiKey.equals(keyToUse));
        boolean geminiCoolingDown = System.currentTimeMillis() < geminiTtsCooldownUntilMs && clientKey.isEmpty();
        if (!keyToUse.isEmpty() && !skipGeminiTts && !geminiCoolingDown) {
            String voiceName = "aarav".equals(persona) ? "Orus" : "Aoede";
            String speakerLabel = "aarav".equals(persona) ? "Aarav Mehta, Indian Senior Tech Lead" : "Maya Sharma, Indian Engineering Hiring Manager";
            String directorScript =
                    "# AUDIO PROFILE: " + speakerLabel + "\n"
                            + "## THE SCENE\n"
                            + "Sitting across a wooden desk in a quiet Bengaluru software office, conducting a calm one-on-one technical interview.\n"
                            + "### DIRECTOR'S NOTES\n"
                            + "* Accent: Authentic educated Indian English (IndE)—syllable-timed clarity retaining full vowels in function words, crisp gentle retroflex T/D stops on technical terms (Java, SQL, JDBC, OOP, Spring Boot, Hibernate, database), warm natural Indian corporate cadence.\n"
                            + "* Style & Pacing: Calm, patient, conversational rhythm with soft pauses after natural transitions ('Alright,', 'I see,', 'Right,'). Avoid theatrical caricature or hurried delivery.\n"
                            + "#### TRANSCRIPT\n"
                            + "[warm] " + clippedText;
            for (boolean useMinimalCfg : new boolean[]{false, true}) {
                try {
                    String textForModel = useMinimalCfg ? clippedText : directorScript;
                    Map<String, Object> genCfg = new HashMap<>();
                    genCfg.put("responseModalities", List.of("AUDIO"));
                    if (!useMinimalCfg) {
                        genCfg.put("temperature", 0.48);
                    }
                    genCfg.put("speechConfig", Map.of(
                            "voiceConfig", Map.of(
                                    "prebuiltVoiceConfig", Map.of("voiceName", voiceName)
                            )
                    ));

                    String payload = objectMapper.writeValueAsString(Map.of(
                            "contents", List.of(Map.of(
                                    "role", "user",
                                    "parts", List.of(Map.of("text", textForModel))
                            )),
                            "generationConfig", genCfg
                    ));

                    HttpRequest req = HttpRequest.newBuilder()
                            .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/"
                                    + "gemini-2.5-flash-preview-tts:generateContent?key=" + keyToUse))
                            .timeout(Duration.ofSeconds(11))
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(payload))
                            .build();

                    HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                    if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                        JsonNode inlineData = objectMapper.readTree(resp.body())
                                .path("candidates").path(0)
                                .path("content").path("parts").path(0)
                                .path("inlineData");
                        String base64 = inlineData.path("data").asText("");
                        if (!base64.isEmpty()) {
                            String mime = inlineData.path("mimeType").asText("audio/L16;rate=24000");
                            int sampleRate = 24000;
                            Matcher m = Pattern.compile("rate=(\\d+)").matcher(mime);
                            if (m.find()) {
                                sampleRate = Integer.parseInt(m.group(1));
                            }
                            byte[] pcm = Base64.getDecoder().decode(base64);
                            byte[] wav = mime.contains("wav") ? pcm : wrapPcmAsWav(pcm, sampleRate, 1, 16);
                            return ResponseEntity.ok()
                                    .header(HttpHeaders.CONTENT_TYPE, "audio/wav")
                                    .header(HttpHeaders.CACHE_CONTROL, "no-store")
                                    .header("X-TTS-Provider", "gemini-tts-indian")
                                    .body(wav);
                        }
                    } else {
                        if (resp.statusCode() == 429) {
                            geminiTtsCooldownUntilMs = System.currentTimeMillis() + 90_000L;
                        }
                        fallbackReason.append("gemini-tts-http-").append(resp.statusCode()).append(";");
                        if (resp.statusCode() != 400) {
                            break;
                        }
                    }
                } catch (Exception ignored) {
                    fallbackReason.append("gemini-tts-err;");
                    if (useMinimalCfg) break;
                }
            }
        }

        // Only allow US-accented Groq Orpheus when explicitly requested (never silently swap mid-session from Indian accent)
        if (!strictIndianAccent && !groqKeyToUse.isEmpty() && !"indian-fast".equals(mode)) {
            try {
                String groqVoice = "aarav".equals(persona) ? "troy" : "hannah";
                String expressiveInput = "[warm] " + clippedText;
                String groqPayload = objectMapper.writeValueAsString(Map.of(
                        "model", "canopylabs/orpheus-v1-english",
                        "voice", groqVoice,
                        "input", expressiveInput.length() > 500 ? expressiveInput.substring(0, 500) : expressiveInput,
                        "response_format", "wav"
                ));
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://api.groq.com/openai/v1/audio/speech"))
                        .timeout(Duration.ofSeconds(8))
                        .header("Authorization", "Bearer " + groqKeyToUse)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(groqPayload))
                        .build();
                HttpResponse<byte[]> groqResp = httpClient.send(req, HttpResponse.BodyHandlers.ofByteArray());
                if (groqResp.statusCode() >= 200 && groqResp.statusCode() < 300 && groqResp.body().length > 256) {
                    return ResponseEntity.ok()
                            .header(HttpHeaders.CONTENT_TYPE, "audio/wav")
                            .header(HttpHeaders.CACHE_CONTROL, "no-store")
                            .header("X-TTS-Provider", "groq-orpheus")
                            .header("X-TTS-Fallback-Reason", fallbackReason.toString())
                            .body(groqResp.body());
                }
            } catch (Exception ignored) {
                fallbackReason.append("groq-tts-err;");
            }
        }

        // Consistent free Indian-English stream fallback (if no studio TTS succeeded or mode is indian-fast)
        // Strip artificial ellipses & letter-by-letter hyphens so Google en-IN speaks smoothly without choppy pauses
        try {
            String cleanGoogleText = clippedText
                    .replace("...", ",")
                    .replaceAll("(?i)\\bS-Q-L\\b", "SQL")
                    .replaceAll("(?i)\\bJ-D-B-C\\b", "JDBC")
                    .replaceAll("(?i)\\bO-O-P\\b", "OOP")
                    .replaceAll("(?i)\\bJ-V-M\\b", "JVM")
                    .replaceAll("(?i)\\bJ-R-E\\b", "JRE")
                    .replaceAll("(?i)\\bJ-D-K\\b", "JDK")
                    .replaceAll("(?i)\\bA-P-I(s?)\\b", "API$1")
                    .replaceAll("\\s+", " ")
                    .trim();
            List<String> chunks = splitForTts(cleanGoogleText, 180);
            ByteArrayOutputStream mp3Out = new ByteArrayOutputStream();
            for (String chunk : chunks) {
                String encoded = URLEncoder.encode(chunk, StandardCharsets.UTF_8);
                String url = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en-IN&q=" + encoded;
                HttpRequest ttsReq = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .timeout(Duration.ofSeconds(8))
                        .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
                        .GET()
                        .build();
                HttpResponse<byte[]> ttsResp = httpClient.send(ttsReq, HttpResponse.BodyHandlers.ofByteArray());
                if (ttsResp.statusCode() >= 200 && ttsResp.statusCode() < 300 && ttsResp.body().length > 0) {
                    mp3Out.write(ttsResp.body());
                } else {
                    mp3Out.reset();
                    break;
                }
            }
            byte[] mp3Bytes = mp3Out.toByteArray();
            if (mp3Bytes.length > 0) {
                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType("audio/mpeg"))
                        .header(HttpHeaders.CACHE_CONTROL, "no-store")
                        .header("X-TTS-Provider", "google-en-in")
                        .header("X-TTS-Fallback-Reason", fallbackReason.toString())
                        .body(mp3Bytes);
            }
        } catch (Exception ignored) {
            // Frontend will seamlessly use locked Indian OS voice
        }

        // Last cloud resort if genuine en-IN providers failed and user still has Deepgram credits
        if (!allowDeepgramBeforeIndian && !deepgramKeyToUse.isEmpty() && !"indian-fast".equals(mode)) {
            ResponseEntity<byte[]> dgRes = callDeepgramTts(clippedText, persona, deepgramKeyToUse, fallbackReason);
            if (dgRes != null) return dgRes;
        }

        return ResponseEntity.status(503)
                .header("X-TTS-Fallback-Reason", fallbackReason.toString())
                .build();
    }

    private volatile Path cachedEdgeScriptPath;

    private Path getOrExtractEdgeScript() {
        try {
            Path cur = cachedEdgeScriptPath;
            if (cur != null && Files.exists(cur)) return cur;
            Path target = Path.of(System.getProperty("java.io.tmpdir"), "skillx_edge_tts_synth.py");
            ClassPathResource res = new ClassPathResource("edge_tts_synth.py");
            if (res.exists()) {
                try (InputStream in = res.getInputStream()) {
                    Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
                }
                cachedEdgeScriptPath = target;
                return target;
            }
            for (String rel : new String[]{
                    "src/main/resources/edge_tts_synth.py",
                    "backend/src/main/resources/edge_tts_synth.py",
                    "skill-portal/backend/src/main/resources/edge_tts_synth.py"
            }) {
                Path devPath = Path.of(rel);
                if (Files.exists(devPath)) {
                    cachedEdgeScriptPath = devPath;
                    return devPath;
                }
            }
            if (Files.exists(target)) {
                cachedEdgeScriptPath = target;
                return target;
            }
        } catch (Exception ignored) {}
        return null;
    }

    private ResponseEntity<byte[]> callEdgeNeuralIndianTts(
            String clippedText, String persona, StringBuilder fallbackReason) {
        Path script = getOrExtractEdgeScript();
        if (script == null) {
            fallbackReason.append("edge-script-missing;");
            return null;
        }
        String cleanText = clippedText
                .replace("...", ",")
                .replaceAll("(?i)\\bS-Q-L\\b", "SQL")
                .replaceAll("(?i)\\bJ-D-B-C\\b", "JDBC")
                .replaceAll("(?i)\\bO-O-P\\b", "OOP")
                .replaceAll("(?i)\\bJ-V-M\\b", "JVM")
                .replaceAll("(?i)\\bJ-R-E\\b", "JRE")
                .replaceAll("(?i)\\bJ-D-K\\b", "JDK")
                .replaceAll("(?i)\\bA-P-I(s?)\\b", "API$1")
                .replaceAll("\\s+", " ")
                .trim();
        String voice = "aarav".equals(persona) ? "en-IN-PrabhatNeural" : "en-IN-NeerjaExpressiveNeural";

        for (String pyBin : new String[]{"python3", "python"}) {
            Process proc = null;
            try {
                ProcessBuilder pb = new ProcessBuilder(pyBin, script.toAbsolutePath().toString(), voice, "-4%");
                pb.redirectError(ProcessBuilder.Redirect.DISCARD);
                proc = pb.start();
                try (OutputStream stdin = proc.getOutputStream()) {
                    stdin.write(cleanText.getBytes(StandardCharsets.UTF_8));
                    stdin.flush();
                }
                final Process running = proc;
                CompletableFuture<byte[]> audioFuture = CompletableFuture.supplyAsync(() -> {
                    try (InputStream out = running.getInputStream()) {
                        return out.readAllBytes();
                    } catch (Exception e) {
                        return new byte[0];
                    }
                });
                boolean finished = proc.waitFor(9, TimeUnit.SECONDS);
                if (!finished) {
                    proc.destroyForcibly();
                    fallbackReason.append("edge-timeout-").append(pyBin).append(";");
                    continue;
                }
                byte[] mp3 = audioFuture.get(2, TimeUnit.SECONDS);
                if (proc.exitValue() == 0 && mp3.length > 512) {
                    return ResponseEntity.ok()
                            .contentType(MediaType.parseMediaType("audio/mpeg"))
                            .header(HttpHeaders.CACHE_CONTROL, "no-store")
                            .header("X-TTS-Provider", "edge-neural-en-in")
                            .header("X-TTS-Fallback-Reason", fallbackReason.toString())
                            .body(mp3);
                }
                fallbackReason.append("edge-exit-").append(pyBin).append("-").append(proc.exitValue()).append(";");
                continue;
            } catch (java.io.IOException notFoundOrSpawnErr) {
                if (proc != null) proc.destroyForcibly();
                fallbackReason.append("edge-io-").append(pyBin).append(";");
            } catch (Exception ex) {
                if (proc != null) proc.destroyForcibly();
                fallbackReason.append("edge-err-").append(pyBin).append(";");
            }
        }
        fallbackReason.append("edge-no-python;");
        return null;
    }

    private ResponseEntity<byte[]> callDeepgramTts(
            String clippedText, String persona, String deepgramKeyToUse, StringBuilder fallbackReason) {
        try {
            String dgModel = "aarav".equals(persona) ? "aura-2-apollo-en" : "aura-2-thalia-en";
            String dgPayload = objectMapper.writeValueAsString(Map.of("text", clippedText));
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.deepgram.com/v1/speak?model=" + dgModel))
                    .timeout(Duration.ofSeconds(8))
                    .header("Authorization", "Token " + deepgramKeyToUse)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(dgPayload))
                    .build();
            HttpResponse<byte[]> dgResp = httpClient.send(req, HttpResponse.BodyHandlers.ofByteArray());
            if (dgResp.statusCode() >= 200 && dgResp.statusCode() < 300 && dgResp.body().length > 256) {
                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType("audio/mpeg"))
                        .header(HttpHeaders.CACHE_CONTROL, "no-store")
                        .header("X-TTS-Provider", "deepgram-aura")
                        .header("X-TTS-Fallback-Reason", fallbackReason.toString())
                        .body(dgResp.body());
            }
            fallbackReason.append("deepgram-http-").append(dgResp.statusCode()).append(";");
        } catch (Exception ex) {
            fallbackReason.append("deepgram-err;");
        }
        return null;
    }

    private static List<String> splitForTts(String text, int maxLen) {
        List<String> chunks = new ArrayList<>();
        String remaining = text.replaceAll("\\s+", " ").trim();
        while (remaining.length() > maxLen) {
            int split = Math.max(
                    remaining.lastIndexOf(". ", maxLen),
                    Math.max(remaining.lastIndexOf("? ", maxLen), remaining.lastIndexOf(", ", maxLen))
            );
            if (split <= 20) split = remaining.lastIndexOf(' ', maxLen);
            if (split <= 0) split = maxLen;
            chunks.add(remaining.substring(0, split + (split < maxLen ? 1 : 0)).trim());
            remaining = remaining.substring(split + (split < maxLen ? 1 : 0)).trim();
        }
        if (!remaining.isEmpty()) chunks.add(remaining);
        return chunks;
    }

    private static byte[] wrapPcmAsWav(byte[] pcm, int sampleRate, int channels, int bitsPerSample) {
        int byteRate = sampleRate * channels * bitsPerSample / 8;
        int blockAlign = channels * bitsPerSample / 8;
        int dataLen = pcm.length;
        int totalLen = 36 + dataLen;
        byte[] wav = new byte[44 + dataLen];
        wav[0] = 'R'; wav[1] = 'I'; wav[2] = 'F'; wav[3] = 'F';
        wav[4] = (byte) (totalLen & 0xff);
        wav[5] = (byte) ((totalLen >> 8) & 0xff);
        wav[6] = (byte) ((totalLen >> 16) & 0xff);
        wav[7] = (byte) ((totalLen >> 24) & 0xff);
        wav[8] = 'W'; wav[9] = 'A'; wav[10] = 'V'; wav[11] = 'E';
        wav[12] = 'f'; wav[13] = 'm'; wav[14] = 't'; wav[15] = ' ';
        wav[16] = 16; wav[17] = 0; wav[18] = 0; wav[19] = 0; // PCM subchunk1 size
        wav[20] = 1; wav[21] = 0; // AudioFormat = 1 (PCM)
        wav[22] = (byte) channels; wav[23] = 0;
        wav[24] = (byte) (sampleRate & 0xff);
        wav[25] = (byte) ((sampleRate >> 8) & 0xff);
        wav[26] = (byte) ((sampleRate >> 16) & 0xff);
        wav[27] = (byte) ((sampleRate >> 24) & 0xff);
        wav[28] = (byte) (byteRate & 0xff);
        wav[29] = (byte) ((byteRate >> 8) & 0xff);
        wav[30] = (byte) ((byteRate >> 16) & 0xff);
        wav[31] = (byte) ((byteRate >> 24) & 0xff);
        wav[32] = (byte) blockAlign; wav[33] = 0;
        wav[34] = (byte) bitsPerSample; wav[35] = 0;
        wav[36] = 'd'; wav[37] = 'a'; wav[38] = 't'; wav[39] = 'a';
        wav[40] = (byte) (dataLen & 0xff);
        wav[41] = (byte) ((dataLen >> 8) & 0xff);
        wav[42] = (byte) ((dataLen >> 16) & 0xff);
        wav[43] = (byte) ((dataLen >> 24) & 0xff);
        System.arraycopy(pcm, 0, wav, 44, dataLen);
        return wav;
    }
}
