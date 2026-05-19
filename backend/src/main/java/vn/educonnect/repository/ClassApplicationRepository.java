package vn.educonnect.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.educonnect.entity.ClassApplication;

import java.util.Optional;

public interface ClassApplicationRepository extends JpaRepository<ClassApplication, Long> {
    Page<ClassApplication> findByClassListingId(Long classId, Pageable pageable);
    Page<ClassApplication> findByTutorId(Long tutorId, Pageable pageable);
    boolean existsByClassListingIdAndTutorId(Long classId, Long tutorId);
    Optional<ClassApplication> findByClassListingIdAndTutorId(Long classId, Long tutorId);
}
