package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.entity.*;
import vn.educonnect.exception.*;
import vn.educonnect.repository.*;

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
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lớp học"));
        if (reviewRepository.existsByClassListingIdAndReviewerId(classId, reviewer.getId())) {
            throw new BadRequestException("Bạn đã đánh giá lớp học này rồi");
        }
        if (rating < 1 || rating > 5) {
            throw new BadRequestException("Điểm đánh giá phải từ 1 đến 5");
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

        // Cập nhật rating trung bình cho gia sư
        tutorProfileRepository.findByUserId(revieweeId).ifPresent(profile -> {
            Double avg = reviewRepository.calculateAverageRating(revieweeId);
            long count = reviewRepository.countByRevieweeId(revieweeId);
            profile.setRatingAvg(avg != null
                    ? BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO);
            profile.setTotalReviews((int) count);
            tutorProfileRepository.save(profile);
        });
        return saved;
    }

    public Page<Review> getReviewsForUser(Long userId, Pageable pageable) {
        return reviewRepository.findByRevieweeIdOrderByCreatedAtDesc(userId, pageable);
    }
}
