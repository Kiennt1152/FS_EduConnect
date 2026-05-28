package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.dto.response.TutorCertificateAdminResponse;
import vn.educonnect.entity.*;
import vn.educonnect.service.AdminService;
import vn.educonnect.service.AnalyticsService;
import vn.educonnect.service.AuditLogService;
import vn.educonnect.service.ProviderService;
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
    private final ProviderService providerService;
    private final AnalyticsService analyticsService;
    private final AuditLogService auditLogService;

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getPlatformStats()));
    }

    /** Tài khoản mới đăng ký chờ phê duyệt */
    @GetMapping("/users/pending")
    public ResponseEntity<ApiResponse<List<User>>> getPendingUsers() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getPendingUsers()));
    }

    @PatchMapping("/users/{id}/verify")
    public ResponseEntity<ApiResponse<User>> verifyUser(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User admin) {
        User.UserStatus status = User.UserStatus.valueOf(body.get("status"));
        User saved = adminService.verifyUserAccount(id, status, admin);
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật tài khoản thành công", saved));
    }

    /** Chứng chỉ gia sư chờ xác minh */
    @GetMapping("/certificates/pending")
    public ResponseEntity<ApiResponse<List<TutorCertificateAdminResponse>>> getPendingCertificates() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getPendingCertificates()));
    }

    @PatchMapping("/certificates/{id}/verify")
    public ResponseEntity<ApiResponse<TutorCertificateAdminResponse>> verifyCertificate(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body,
            @AuthenticationPrincipal User admin) {
        boolean verified = Boolean.TRUE.equals(body.get("verified"));
        TutorCertificateAdminResponse saved = adminService.verifyCertificate(id, verified, admin);
        return ResponseEntity.ok(ApiResponse.ok(
                verified ? "Đã xác minh chứng chỉ" : "Đã từ chối chứng chỉ", saved));
    }

    /** Hồ sơ gia sư chờ xác minh (tạo mới / cập nhật) */
    @GetMapping("/tutors/pending")
    public ResponseEntity<ApiResponse<List<TutorProfile>>> getPendingTutors() {
        return ResponseEntity.ok(ApiResponse.ok(tutorService.getPendingVerification()));
    }

    @PatchMapping("/tutors/{id}/verify")
    public ResponseEntity<ApiResponse<TutorProfile>> verifyTutor(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User admin) {
        TutorProfile.VerificationStatus status =
                TutorProfile.VerificationStatus.valueOf(body.get("status"));
        TutorProfile saved = adminService.verifyTutor(id, status, admin);
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật hồ sơ gia sư thành công", saved));
    }

    /** Hồ sơ trung tâm chờ xác minh */
    @GetMapping("/providers/pending")
    public ResponseEntity<ApiResponse<List<ProviderProfile>>> getPendingProviders() {
        return ResponseEntity.ok(ApiResponse.ok(providerService.getPendingVerification()));
    }

    @PatchMapping("/providers/{id}/verify")
    public ResponseEntity<ApiResponse<ProviderProfile>> verifyProvider(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User admin) {
        ProviderProfile.VerificationStatus status =
                ProviderProfile.VerificationStatus.valueOf(body.get("status"));
        ProviderProfile saved = adminService.verifyProvider(id, status, admin);
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật hồ sơ trung tâm thành công", saved));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<User>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                adminService.getAllUsers(PageRequest.of(page, size))));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<User>> updateUserStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        User.UserStatus status = User.UserStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật thành công",
                adminService.updateUserStatus(id, status)));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<Page<AuditLog>>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                auditLogService.getAll(PageRequest.of(page, size))));
    }
}
