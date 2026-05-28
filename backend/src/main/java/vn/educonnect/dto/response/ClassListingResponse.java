package vn.educonnect.dto.response;

import lombok.Builder;
import lombok.Data;
import vn.educonnect.entity.ClassListing;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @Builder
public class ClassListingResponse {
    private Long id;
    private String title;
    private String description;
    private String subject;
    private String gradeLevel;
    private String teachingMode;
    private String address;
    private String district;
    private String city;
    private Integer sessionsPerWeek;
    private Integer sessionDurationMinutes;
    private BigDecimal tuitionFee;
    private String feeType;
    private LocalDate startDate;
    private String status;
    private LocalDateTime createdAt;
    // postedBy info
    private Long postedById;
    private String postedByName;

    public static ClassListingResponse from(ClassListing c) {
        return ClassListingResponse.builder()
                .id(c.getId())
                .title(c.getTitle())
                .description(c.getDescription())
                .subject(c.getSubject())
                .gradeLevel(c.getGradeLevel())
                .teachingMode(c.getTeachingMode() != null ? c.getTeachingMode().name() : null)
                .address(c.getAddress())
                .district(c.getDistrict())
                .city(c.getCity())
                .sessionsPerWeek(c.getSessionsPerWeek())
                .sessionDurationMinutes(c.getSessionDurationMinutes())
                .tuitionFee(c.getTuitionFee())
                .feeType(c.getFeeType() != null ? c.getFeeType().name() : null)
                .startDate(c.getStartDate())
                .status(c.getStatus() != null ? c.getStatus().name() : null)
                .createdAt(c.getCreatedAt())
                .postedById(c.getPostedBy() != null ? c.getPostedBy().getId() : null)
                .postedByName(c.getPostedBy() != null ? c.getPostedBy().getFullName() : null)
                .build();
    }
}
