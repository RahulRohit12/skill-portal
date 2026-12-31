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
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private static final List<String> MODELS = List.of(
            "gemini-2.5-flash-lite",
            "gemini-2.0-flash",
            "gemini-2.5-flash"
    );

    @Value("${GEMINI_API_KEY:}")
    private String serverGeminiKey;

    @Value("${ELEVENLABS_API_KEY:}")
    private String serverElevenLabsKey;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public AiController(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_2)
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatus() {
        boolean configured = serverGeminiKey != null && !serverGeminiKey.isBlank();
        boolean elevenConfigured = serverElevenLabsKey != null && !serverElevenLabsKey.isBlank();
        return ResponseEntity.ok(ApiResponse.success(Map.of(
                "serverKeyConfigured", configured,
                "elevenLabsConfigured", elevenConfigured,
                "defaultModel", "gemini-2.5-flash-lite"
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
                List<Map<String, Object>> parts = new ArrayList<>();
                parts.add(Map.of("text", prompt));
                if (!audioBase64.isEmpty() && audioBase64.length() < 3_500_000) {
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
                    genCfg.put("maxOutputTokens", !audioBase64.isEmpty() ? 380 : 260);
                    if (model.contains("2.5")) {
                        genCfg.put("thinkingConfig", Map.of("thinkingBudget", 0));
                    }
                    reqBody.put("generationConfig", genCfg);
                }

                String payload = objectMapper.writeValueAsString(reqBody);

                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/"
                                + model + ":generateContent?key=" + keyToUse))
                        .timeout(Duration.ofSeconds(!audioBase64.isEmpty() ? 12 : 8))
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

    @PostMapping("/tts")
    public ResponseEntity<byte[]> synthesizeSpeech(@RequestBody Map<String, String> body) {
        String text = body != null ? body.getOrDefault("text", "").trim() : "";
        String persona = body != null ? body.getOrDefault("persona", "maya").trim().toLowerCase() : "maya";
        String clientKey = body != null ? body.getOrDefault("apiKey", "").trim() : "";
        String clientElevenKey = body != null ? body.getOrDefault("elevenLabsKey", "").trim() : "";
        String customVoiceId = body != null ? body.getOrDefault("elevenVoiceId", "").trim() : "";
        String mode = body != null ? body.getOrDefault("mode", "").trim().toLowerCase() : "";

        String keyToUse = (serverGeminiKey != null && !serverGeminiKey.isBlank())
                ? serverGeminiKey.trim()
                : clientKey;
        String elevenKeyToUse = !clientElevenKey.isEmpty()
                ? clientElevenKey
                : (serverElevenLabsKey != null ? serverElevenLabsKey.trim() : "");

        if (text.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        String clippedText = text.length() > 800 ? text.substring(0, 800) : text;

        // Tier 1: ElevenLabs low-latency Indian English voices (Bunty & Monika via eleven_turbo_v2_5)
        if (!elevenKeyToUse.isEmpty() && !"indian-fast".equals(mode)) {
            String voiceId = !customVoiceId.isEmpty()
                    ? customVoiceId
                    : ("aarav".equals(persona) ? "2I56yvR6ubAyIbBlNfn7" : "1qEiC6qsybMkmnNdVMbK");
            try {
                String elevenPayload = objectMapper.writeValueAsString(Map.of(
                        "text", clippedText,
                        "model_id", "eleven_turbo_v2_5",
                        "voice_settings", Map.of(
                                "stability", 0.48,
                                "similarity_boost", 0.78,
                                "style", 0.15,
                                "use_speaker_boost", true
                        )
                ));
                HttpRequest elevenReq = HttpRequest.newBuilder()
                        .uri(URI.create("https://api.elevenlabs.io/v1/text-to-speech/"
                                + URLEncoder.encode(voiceId, StandardCharsets.UTF_8)
                                + "?optimize_streaming_latency=4&output_format=mp3_44100_128"))
                        .timeout(Duration.ofSeconds(6))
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
            } catch (Exception ignored) {
                // Fall through cleanly to fast en-IN / Gemini TTS
            }
        }

        // Tier 2 (Optional HD): Gemini 2.5 Flash native neural TTS (skipped in fast modes)
        boolean skipGeminiTts = "fast".equals(mode) || "indian-fast".equals(mode);
        if (!keyToUse.isEmpty() && !skipGeminiTts) {
            String voiceName = "aarav".equals(persona) ? "Puck" : "Kore";
            String directorScript =
                    "Read aloud smoothly in a warm, natural conversational Indian English accent, approachable corporate tone: \""
                            + clippedText.replace("\"", "'")
                            + "\"";
            for (boolean useMinimalCfg : new boolean[]{false, true}) {
                try {
                    String textForModel = useMinimalCfg ? clippedText : directorScript;
                    Map<String, Object> genCfg = new HashMap<>();
                    genCfg.put("responseModalities", List.of("AUDIO"));
                    if (!useMinimalCfg) {
                        genCfg.put("temperature", 0.4);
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
                            .timeout(Duration.ofSeconds(10))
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
                                    .header("X-TTS-Provider", useMinimalCfg ? "gemini-tts-plain" : "gemini-tts-indian")
                                    .body(wav);
                        }
                    } else if (resp.statusCode() != 400) {
                        break;
                    }
                } catch (Exception ignored) {
                    if (useMinimalCfg) break;
                }
            }
        }

        // Secondary: Free Indian-English TTS stream (chunks <= 180 chars combined into MP3)
        try {
            List<String> chunks = splitForTts(clippedText, 180);
            ByteArrayOutputStream mp3Out = new ByteArrayOutputStream();
            for (String chunk : chunks) {
                String encoded = URLEncoder.encode(chunk, StandardCharsets.UTF_8);
                String url = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en-IN&q=" + encoded;
                HttpRequest ttsReq = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .timeout(Duration.ofSeconds(8))
                        .header("User-Agent", "Mozilla/5.0")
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
                        .body(mp3Bytes);
            }
        } catch (Exception ignored) {
            // Frontend will seamlessly handle final fallback
        }

        return ResponseEntity.status(503).build();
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
