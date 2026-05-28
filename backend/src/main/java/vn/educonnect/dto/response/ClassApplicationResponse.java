package vn.educonnect.dto.response;

import lombok.Builder;
import lombok.Data;
import vn.educonnect.entity.ClassApplication;
import vn.educonnect.entity.TutorProfile;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data @Builder
public class ClassApplicationResponse {
    private Long id;
    private String status;
    private String coverLetter;
    private BigDecimal proposedFee;
    private LocalDateTime appliedAt;
    // Tutor user
    private Long tutorId;
    private String tutorName;
    private String tutorEmail;
    // Tutor profile (để xem hồ sơ khi chọn ứng viên)
    private Long tutorProfileId;
    private String tutorBio;
    private String tutorUniversity;
    private String tutorMajor;
    private Integer tutorYearsExperience;
    private BigDecimal tutorHourlyRate;
    private BigDecimal tutorRatingAvg;
    private Integer tutorTotalReviews;
    private String tutorVerificationStatus;
    private String tutorEducationLevel;
    private List<String> tutorSubjects;
    // Class info
    private Long classId;
    private String classTitle;
    private String classSubject;
    private String classCity;
    private String classDistrict;
    private String classStatus;

    public static ClassApplicationResponse from(ClassApplication a) {
        return from(a, null);
    }

    public static ClassApplicationResponse from(ClassApplication a, TutorProfile profile) {
        ClassApplicationResponseBuilder b = ClassApplicationResponse.builder()
                .id(a.getId())
                .status(a.getStatus() != null ? a.getStatus().name() : null)
                .coverLetter(a.getCoverLetter())
                .proposedFee(a.getProposedFee())
                .appliedAt(a.getAppliedAt())
                .tutorId(a.getTutor() != null ? a.getTutor().getId() : null)
                .tutorName(a.getTutor() != null ? a.getTutor().getFullName() : null)
                .tutorEmail(a.getTutor() != null ? a.getTutor().getEmail() : null)
                .classId(a.getClassListing() != null ? a.getClassListing().getId() : null)
                .classTitle(a.getClassListing() != null ? a.getClassListing().getTitle() : null)
                .classSubject(a.getClassListing() != null ? a.getClassListing().getSubject() : null)
                .classCity(a.getClassListing() != null ? a.getClassListing().getCity() : null)
                .classDistrict(a.getClassListing() != null ? a.getClassListing().getDistrict() : null)
                .classStatus(a.getClassListing() != null && a.getClassListing().getStatus() != null
                        ? a.getClassListing().getStatus().name() : null);

        if (profile != null) {
            b.tutorProfileId(profile.getId())
                    .tutorBio(profile.getBio())
                    .tutorUniversity(profile.getUniversity())
                    .tutorMajor(profile.getMajor())
                    .tutorYearsExperience(profile.getYearsExperience())
                    .tutorHourlyRate(profile.getHourlyRate())
                    .tutorRatingAvg(profile.getRatingAvg())
                    .tutorTotalReviews(profile.getTotalReviews())
                    .tutorVerificationStatus(profile.getVerificationStatus() != null
                            ? profile.getVerificationStatus().name() : null)
                    .tutorEducationLevel(profile.getEducationLevel() != null
                            ? profile.getEducationLevel().name() : null);
            if (profile.getSubjects() != null) {
                b.tutorSubjects(profile.getSubjects().stream()
                        .map(s -> s.getSubjectName() + (s.getGradeLevel() != null ? " (" + s.getGradeLevel() + ")" : ""))
                        .collect(Collectors.toList()));
            }
        }
        return b.build();
    }
}
