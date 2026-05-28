package vn.educonnect.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.educonnect.entity.TutorProfile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface TutorProfileRepository extends JpaRepository<TutorProfile, Long> {

    Optional<TutorProfile> findByUserId(Long userId);

    @Query("SELECT t FROM TutorProfile t LEFT JOIN FETCH t.subjects WHERE t.user.id = :userId")
    Optional<TutorProfile> findByUserIdWithSubjects(@Param("userId") Long userId);

    /**
     * Tìm kiếm gia sư — hiển thị TẤT CẢ (kể cả chưa xác minh)
     * Ưu tiên: VERIFIED > PENDING > UNVERIFIED
     * Nếu không có subjects thì vẫn hiển thị (LEFT JOIN)
     */
    @Query("""
        SELECT DISTINCT t FROM TutorProfile t
        LEFT JOIN t.subjects s
        WHERE t.user.status = 'ACTIVE'
        AND t.verificationStatus = 'VERIFIED'
        AND (:subject IS NULL OR :subject = ''
             OR LOWER(s.subjectName) LIKE LOWER(CONCAT('%', :subject, '%')))
        AND (:minRate IS NULL OR t.hourlyRate IS NULL OR t.hourlyRate >= :minRate)
        AND (:maxRate IS NULL OR t.hourlyRate IS NULL OR t.hourlyRate <= :maxRate)
        ORDER BY
            CASE t.verificationStatus
                WHEN 'VERIFIED' THEN 0
                WHEN 'PENDING'  THEN 1
                ELSE 2
            END ASC,
            t.ratingAvg DESC
    """)
    Page<TutorProfile> searchTutors(
        @Param("subject") String subject,
        @Param("minRate") BigDecimal minRate,
        @Param("maxRate") BigDecimal maxRate,
        Pageable pageable
    );

    long countByVerificationStatus(TutorProfile.VerificationStatus status);

    @Query("""
        SELECT DISTINCT t FROM TutorProfile t
        JOIN FETCH t.user
        LEFT JOIN FETCH t.certificates
        WHERE t.verificationStatus = :status
        ORDER BY t.createdAt ASC
    """)
    List<TutorProfile> findByVerificationStatusWithDetails(
            @Param("status") TutorProfile.VerificationStatus status);

    /** Gia sư cần admin xem: hồ sơ chờ duyệt hoặc còn chứng chỉ chưa xác minh */
    @Query("""
        SELECT DISTINCT t FROM TutorProfile t
        JOIN FETCH t.user
        LEFT JOIN FETCH t.certificates
        WHERE t.verificationStatus IN ('PENDING', 'UNVERIFIED', 'REJECTED')
        OR EXISTS (
            SELECT c FROM TutorCertificate c
            WHERE c.tutorProfile = t AND c.verified = false
        )
        ORDER BY t.createdAt ASC
    """)
    List<TutorProfile> findAwaitingAdminReview();
}
