package vn.educonnect.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.request.ClassListingRequest;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.*;
import vn.educonnect.service.ClassService;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/classes")
@RequiredArgsConstructor
public class ClassController {

    private final ClassService classService;

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<ClassListing>>> search(
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String gradeLevel,
            @RequestParam(required = false) BigDecimal minFee,
            @RequestParam(required = false) BigDecimal maxFee,
            @RequestParam(required = false) String mode,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                classService.searchClasses(subject, city, district, gradeLevel,
                        minFee, maxFee, mode, PageRequest.of(page, size))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ClassListing>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(classService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ClassListing>> create(
            @Valid @RequestBody ClassListingRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Đăng lớp thành công",
                classService.createClass(request, currentUser)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<Page<ClassListing>>> myClasses(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                classService.getMyClasses(currentUser, PageRequest.of(page, size))));
    }

    @PostMapping("/{classId}/apply")
    public ResponseEntity<ApiResponse<ClassApplication>> apply(
            @PathVariable Long classId,
            @RequestParam(required = false) String coverLetter,
            @RequestParam(required = false) BigDecimal proposedFee,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Ứng tuyển thành công",
                classService.applyToClass(classId, currentUser, coverLetter, proposedFee)));
    }

    @GetMapping("/{classId}/applications")
    public ResponseEntity<ApiResponse<Page<ClassApplication>>> getApplications(
            @PathVariable Long classId,
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                classService.getApplicationsForClass(classId, currentUser, PageRequest.of(page, size))));
    }

    @PatchMapping("/applications/{applicationId}/accept")
    public ResponseEntity<ApiResponse<ClassApplication>> acceptApplication(
            @PathVariable Long applicationId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Chấp nhận thành công",
                classService.acceptApplication(applicationId, currentUser)));
    }

    @GetMapping("/my-applications")
    public ResponseEntity<ApiResponse<Page<ClassApplication>>> myApplications(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                classService.getMyApplications(currentUser, PageRequest.of(page, size))));
    }
}
