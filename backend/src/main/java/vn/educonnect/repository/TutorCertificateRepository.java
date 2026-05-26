package vn.educonnect.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.educonnect.entity.TutorCertificate;

import java.util.List;

public interface TutorCertificateRepository extends JpaRepository<TutorCertificate, Long> {
    List<TutorCertificate> findByTutorProfileId(Long tutorProfileId);
    List<TutorCertificate> findByTutorProfileIdAndVerified(Long tutorProfileId, Boolean verified);
}
