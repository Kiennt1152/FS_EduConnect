package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.AuditLog;
import vn.educonnect.entity.TutorProfile;
import vn.educonnect.entity.User;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.TutorProfileRepository;
import vn.educonnect.repository.UserRepository;
import vn.educonnect.service.AnalyticsService;
import vn.educonnect.service.AuditLogService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final TutorProfileRepository tutorProfileRepository;
    private final UserRepository userRepository;
    private final AnalyticsService analyticsService;
    private final AuditLogService auditLogService;

    /** WBS 8.2 - Analytics Dashboard */
    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getPlatformStats()));
    }

    /** WBS 8.1 - Danh sách gia sư chờ xác minh */
    @GetMapping("/tutors/pending")
    public ResponseEntity<ApiResponse<List<TutorProfile>>> getPendingTutors() {
        List<TutorProfile> pending = tutorProfileRepository.findAll()
                .stream()
                .filter(t -> t.getVerificationStatus() == TutorProfile.VerificationStatus.PENDING)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(pending));
    }

    /** WBS 8.1 - Xác minh / từ chối gia sư */
    @PatchMapping("/tutors/{id}/verify")
    public ResponseEntity<ApiResponse<TutorProfile>> verifyTutor(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal org.springframework.security.core.annotation.AuthenticationPrincipal User admin) {
        TutorProfile profile = tutorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tutor not found"));

        String status = body.get("status");
        profile.setVerificationStatus(TutorProfile.VerificationStatus.valueOf(status));
        if ("VERIFIED".equals(status)) {
            profile.setVerifiedAt(LocalDateTime.now());
        }
        TutorProfile saved = tutorProfileRepository.save(profile);

        auditLogService.log(admin, "TUTOR_VERIFY_" + status, "TUTOR_PROFILE", id, "127.0.0.1");
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật thành công", saved));
    }

    /** WBS 8.1 - Danh sách tất cả users */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<User>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                userRepository.findAll(PageRequest.of(page, size))));
    }

    /** WBS 8.1 - Ban / unban user */
    @PatchMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<User>> updateUserStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setStatus(User.UserStatus.valueOf(body.get("status")));
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật thành công", userRepository.save(user)));
    }

    /** WBS 8.3 - Audit Logs */
    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<Page<AuditLog>>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                auditLogService.getAll(PageRequest.of(page, size))));
    }
}
