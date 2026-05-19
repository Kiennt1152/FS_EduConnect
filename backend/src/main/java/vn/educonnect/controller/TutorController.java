package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.TutorProfile;
import vn.educonnect.entity.User;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.TutorProfileRepository;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/tutors")
@RequiredArgsConstructor
public class TutorController {

    private final TutorProfileRepository tutorProfileRepository;

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<TutorProfile>>> search(
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) BigDecimal minRate,
            @RequestParam(required = false) BigDecimal maxRate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                tutorProfileRepository.searchTutors(subject, minRate, maxRate, PageRequest.of(page, size))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TutorProfile>> getById(@PathVariable Long id) {
        TutorProfile profile = tutorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tutor not found"));
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<TutorProfile>> getMyProfile(@AuthenticationPrincipal User currentUser) {
        TutorProfile profile = tutorProfileRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }
}
