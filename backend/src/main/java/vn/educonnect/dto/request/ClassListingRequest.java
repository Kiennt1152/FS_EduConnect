package vn.educonnect.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import vn.educonnect.entity.ClassListing;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ClassListingRequest {
    @NotBlank private String title;
    private String description;
    @NotBlank private String subject;
    private String gradeLevel;
    private ClassListing.TeachingMode teachingMode;
    private String address;
    private String district;
    private String city;
    private Integer sessionsPerWeek;
    private Integer sessionDurationMinutes;
    @NotNull private BigDecimal tuitionFee;
    private ClassListing.FeeType feeType;
    private LocalDate startDate;
}
