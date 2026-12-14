package com.example.productfeedback.controller;

import com.example.productfeedback.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/upload")
public class FileUploadController {

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    private final JwtService jwtService;

    public FileUploadController(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @PostMapping
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file,
                                        @RequestParam(defaultValue = "general") String folder,
                                        HttpServletRequest request) {
        String token = request.getHeader("Authorization");
        if (token == null || !token.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body(Map.of("error", "Authentication required"));
        }
        if (!jwtService.validateToken(token.substring(7))) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid token"));
        }

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only image files are allowed"));
        }

        try {
            String sanitizedFolder = folder.replaceAll("[^a-zA-Z0-9_-]", "");
            Path uploadPath = Paths.get(uploadDir, sanitizedFolder);
            Files.createDirectories(uploadPath);

            String originalName = file.getOriginalFilename();
            String extension = "";
            if (originalName != null && originalName.contains(".")) {
                extension = originalName.substring(originalName.lastIndexOf("."));
            }
            String filename = UUID.randomUUID().toString() + extension;

            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            String fileUrl = "/uploads/" + sanitizedFolder + "/" + filename;

            return ResponseEntity.ok(Map.of(
                "success", true,
                "url", fileUrl,
                "filename", filename,
                "size", file.getSize()
            ));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to upload file: " + e.getMessage()));
        }
    }

    @DeleteMapping
    public ResponseEntity<?> deleteFile(@RequestParam String url, HttpServletRequest request) {
        String token = request.getHeader("Authorization");
        if (token == null || !token.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body(Map.of("error", "Authentication required"));
        }
        if (!jwtService.validateToken(token.substring(7))) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid token"));
        }

        try {
            String relativePath = url.startsWith("/uploads/") ? url.substring(9) : url;
            Path filePath = Paths.get(uploadDir, relativePath);
            Files.deleteIfExists(filePath);
            return ResponseEntity.ok(Map.of("success", true, "message", "File deleted"));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Failed to delete file"));
        }
    }
}
