package vn.educonnect.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.educonnect.entity.ProviderProfile;

import java.util.List;
import java.util.Optional;

public interface ProviderProfileRepository extends JpaRepository<ProviderProfile, Long> {
    Optional<ProviderProfile> findByUserId(Long userId);
    long countByVerificationStatus(ProviderProfile.VerificationStatus status);

    @Query("""
        SELECT p FROM ProviderProfile p
        JOIN FETCH p.user
        WHERE p.verificationStatus = :status
        ORDER BY p.createdAt ASC
    """)
    List<ProviderProfile> findByVerificationStatusWithUser(
            @Param("status") ProviderProfile.VerificationStatus status);
}
