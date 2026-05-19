package vn.educonnect.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.educonnect.entity.EscrowTransaction;

import java.util.Optional;

public interface EscrowTransactionRepository extends JpaRepository<EscrowTransaction, Long> {
    Optional<EscrowTransaction> findByClassListingId(Long classId);
    Page<EscrowTransaction> findByPayerIdOrPayeeId(Long payerId, Long payeeId, Pageable pageable);
}
