package vn.educonnect.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import vn.educonnect.entity.ClassListing;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ClassListingRequest {
    @NotBlank(message = "Tiêu đề không được để trống")
    private String title;

    private String description;

    @NotBlank(message = "Môn học không được để trống")
    private String subject;

    private String gradeLevel;
    private ClassListing.TeachingMode teachingMode;
    private String address;
    private String district;
    private String city;
    private Integer sessionsPerWeek;
    private Integer sessionDurationMinutes;

    @NotNull(message = "Học phí không được để trống")
    @Positive(message = "Học phí phải lớn hơn 0")
    private BigDecimal tuitionFee;

    private ClassListing.FeeType feeType;
    private LocalDate startDate;
}
