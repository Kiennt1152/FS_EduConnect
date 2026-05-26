package vn.educonnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tutor_subjects")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TutorSubject {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tutor_id", nullable = false)
    @JsonIgnore
    private TutorProfile tutorProfile;

    @Column(name = "subject_name", nullable = false)
    private String subjectName;

    @Column(name = "grade_level")
    private String gradeLevel;
}
