package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.User;
import vn.educonnect.service.FileStorageService;

import java.util.Map;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileStorageService fileStorageService;

    /** Upload file chứng chỉ/bằng cấp */
    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Map<String, String>>> upload(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User currentUser) {
        String fileUrl = fileStorageService.store(file, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Upload thành công",
                Map.of("url", fileUrl, "name", file.getOriginalFilename())));
    }

    /** Serve file (public — để hiển thị ảnh/PDF) */
    @GetMapping("/{userId}/{fileName}")
    public ResponseEntity<byte[]> serveFile(
            @PathVariable Long userId,
            @PathVariable String fileName) {
        byte[] data = fileStorageService.load(userId, fileName);
        String contentType = fileStorageService.getContentType(fileName);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, contentType)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + fileName + "\"")
                .body(data);
    }
}
