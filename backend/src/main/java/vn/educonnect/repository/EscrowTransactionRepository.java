package vn.educonnect.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.educonnect.entity.EscrowTransaction;

import java.math.BigDecimal;
import java.util.Optional;

public interface EscrowTransactionRepository extends JpaRepository<EscrowTransaction, Long> {
    Optional<EscrowTransaction> findByClassListingId(Long classId);
    Page<EscrowTransaction> findByPayerIdOrPayeeId(Long payerId, Long payeeId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM EscrowTransaction e WHERE e.status = :status")
    BigDecimal sumAmountByStatus(@Param("status") String status);
}
