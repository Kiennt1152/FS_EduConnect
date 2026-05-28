package vn.educonnect.repository;

import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.educonnect.entity.ClassApplication;

import java.util.List;
import java.util.Optional;

public interface ClassApplicationRepository extends JpaRepository<ClassApplication, Long> {
    Page<ClassApplication> findByClassListingId(Long classId, Pageable pageable);
    Page<ClassApplication> findByTutorId(Long tutorId, Pageable pageable);
    boolean existsByClassListingIdAndTutorId(Long classId, Long tutorId);
    Optional<ClassApplication> findByClassListingIdAndTutorId(Long classId, Long tutorId);
    List<ClassApplication> findByClassListingIdAndStatusNot(Long classId, ClassApplication.ApplicationStatus status);
}
