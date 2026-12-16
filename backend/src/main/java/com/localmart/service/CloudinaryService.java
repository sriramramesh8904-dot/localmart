package com.localmart.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@Service
public class CloudinaryService {

    private static final Logger log = LoggerFactory.getLogger(CloudinaryService.class);

    @Autowired
    private Cloudinary cloudinary;

    @Value("${cloudinary.cloud-name:your_cloud_name}")
    private String cloudName;

    @Value("${cloudinary.api-key:your_api_key}")
    private String apiKey;

    /**
     * Uploads a multipart image file to Cloudinary and returns the secure URL.
     * If Cloudinary credentials are default placeholders or offline, falls back to
     * a local storage or demo URL gracefully so development and testing never crash.
     */
    public String uploadImage(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            return null;
        }

        // Check if real Cloudinary credentials are configured
        boolean isCloudinaryConfigured = cloudName != null 
                && !cloudName.isBlank() 
                && !cloudName.equalsIgnoreCase("your_cloud_name")
                && apiKey != null 
                && !apiKey.isBlank() 
                && !apiKey.equalsIgnoreCase("your_api_key");

        if (isCloudinaryConfigured) {
            try {
                log.info("Uploading image '{}' to Cloudinary (cloud_name: {})...", file.getOriginalFilename(), cloudName);
                Map<?, ?> uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                        "folder", "localmart/products",
                        "resource_type", "image"
                ));
                String secureUrl = (String) uploadResult.get("secure_url");
                log.info("Cloudinary upload successful: {}", secureUrl);
                return secureUrl;
            } catch (Exception ex) {
                log.warn("Cloudinary upload failed ({}). Falling back to local storage handler.", ex.getMessage());
            }
        } else {
            log.info("Cloudinary credentials are placeholders. Using local storage fallback for development.");
        }

        // Fallback: Save to local ./uploads directory and return local accessible URL
        return saveFileLocally(file);
    }

    private String saveFileLocally(MultipartFile file) throws IOException {
        String uploadDir = "uploads";
        Path uploadPath = Paths.get(uploadDir);

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        } else {
            extension = ".jpg";
        }

        String uniqueFileName = UUID.randomUUID().toString() + extension;
        Path filePath = uploadPath.resolve(uniqueFileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // Return path accessible via Spring Boot WebMvcConfig /uploads/**
        return "/uploads/" + uniqueFileName;
    }
}
