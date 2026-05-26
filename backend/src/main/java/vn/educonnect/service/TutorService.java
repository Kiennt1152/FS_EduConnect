package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.entity.*;
import vn.educonnect.exception.BadRequestException;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.*;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TutorService {

    private final TutorProfileRepository tutorProfileRepository;
    private final TutorCertificateRepository certificateRepository;
    private final TutorSubjectRepository subjectRepository;

    public Page<TutorProfile> searchTutors(String subject, BigDecimal minRate,
                                            BigDecimal maxRate, Pageable pageable) {
        return tutorProfileRepository.searchTutors(subject, minRate, maxRate, pageable);
    }

    public TutorProfile getById(Long id) {
        return tutorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy gia sư"));
    }

    public TutorProfile getByUserId(Long userId) {
        return tutorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Chưa có hồ sơ gia sư"));
    }

    @Transactional
    public TutorProfile createOrUpdateProfile(User user, TutorProfile.EducationLevel educationLevel,
            String bio, String university, String major, Integer yearsExperience,
            BigDecimal hourlyRate, String teachingStyle) {

        TutorProfile profile = tutorProfileRepository.findByUserId(user.getId())
                .orElse(TutorProfile.builder().user(user).build());

        if (bio != null) profile.setBio(bio);
        if (educationLevel != null) profile.setEducationLevel(educationLevel);
        if (university != null) profile.setUniversity(university);
        if (major != null) profile.setMajor(major);
        if (yearsExperience != null) profile.setYearsExperience(yearsExperience);
        if (hourlyRate != null) profile.setHourlyRate(hourlyRate);
        if (teachingStyle != null) profile.setTeachingStyle(teachingStyle);

        // Nếu chưa có profile thì set PENDING để admin xét duyệt
        if (profile.getId() == null) {
            profile.setVerificationStatus(TutorProfile.VerificationStatus.PENDING);
        }
        return tutorProfileRepository.save(profile);
    }

    @Transactional
    public TutorCertificate addCertificate(Long tutorProfileId, String name,
                                            String issuer, String fileUrl) {
        TutorProfile profile = tutorProfileRepository.findById(tutorProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ"));
        TutorCertificate cert = TutorCertificate.builder()
                .tutorProfile(profile)
                .certificateName(name)
                .issuer(issuer)
                .fileUrl(fileUrl)
                .build();
        return certificateRepository.save(cert);
    }

    @Transactional
    public TutorSubject addSubject(Long tutorProfileId, String subjectName, String gradeLevel) {
        TutorProfile profile = tutorProfileRepository.findById(tutorProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ"));
        TutorSubject subject = TutorSubject.builder()
                .tutorProfile(profile)
                .subjectName(subjectName)
                .gradeLevel(gradeLevel)
                .build();
        return subjectRepository.save(subject);
    }

    @Transactional
    public void deleteSubject(Long subjectId, Long userId) {
        TutorSubject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy môn học"));
        if (!subject.getTutorProfile().getUser().getId().equals(userId)) {
            throw new BadRequestException("Không có quyền xóa");
        }
        subjectRepository.delete(subject);
    }

    public List<TutorProfile> getPendingVerification() {
        return tutorProfileRepository.findAll().stream()
                .filter(t -> t.getVerificationStatus() == TutorProfile.VerificationStatus.PENDING)
                .toList();
    }
}
