package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.dto.response.TutorCertificateAdminResponse;
import vn.educonnect.entity.*;
import vn.educonnect.exception.BadRequestException;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final TutorProfileRepository tutorProfileRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final TutorCertificateRepository certificateRepository;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public List<TutorCertificateAdminResponse> getPendingCertificates() {
        return certificateRepository.findPendingWithTutor().stream()
                .map(TutorCertificateAdminResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public TutorCertificateAdminResponse verifyCertificate(Long certificateId, boolean verified, User admin) {
        TutorCertificate cert = certificateRepository.findByIdWithTutor(certificateId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chứng chỉ"));

        cert.setVerified(verified);
        TutorCertificate saved = certificateRepository.save(cert);

        User tutor = saved.getTutorProfile().getUser();
        String title = verified ? "Chứng chỉ đã được xác minh" : "Chứng chỉ chưa đạt yêu cầu";
        String body = verified
                ? "Chứng chỉ \"" + saved.getCertificateName() + "\" đã được admin xác minh."
                : "Chứng chỉ \"" + saved.getCertificateName()
                + "\" chưa được chấp nhận. Vui lòng tải lên bản hợp lệ.";
        notificationService.send(tutor, "CERT_VERIFY", title, body, saved.getId(), "TUTOR_CERTIFICATE");

        auditLogService.log(admin, verified ? "CERT_VERIFY_APPROVE" : "CERT_VERIFY_REJECT",
                "TUTOR_CERTIFICATE", certificateId, "127.0.0.1");

        if (verified) {
            maybeAutoVerifyTutorProfile(saved.getTutorProfile(), admin);
        }
        return TutorCertificateAdminResponse.from(saved);
    }

    /**
     * Khi tất cả chứng chỉ đã xác minh và hồ sơ đủ thông tin → tự động VERIFIED
     * để gia sư xuất hiện trên trang Tìm gia sư.
     */
    private void maybeAutoVerifyTutorProfile(TutorProfile profile, User admin) {
        if (profile.getVerificationStatus() == TutorProfile.VerificationStatus.VERIFIED) {
            return;
        }
        if (profile.getBio() == null || profile.getBio().isBlank()
                || profile.getHourlyRate() == null) {
            return;
        }

        List<TutorCertificate> certs = certificateRepository.findByTutorProfileId(profile.getId());
        if (!certs.isEmpty() && certs.stream().anyMatch(c -> !Boolean.TRUE.equals(c.getVerified()))) {
            return;
        }

        User tutorUser = profile.getUser();
        if (tutorUser.getStatus() == User.UserStatus.PENDING_VERIFY) {
            tutorUser.setStatus(User.UserStatus.ACTIVE);
            userRepository.save(tutorUser);
        }

        profile.setVerificationStatus(TutorProfile.VerificationStatus.VERIFIED);
        profile.setVerifiedAt(LocalDateTime.now());
        tutorProfileRepository.save(profile);

        notificationService.send(tutorUser, "TUTOR_VERIFY",
                "Hồ sơ gia sư đã được xác minh",
                "Tất cả chứng chỉ đã được duyệt. Hồ sơ của bạn đã hiển thị công khai trên hệ thống.",
                profile.getId(), "TUTOR_PROFILE");
        auditLogService.log(admin, "TUTOR_AUTO_VERIFY", "TUTOR_PROFILE", profile.getId(), "127.0.0.1");
    }

    public Page<User> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable);
    }

    public List<User> getPendingUsers() {
        return userRepository.findByStatusOrderByCreatedAtDesc(User.UserStatus.PENDING_VERIFY);
    }

    @Transactional
    public User verifyUserAccount(Long userId, User.UserStatus status, User admin) {
        if (status != User.UserStatus.ACTIVE && status != User.UserStatus.INACTIVE) {
            throw new BadRequestException("Trạng thái không hợp lệ. Dùng ACTIVE hoặc INACTIVE.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy user"));
        if (user.getRole() == User.Role.ADMIN) {
            throw new BadRequestException("Không thể thay đổi trạng thái admin");
        }

        user.setStatus(status);
        User saved = userRepository.save(user);

        String title = status == User.UserStatus.ACTIVE
                ? "Tài khoản đã được phê duyệt"
                : "Tài khoản bị từ chối";
        String body = status == User.UserStatus.ACTIVE
                ? "Bạn có thể sử dụng đầy đủ tính năng EduConnect."
                : "Liên hệ admin nếu cần hỗ trợ thêm.";
        notificationService.send(saved, "ACCOUNT_VERIFY", title, body, saved.getId(), "USER");

        auditLogService.log(admin, "USER_VERIFY_" + status.name(), "USER", userId, "127.0.0.1");
        return saved;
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
            User tutorUser = profile.getUser();
            if (tutorUser.getStatus() == User.UserStatus.PENDING_VERIFY) {
                tutorUser.setStatus(User.UserStatus.ACTIVE);
                userRepository.save(tutorUser);
            }
            certificateRepository.findByTutorProfileId(profile.getId()).forEach(c -> {
                c.setVerified(true);
                certificateRepository.save(c);
            });
        } else if (status == TutorProfile.VerificationStatus.REJECTED) {
            profile.setVerifiedAt(null);
        }
        TutorProfile saved = tutorProfileRepository.save(profile);

        User tutor = saved.getUser();
        String title = status == TutorProfile.VerificationStatus.VERIFIED
                ? "Hồ sơ gia sư đã được xác minh"
                : "Hồ sơ gia sư bị từ chối";
        String body = status == TutorProfile.VerificationStatus.VERIFIED
                ? "Hồ sơ của bạn đã hiển thị công khai trên hệ thống."
                : "Vui lòng cập nhật hồ sơ và gửi lại để admin xem xét.";
        notificationService.send(tutor, "TUTOR_VERIFY", title, body, saved.getId(), "TUTOR_PROFILE");

        auditLogService.log(admin, "TUTOR_VERIFY_" + status.name(),
                "TUTOR_PROFILE", tutorProfileId, "127.0.0.1");
        return saved;
    }

    @Transactional
    public ProviderProfile verifyProvider(Long providerProfileId,
                                          ProviderProfile.VerificationStatus status,
                                          User admin) {
        ProviderProfile profile = providerProfileRepository.findById(providerProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ trung tâm"));

        profile.setVerificationStatus(status);
        ProviderProfile saved = providerProfileRepository.save(profile);

        User providerUser = saved.getUser();
        if (status == ProviderProfile.VerificationStatus.VERIFIED
                && providerUser.getStatus() == User.UserStatus.PENDING_VERIFY) {
            providerUser.setStatus(User.UserStatus.ACTIVE);
            userRepository.save(providerUser);
        }

        String title = status == ProviderProfile.VerificationStatus.VERIFIED
                ? "Hồ sơ trung tâm đã được xác minh"
                : "Hồ sơ trung tâm bị từ chối";
        String body = status == ProviderProfile.VerificationStatus.VERIFIED
                ? "Trung tâm của bạn đã được hiển thị trên hệ thống."
                : "Vui lòng cập nhật hồ sơ và gửi lại để admin xem xét.";
        notificationService.send(providerUser, "PROVIDER_VERIFY", title, body,
                saved.getId(), "PROVIDER_PROFILE");

        auditLogService.log(admin, "PROVIDER_VERIFY_" + status.name(),
                "PROVIDER_PROFILE", providerProfileId, "127.0.0.1");
        return saved;
    }
}
