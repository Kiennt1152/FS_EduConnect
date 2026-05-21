package vn.educonnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "class_listings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ClassListing {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "posted_by", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passwordHash", "authorities"})
    private User postedBy;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String subject;

    @Column(name = "grade_level")
    private String gradeLevel;

    @Enumerated(EnumType.STRING)
    @Column(name = "teaching_mode")
    @Builder.Default
    private TeachingMode teachingMode = TeachingMode.BOTH;

    private String address;
    private String district;
    private String city;

    @Column(name = "sessions_per_week")
    @Builder.Default
    private Integer sessionsPerWeek = 2;

    @Column(name = "session_duration_minutes")
    @Builder.Default
    private Integer sessionDurationMinutes = 90;

    @Column(name = "tuition_fee", precision = 10, scale = 2)
    private BigDecimal tuitionFee;

    @Enumerated(EnumType.STRING)
    @Column(name = "fee_type")
    @Builder.Default
    private FeeType feeType = FeeType.PER_MONTH;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ClassStatus status = ClassStatus.OPEN;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }

    public enum TeachingMode { ONLINE, OFFLINE, BOTH }
    public enum FeeType { PER_SESSION, PER_MONTH }
    public enum ClassStatus { OPEN, ASSIGNED, CLOSED, CANCELLED }
}
