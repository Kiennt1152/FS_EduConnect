package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.entity.ClassListing;
import vn.educonnect.entity.Review;
import vn.educonnect.entity.TutorProfile;
import vn.educonnect.entity.User;
import vn.educonnect.exception.BadRequestException;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.ClassListingRepository;
import vn.educonnect.repository.ReviewRepository;
import vn.educonnect.repository.TutorProfileRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ClassListingRepository classListingRepository;
    private final TutorProfileRepository tutorProfileRepository;

    @Transactional
    public Review createReview(Long classId, Long revieweeId, Integer rating, String comment, User reviewer) {
        ClassListing classListing = classListingRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found"));

        if (reviewRepository.existsByClassListingIdAndReviewerId(classId, reviewer.getId())) {
            throw new BadRequestException("You have already reviewed this class");
        }
        if (rating < 1 || rating > 5) {
            throw new BadRequestException("Rating must be between 1 and 5");
        }

        User reviewee = new User();
        reviewee.setId(revieweeId);

        Review review = Review.builder()
                .classListing(classListing)
                .reviewer(reviewer)
                .reviewee(reviewee)
                .rating(rating)
                .comment(comment)
                .build();
        Review saved = reviewRepository.save(review);

        // Update tutor rating
        tutorProfileRepository.findByUserId(revieweeId).ifPresent(profile -> {
            Double avg = reviewRepository.calculateAverageRating(revieweeId);
            long count = reviewRepository.countByRevieweeId(revieweeId);
            profile.setRatingAvg(avg != null ? BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO);
            profile.setTotalReviews((int) count);
            tutorProfileRepository.save(profile);
        });
        return saved;
    }

    public Page<Review> getReviewsForUser(Long userId, Pageable pageable) {
        return reviewRepository.findByRevieweeIdOrderByCreatedAtDesc(userId, pageable);
    }
}
