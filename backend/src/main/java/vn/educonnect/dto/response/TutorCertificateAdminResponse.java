package vn.educonnect.dto.response;

import lombok.Builder;
import lombok.Data;
import vn.educonnect.entity.TutorCertificate;

import java.time.LocalDate;

@Data @Builder
public class TutorCertificateAdminResponse {
    private Long id;
    private String certificateName;
    private String issuer;
    private LocalDate issuedDate;
    private String fileUrl;
    private Boolean verified;
    private Long tutorProfileId;
    private String tutorName;
    private String tutorEmail;
    private String tutorVerificationStatus;

    public static TutorCertificateAdminResponse from(TutorCertificate cert) {
        return TutorCertificateAdminResponse.builder()
                .id(cert.getId())
                .certificateName(cert.getCertificateName())
                .issuer(cert.getIssuer())
                .issuedDate(cert.getIssuedDate())
                .fileUrl(cert.getFileUrl())
                .verified(cert.getVerified())
                .tutorProfileId(cert.getTutorProfile() != null ? cert.getTutorProfile().getId() : null)
                .tutorName(cert.getTutorProfile() != null && cert.getTutorProfile().getUser() != null
                        ? cert.getTutorProfile().getUser().getFullName() : null)
                .tutorEmail(cert.getTutorProfile() != null && cert.getTutorProfile().getUser() != null
                        ? cert.getTutorProfile().getUser().getEmail() : null)
                .tutorVerificationStatus(cert.getTutorProfile() != null
                        && cert.getTutorProfile().getVerificationStatus() != null
                        ? cert.getTutorProfile().getVerificationStatus().name() : null)
                .build();
    }
}
