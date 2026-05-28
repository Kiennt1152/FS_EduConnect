package vn.educonnect.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.request.ClassListingRequest;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.dto.response.ClassApplicationResponse;
import vn.educonnect.dto.response.ClassListingResponse;
import vn.educonnect.entity.*;
import vn.educonnect.service.ClassService;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/classes")
@RequiredArgsConstructor
public class ClassController {

    private final ClassService classService;

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<ClassListingResponse>>> search(
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String gradeLevel,
            @RequestParam(required = false) BigDecimal minFee,
            @RequestParam(required = false) BigDecimal maxFee,
            @RequestParam(required = false) String mode,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<ClassListing> result = classService.searchClasses(
                subject, city, district, gradeLevel, minFee, maxFee, mode, PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.ok(result.map(ClassListingResponse::from)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ClassListingResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(ClassListingResponse.from(classService.getById(id))));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ClassListingResponse>> create(
            @Valid @RequestBody ClassListingRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Đăng lớp thành công",
                ClassListingResponse.from(classService.createClass(request, currentUser))));
    }

    /** Lớp học của tôi (CLIENT / PROVIDER) */
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<Page<ClassListingResponse>>> myClasses(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ClassListing> result = classService.getMyClasses(currentUser, PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.ok(result.map(ClassListingResponse::from)));
    }

    /** Đơn ứng tuyển của tôi (TUTOR) */
    @GetMapping("/my-applications")
    public ResponseEntity<ApiResponse<Page<ClassApplicationResponse>>> myApplications(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ClassApplication> result = classService.getMyApplications(currentUser, PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.ok(result.map(classService::toApplicationResponse)));
    }

    /** Ứng tuyển vào lớp */
    @PostMapping("/{classId}/apply")
    public ResponseEntity<ApiResponse<ClassApplicationResponse>> apply(
            @PathVariable Long classId,
            @RequestParam(required = false) String coverLetter,
            @RequestParam(required = false) BigDecimal proposedFee,
            @AuthenticationPrincipal User currentUser) {
        ClassApplication app = classService.applyToClass(classId, currentUser, coverLetter, proposedFee);
        return ResponseEntity.ok(ApiResponse.ok("Ứng tuyển thành công",
                classService.toApplicationResponse(app)));
    }

    /** Danh sách ứng tuyển của 1 lớp (dành cho chủ lớp) */
    @GetMapping("/{classId}/applications")
    public ResponseEntity<ApiResponse<Page<ClassApplicationResponse>>> getApplications(
            @PathVariable Long classId,
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<ClassApplicationResponse> result = classService.getApplicationsForClass(
                classId, currentUser, PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    /** Chấp nhận ứng tuyển */
    @PatchMapping("/applications/{applicationId}/accept")
    public ResponseEntity<ApiResponse<ClassApplicationResponse>> acceptApplication(
            @PathVariable Long applicationId,
            @AuthenticationPrincipal User currentUser) {
        ClassApplication app = classService.acceptApplication(applicationId, currentUser);
        return ResponseEntity.ok(ApiResponse.ok("Chấp nhận thành công",
                classService.toApplicationResponse(app)));
    }
}
