package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.*;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.*;
import vn.educonnect.service.TutorService;

import java.math.BigDecimal;
import java.util.Map;

/**
 * Quản lý profile cho tất cả roles sau khi đăng ký
 */
@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final TutorService tutorService;
    private final TutorProfileRepository tutorProfileRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final UserRepository userRepository;

    /** Lấy profile của user hiện tại (bất kể role) */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMyProfile(
            @AuthenticationPrincipal User currentUser) {

        Map<String, Object> result = new java.util.HashMap<>();
        result.put("user", currentUser);

        switch (currentUser.getRole()) {
            case TUTOR -> tutorProfileRepository.findByUserId(currentUser.getId())
                    .ifPresent(p -> result.put("tutorProfile", p));
            case PROVIDER -> providerProfileRepository.findByUserId(currentUser.getId())
                    .ifPresent(p -> result.put("providerProfile", p));
            default -> {}
        }
        result.put("profileComplete", isProfileComplete(currentUser));
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    /** Cập nhật thông tin cơ bản user (tất cả roles) */
    @PutMapping("/me/basic")
    public ResponseEntity<ApiResponse<User>> updateBasicInfo(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User currentUser) {

        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (body.containsKey("fullName") && !body.get("fullName").isBlank())
            user.setFullName(body.get("fullName"));
        if (body.containsKey("phone"))
            user.setPhone(body.get("phone"));
        if (body.containsKey("avatarUrl"))
            user.setAvatarUrl(body.get("avatarUrl"));

        return ResponseEntity.ok(ApiResponse.ok("Cập nhật thành công", userRepository.save(user)));
    }

    /** Tạo hoặc cập nhật Tutor Profile */
    @PutMapping("/me/tutor")
    public ResponseEntity<ApiResponse<TutorProfile>> updateTutorProfile(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser.getRole() != User.Role.TUTOR) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Chỉ dành cho tài khoản Gia sư"));
        }

        TutorProfile.EducationLevel eduLevel = null;
        if (body.get("educationLevel") != null) {
            try { eduLevel = TutorProfile.EducationLevel.valueOf(body.get("educationLevel").toString()); }
            catch (IllegalArgumentException ignored) {}
        }
        BigDecimal hourlyRate = body.get("hourlyRate") != null
                ? new BigDecimal(body.get("hourlyRate").toString()) : null;
        Integer yearsExp = body.get("yearsExperience") != null
                ? Integer.parseInt(body.get("yearsExperience").toString()) : null;

        TutorProfile saved = tutorService.createOrUpdateProfile(
                currentUser, eduLevel,
                (String) body.get("bio"),
                (String) body.get("university"),
                (String) body.get("major"),
                yearsExp, hourlyRate,
                (String) body.get("teachingStyle")
        );
        return ResponseEntity.ok(ApiResponse.ok("Đã gửi hồ sơ chờ admin xác minh", saved));
    }

    /** Tạo hoặc cập nhật Provider Profile */
    @PutMapping("/me/provider")
    public ResponseEntity<ApiResponse<ProviderProfile>> updateProviderProfile(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser.getRole() != User.Role.PROVIDER) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Chỉ dành cho tài khoản Trung tâm"));
        }

        ProviderProfile profile = providerProfileRepository.findByUserId(currentUser.getId())
                .orElse(ProviderProfile.builder().user(currentUser).build());

        if (body.get("centerName") != null) profile.setCenterName(body.get("centerName").toString());
        if (body.get("description") != null) profile.setDescription(body.get("description").toString());
        if (body.get("address") != null) profile.setAddress(body.get("address").toString());
        if (body.get("district") != null) profile.setDistrict(body.get("district").toString());
        if (body.get("city") != null) profile.setCity(body.get("city").toString());
        if (body.get("websiteUrl") != null) profile.setWebsiteUrl(body.get("websiteUrl").toString());
        if (body.get("licenseNumber") != null) profile.setLicenseNumber(body.get("licenseNumber").toString());

        profile.setVerificationStatus(ProviderProfile.VerificationStatus.PENDING);

        return ResponseEntity.ok(ApiResponse.ok(
                "Đã gửi hồ sơ chờ admin xác minh",
                providerProfileRepository.save(profile)));
    }

    /** Kiểm tra profile đã đầy đủ chưa */
    private boolean isProfileComplete(User user) {
        return switch (user.getRole()) {
            case TUTOR -> tutorProfileRepository.findByUserId(user.getId())
                    .map(p -> p.getBio() != null && p.getHourlyRate() != null)
                    .orElse(false);
            case PROVIDER -> providerProfileRepository.findByUserId(user.getId())
                    .map(p -> p.getCenterName() != null && p.getCity() != null)
                    .orElse(false);
            default -> true;
        };
    }
}
