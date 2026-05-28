package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.*;
import vn.educonnect.service.TutorService;
import vn.educonnect.service.FileStorageService;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/tutors")
@RequiredArgsConstructor
public class TutorController {

    private final TutorService tutorService;
    private final FileStorageService fileStorageService;

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<TutorProfile>>> search(
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) BigDecimal minRate,
            @RequestParam(required = false) BigDecimal maxRate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                tutorService.searchTutors(subject, minRate, maxRate, PageRequest.of(page, size))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TutorProfile>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(tutorService.getById(id)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<TutorProfile>> getMyProfile(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(tutorService.getByUserId(currentUser.getId())));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<TutorProfile>> updateProfile(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User currentUser) {
        TutorProfile.EducationLevel eduLevel = null;
        if (body.get("educationLevel") != null) {
            eduLevel = TutorProfile.EducationLevel.valueOf(body.get("educationLevel").toString());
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
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật hồ sơ thành công", saved));
    }

    @PostMapping("/me/subjects")
    public ResponseEntity<ApiResponse<TutorSubject>> addSubject(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User currentUser) {
        TutorProfile profile = tutorService.getByUserId(currentUser.getId());
        TutorSubject subject = tutorService.addSubject(
                profile.getId(), body.get("subjectName"), body.get("gradeLevel"));
        return ResponseEntity.ok(ApiResponse.ok("Thêm môn học thành công", subject));
    }

    @DeleteMapping("/me/subjects/{subjectId}")
    public ResponseEntity<ApiResponse<Void>> deleteSubject(
            @PathVariable Long subjectId,
            @AuthenticationPrincipal User currentUser) {
        tutorService.deleteSubject(subjectId, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Đã xóa môn học", null));
    }

    @PostMapping("/me/certificates")
    public ResponseEntity<ApiResponse<TutorCertificate>> addCertificate(
            @RequestParam("certificateName") String certificateName,
            @RequestParam(value = "issuer", required = false) String issuer,
            @RequestParam(value = "issuedDate", required = false) String issuedDate,
            @RequestParam(value = "file", required = false) org.springframework.web.multipart.MultipartFile file,
            @AuthenticationPrincipal User currentUser) {
        TutorProfile profile = tutorService.getByUserId(currentUser.getId());

        String fileUrl = null;
        if (file != null && !file.isEmpty()) {
            fileUrl = fileStorageService.store(file, currentUser.getId());
        }

        TutorCertificate cert = tutorService.addCertificate(
                profile.getId(), certificateName, issuer, fileUrl);
        return ResponseEntity.ok(ApiResponse.ok("Thêm chứng chỉ thành công", cert));
    }

    @DeleteMapping("/me/certificates/{certId}")
    public ResponseEntity<ApiResponse<Void>> deleteCertificate(
            @PathVariable Long certId,
            @AuthenticationPrincipal User currentUser) {
        tutorService.deleteCertificate(certId, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Đã xóa chứng chỉ", null));
    }
}
