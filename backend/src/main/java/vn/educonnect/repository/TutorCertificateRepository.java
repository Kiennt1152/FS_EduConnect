package vn.educonnect.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.educonnect.entity.TutorCertificate;

import java.util.List;

public interface TutorCertificateRepository extends JpaRepository<TutorCertificate, Long> {
    List<TutorCertificate> findByTutorProfileId(Long tutorProfileId);
    List<TutorCertificate> findByTutorProfileIdAndVerified(Long tutorProfileId, Boolean verified);
    long countByVerifiedFalse();

    @Query("""
        SELECT c FROM TutorCertificate c
        JOIN FETCH c.tutorProfile t
        JOIN FETCH t.user
        WHERE c.verified = false
        ORDER BY c.id DESC
    """)
    List<TutorCertificate> findPendingWithTutor();

    @Query("""
        SELECT c FROM TutorCertificate c
        JOIN FETCH c.tutorProfile t
        JOIN FETCH t.user
        WHERE c.id = :id
    """)
    java.util.Optional<TutorCertificate> findByIdWithTutor(@Param("id") Long id);
}
