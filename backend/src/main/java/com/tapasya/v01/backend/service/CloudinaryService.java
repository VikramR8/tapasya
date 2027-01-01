package com.tapasya.v01.backend.service;

import com.tapasya.v01.backend.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Slf4j
public class CloudinaryService {

    private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif"
    );

    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;
    private final String folder;
    private final JsonMapper jsonMapper;
    private final HttpClient httpClient;

    public CloudinaryService(
            @Value("${app.cloudinary.cloud-name:}") String cloudName,
            @Value("${app.cloudinary.api-key:}") String apiKey,
            @Value("${app.cloudinary.api-secret:}") String apiSecret,
            @Value("${app.cloudinary.folder:tapasya/avatars}") String folder,
            JsonMapper jsonMapper
    ) {
        this.cloudName = cloudName.trim();
        this.apiKey = apiKey.trim();
        this.apiSecret = apiSecret.trim();
        this.folder = folder.trim();
        this.jsonMapper = jsonMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public boolean isConfigured() {
        return !cloudName.isEmpty() && !apiKey.isEmpty() && !apiSecret.isEmpty();
    }

    public CloudinaryUploadResult uploadImage(MultipartFile file) {
        if (!isConfigured()) {
            log.warn("Avatar upload requested, but Cloudinary credentials are missing in application-local.properties");
            throw new BadRequestException("Profile picture uploads are not configured yet.");
        }
        validateImageFile(file);

        long timestamp = Instant.now().getEpochSecond();
        Map<String, String> paramsToSign = new TreeMap<>();
        paramsToSign.put("folder", folder);
        paramsToSign.put("timestamp", String.valueOf(timestamp));
        String signature = sign(paramsToSign);

        String boundary = "----TapasyaBoundary" + UUID.randomUUID();
        byte[] body;
        try {
            body = buildMultipartBody(boundary, paramsToSign, signature, file);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read uploaded file", ex);
        }

        String uploadUrl = "https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload";
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(uploadUrl))
                .timeout(Duration.ofSeconds(30))
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(body))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("Cloudinary upload failed ({}): {}", response.statusCode(), response.body());
                throw new BadRequestException("Image upload to Cloudinary failed");
            }
            JsonNode json = jsonMapper.readTree(response.body());
            String secureUrl = json.path("secure_url").asString("");
            String publicId = json.path("public_id").asString("");
            if (secureUrl.isBlank() || publicId.isBlank()) {
                throw new BadRequestException("Unexpected response from Cloudinary");
            }
            return new CloudinaryUploadResult(secureUrl, publicId);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while uploading image to Cloudinary", ex);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to communicate with Cloudinary", ex);
        }
    }

    public void deleteImageQuietly(String publicId) {
        if (!isConfigured() || publicId == null || publicId.isBlank()) {
            return;
        }

        long timestamp = Instant.now().getEpochSecond();
        Map<String, String> paramsToSign = new TreeMap<>();
        paramsToSign.put("public_id", publicId);
        paramsToSign.put("timestamp", String.valueOf(timestamp));
        String signature = sign(paramsToSign);

        String form = "public_id=" + urlEncode(publicId)
                + "&api_key=" + urlEncode(apiKey)
                + "&timestamp=" + timestamp
                + "&signature=" + urlEncode(signature);

        String destroyUrl = "https://api.cloudinary.com/v1_1/" + cloudName + "/image/destroy";
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(destroyUrl))
                .timeout(Duration.ofSeconds(15))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("Cloudinary delete returned {} for {}: {}", response.statusCode(), publicId, response.body());
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            log.warn("Interrupted while deleting Cloudinary asset {}", publicId);
        } catch (IOException ex) {
            log.warn("Failed to delete Cloudinary asset {}: {}", publicId, ex.getMessage());
        }
    }

    private void validateImageFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file is required");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new BadRequestException("Image size must be 5 MB or less");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Only JPEG, PNG, WEBP, or GIF images are allowed");
        }
    }

    private byte[] buildMultipartBody(
            String boundary,
            Map<String, String> signedParams,
            String signature,
            MultipartFile file
    ) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        writeFormField(out, boundary, "api_key", apiKey);
        for (Map.Entry<String, String> entry : signedParams.entrySet()) {
            writeFormField(out, boundary, entry.getKey(), entry.getValue());
        }
        writeFormField(out, boundary, "signature", signature);

        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "avatar.png";
        String contentType = file.getContentType() != null ? file.getContentType() : "application/octet-stream";

        out.write(("--" + boundary + "\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(("Content-Disposition: form-data; name=\"file\"; filename=\"" + sanitizeFilename(filename) + "\"\r\n")
                .getBytes(StandardCharsets.UTF_8));
        out.write(("Content-Type: " + contentType + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(file.getBytes());
        out.write("\r\n".getBytes(StandardCharsets.UTF_8));
        out.write(("--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
        return out.toByteArray();
    }

    private void writeFormField(ByteArrayOutputStream out, String boundary, String name, String value) throws IOException {
        out.write(("--" + boundary + "\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(("Content-Disposition: form-data; name=\"" + name + "\"\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write((value + "\r\n").getBytes(StandardCharsets.UTF_8));
    }

    private String sanitizeFilename(String filename) {
        return filename.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private String sign(Map<String, String> sortedParams) {
        String payload = sortedParams.entrySet().stream()
                .map(e -> e.getKey() + "=" + e.getValue())
                .collect(Collectors.joining("&")) + apiSecret;
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-1");
            byte[] digest = md.digest(payload.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-1 algorithm unavailable", ex);
        }
    }

    private String urlEncode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    public record CloudinaryUploadResult(String secureUrl, String publicId) {
    }
}
