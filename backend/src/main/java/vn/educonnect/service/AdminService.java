package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.entity.*;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.*;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final TutorProfileRepository tutorProfileRepository;
    private final AuditLogService auditLogService;

    public Page<User> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable);
    }

    @Transactional
    public User updateUserStatus(Long userId, User.UserStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy user"));
        user.setStatus(status);
        return userRepository.save(user);
    }

    @Transactional
    public TutorProfile verifyTutor(Long tutorProfileId, TutorProfile.VerificationStatus status,
                                     User admin) {
        TutorProfile profile = tutorProfileRepository.findById(tutorProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ gia sư"));

        profile.setVerificationStatus(status);
        if (status == TutorProfile.VerificationStatus.VERIFIED) {
            profile.setVerifiedAt(LocalDateTime.now());
        }
        TutorProfile saved = tutorProfileRepository.save(profile);

        auditLogService.log(admin, "TUTOR_VERIFY_" + status.name(),
                "TUTOR_PROFILE", tutorProfileId, "127.0.0.1");
        return saved;
    }
}
