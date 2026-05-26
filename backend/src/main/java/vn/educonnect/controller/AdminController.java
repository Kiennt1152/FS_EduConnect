package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.*;
import vn.educonnect.service.AdminService;
import vn.educonnect.service.AnalyticsService;
import vn.educonnect.service.AuditLogService;
import vn.educonnect.service.TutorService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final TutorService tutorService;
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
        return ResponseEntity.ok(ApiResponse.ok(tutorService.getPendingVerification()));
    }

    /** WBS 8.1 - Xác minh / từ chối gia sư */
    @PatchMapping("/tutors/{id}/verify")
    public ResponseEntity<ApiResponse<TutorProfile>> verifyTutor(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User admin) {
        TutorProfile.VerificationStatus status =
                TutorProfile.VerificationStatus.valueOf(body.get("status"));
        TutorProfile saved = adminService.verifyTutor(id, status, admin);
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật thành công", saved));
    }

    /** WBS 8.1 - Danh sách tất cả users */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<User>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.getAllUsers(PageRequest.of(page, size))));
    }

    /** WBS 8.1 - Ban / unban user */
    @PatchMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<User>> updateUserStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        User.UserStatus status = User.UserStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật thành công",
                adminService.updateUserStatus(id, status)));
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
