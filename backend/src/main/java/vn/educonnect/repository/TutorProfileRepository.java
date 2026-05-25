package vn.educonnect.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.educonnect.entity.TutorProfile;

import java.math.BigDecimal;
import java.util.Optional;

public interface TutorProfileRepository extends JpaRepository<TutorProfile, Long> {

    Optional<TutorProfile> findByUserId(Long userId);

    @Query("""
        SELECT DISTINCT t FROM TutorProfile t
        JOIN t.subjects s
        WHERE t.verificationStatus = 'VERIFIED'
        AND (:subject IS NULL OR LOWER(s.subjectName) LIKE LOWER(CONCAT('%', :subject, '%')))
        AND (:minRate IS NULL OR t.hourlyRate >= :minRate)
        AND (:maxRate IS NULL OR t.hourlyRate <= :maxRate)
        ORDER BY t.ratingAvg DESC
    """)
    Page<TutorProfile> searchTutors(
        @Param("subject") String subject,
        @Param("minRate") BigDecimal minRate,
        @Param("maxRate") BigDecimal maxRate,
        Pageable pageable
    );

    long countByVerificationStatus(TutorProfile.VerificationStatus status);
}
