package vn.educonnect.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import vn.educonnect.exception.BadRequestException;

import java.io.IOException;
import java.nio.file.*;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
public class FileStorageService {

    @Value("${app.upload-dir:uploads/certificates}")
    private String uploadDir;

    private static final List<String> ALLOWED_TYPES = Arrays.asList(
            "image/jpeg", "image/png", "image/jpg",
            "application/pdf"
    );
    private static final long MAX_SIZE = 10 * 1024 * 1024; // 10MB

    public String store(MultipartFile file, Long userId) {
        if (file.isEmpty()) throw new BadRequestException("File không được để trống");
        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new BadRequestException("Chỉ chấp nhận file JPG, PNG hoặc PDF");
        }
        if (file.getSize() > MAX_SIZE) {
            throw new BadRequestException("File không được vượt quá 10MB");
        }

        try {
            // Tạo thư mục nếu chưa có
            Path uploadPath = Paths.get(uploadDir, String.valueOf(userId));
            Files.createDirectories(uploadPath);

            // Tạo tên file unique
            String originalName = file.getOriginalFilename();
            String ext = originalName != null && originalName.contains(".")
                    ? originalName.substring(originalName.lastIndexOf("."))
                    : ".jpg";
            String fileName = UUID.randomUUID() + ext;

            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Trả về URL tương đối
            return "/api/files/" + userId + "/" + fileName;
        } catch (IOException e) {
            log.error("Failed to store file", e);
            throw new BadRequestException("Không thể lưu file: " + e.getMessage());
        }
    }

    public byte[] load(Long userId, String fileName) {
        try {
            Path filePath = Paths.get(uploadDir, String.valueOf(userId), fileName);
            return Files.readAllBytes(filePath);
        } catch (IOException e) {
            throw new BadRequestException("Không tìm thấy file");
        }
    }

    public String getContentType(String fileName) {
        if (fileName.endsWith(".pdf")) return "application/pdf";
        if (fileName.endsWith(".png")) return "image/png";
        return "image/jpeg";
    }

    public void delete(String fileUrl) {
        try {
            // fileUrl = /api/files/{userId}/{fileName}
            String[] parts = fileUrl.replace("/api/files/", "").split("/");
            if (parts.length == 2) {
                Path filePath = Paths.get(uploadDir, parts[0], parts[1]);
                Files.deleteIfExists(filePath);
            }
        } catch (IOException e) {
            log.warn("Could not delete file: {}", fileUrl);
        }
    }
}
