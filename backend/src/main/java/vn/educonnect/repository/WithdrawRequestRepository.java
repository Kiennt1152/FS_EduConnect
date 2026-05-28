package vn.educonnect.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.educonnect.entity.WithdrawRequest;

public interface WithdrawRequestRepository extends JpaRepository<WithdrawRequest, Long> {
    Page<WithdrawRequest> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    Page<WithdrawRequest> findByStatusOrderByCreatedAtDesc(WithdrawRequest.WithdrawStatus status, Pageable pageable);
}
