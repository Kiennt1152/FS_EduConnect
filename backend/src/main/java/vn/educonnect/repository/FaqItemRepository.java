package vn.educonnect.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.educonnect.entity.FaqItem;

import java.util.List;

public interface FaqItemRepository extends JpaRepository<FaqItem, Long> {
    List<FaqItem> findByIsActiveTrueOrderByCategory();

    @Query("SELECT f FROM FaqItem f WHERE f.isActive = true AND (LOWER(f.question) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(f.keywords) LIKE LOWER(CONCAT('%',:q,'%')))")
    List<FaqItem> searchByKeyword(@Param("q") String query);
}
