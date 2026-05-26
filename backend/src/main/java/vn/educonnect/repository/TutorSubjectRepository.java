package vn.educonnect.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.educonnect.entity.TutorSubject;

import java.util.List;

public interface TutorSubjectRepository extends JpaRepository<TutorSubject, Long> {
    List<TutorSubject> findByTutorProfileId(Long tutorProfileId);
    List<TutorSubject> findBySubjectNameContainingIgnoreCase(String subjectName);
}
