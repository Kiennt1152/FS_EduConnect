package vn.educonnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "tutor_certificates")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TutorCertificate {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tutor_id", nullable = false)
    @JsonIgnore
    private TutorProfile tutorProfile;

    @Column(name = "certificate_name", nullable = false)
    private String certificateName;

    private String issuer;

    @Column(name = "issued_date")
    private LocalDate issuedDate;

    @Column(name = "file_url")
    private String fileUrl;

    @Builder.Default
    private Boolean verified = false;
}
