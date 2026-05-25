package vn.educonnect.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.educonnect.entity.ClassListing;

import java.math.BigDecimal;

public interface ClassListingRepository extends JpaRepository<ClassListing, Long> {

    @Query("""
        SELECT c FROM ClassListing c
        WHERE c.status = 'OPEN'
        AND (:subject IS NULL OR LOWER(c.subject) LIKE LOWER(CONCAT('%', :subject, '%')))
        AND (:city IS NULL OR LOWER(c.city) LIKE LOWER(CONCAT('%', :city, '%')))
        AND (:district IS NULL OR LOWER(c.district) LIKE LOWER(CONCAT('%', :district, '%')))
        AND (:gradeLevel IS NULL OR c.gradeLevel = :gradeLevel)
        AND (:minFee IS NULL OR c.tuitionFee >= :minFee)
        AND (:maxFee IS NULL OR c.tuitionFee <= :maxFee)
        AND (:mode IS NULL OR c.teachingMode = :mode)
        ORDER BY c.createdAt DESC
    """)
    Page<ClassListing> searchClasses(
        @Param("subject") String subject,
        @Param("city") String city,
        @Param("district") String district,
        @Param("gradeLevel") String gradeLevel,
        @Param("minFee") BigDecimal minFee,
        @Param("maxFee") BigDecimal maxFee,
        @Param("mode") ClassListing.TeachingMode mode,
        Pageable pageable
    );

    Page<ClassListing> findByPostedByIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    long countByStatus(ClassListing.ClassStatus status);
}
