package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.TutorProfile;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.TutorProfileRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final TutorProfileRepository tutorProfileRepository;

    @GetMapping("/tutors/pending")
    public ResponseEntity<ApiResponse<List<TutorProfile>>> getPendingTutors() {
        List<TutorProfile> pending = tutorProfileRepository
                .findAll()
                .stream()
                .filter(t -> t.getVerificationStatus() == TutorProfile.VerificationStatus.PENDING)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(pending));
    }

    @PatchMapping("/tutors/{id}/verify")
    public ResponseEntity<ApiResponse<TutorProfile>> verifyTutor(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        TutorProfile profile = tutorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tutor not found"));
        String status = body.get("status");
        profile.setVerificationStatus(TutorProfile.VerificationStatus.valueOf(status));
        if ("VERIFIED".equals(status)) {
            profile.setVerifiedAt(LocalDateTime.now());
        }
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật thành công", tutorProfileRepository.save(profile)));
    }
}
