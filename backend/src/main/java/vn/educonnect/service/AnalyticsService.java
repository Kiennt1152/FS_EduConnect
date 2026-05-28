package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import vn.educonnect.entity.User;
import vn.educonnect.repository.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * WBS 8.2 - Analytics Dashboard
 */
@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final UserRepository userRepository;
    private final ClassListingRepository classListingRepository;
    private final EscrowTransactionRepository escrowTransactionRepository;
    private final ReviewRepository reviewRepository;
    private final TutorProfileRepository tutorProfileRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final TutorCertificateRepository certificateRepository;

    public Map<String, Object> getPlatformStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalUsers      = userRepository.count();
        long totalTutors     = userRepository.countByRole(User.Role.TUTOR);
        long totalClients    = userRepository.countByRole(User.Role.CLIENT);
        long totalProviders  = userRepository.countByRole(User.Role.PROVIDER);
        long totalClasses    = classListingRepository.count();
        long openClasses     = classListingRepository.countByStatus(
                vn.educonnect.entity.ClassListing.ClassStatus.OPEN);
        long totalReviews    = reviewRepository.count();
        long verifiedTutors  = tutorProfileRepository.countByVerificationStatus(
                vn.educonnect.entity.TutorProfile.VerificationStatus.VERIFIED);
        long pendingTutors   = tutorProfileRepository.countByVerificationStatus(
                vn.educonnect.entity.TutorProfile.VerificationStatus.PENDING);
        long pendingProviders = providerProfileRepository.countByVerificationStatus(
                vn.educonnect.entity.ProviderProfile.VerificationStatus.PENDING);
        long pendingUsers    = userRepository.countByStatus(User.UserStatus.PENDING_VERIFY);
        long pendingCertificates = certificateRepository.countByVerifiedFalse();

        stats.put("totalUsers",     totalUsers);
        stats.put("totalTutors",    totalTutors);
        stats.put("totalClients",   totalClients);
        stats.put("totalProviders", totalProviders);
        stats.put("totalClasses",   totalClasses);
        stats.put("openClasses",    openClasses);
        stats.put("totalReviews",   totalReviews);
        stats.put("verifiedTutors", verifiedTutors);
        stats.put("pendingTutors",  pendingTutors);
        stats.put("pendingProviders", pendingProviders);
        stats.put("pendingUsers", pendingUsers);
        stats.put("pendingCertificates", pendingCertificates);

        // Escrow stats
        BigDecimal totalEscrowHeld = escrowTransactionRepository.sumAmountByStatus("HELD");
        BigDecimal totalReleased   = escrowTransactionRepository.sumAmountByStatus("RELEASED");
        stats.put("totalEscrowHeld",    totalEscrowHeld != null ? totalEscrowHeld : BigDecimal.ZERO);
        stats.put("totalEscrowReleased", totalReleased  != null ? totalReleased   : BigDecimal.ZERO);

        return stats;
    }
}
