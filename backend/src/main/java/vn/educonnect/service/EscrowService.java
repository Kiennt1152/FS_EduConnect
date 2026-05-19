package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.entity.*;
import vn.educonnect.exception.BadRequestException;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.EscrowTransactionRepository;
import vn.educonnect.repository.WalletRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class EscrowService {

    private final EscrowTransactionRepository escrowRepo;
    private final WalletRepository walletRepo;
    private final NotificationService notificationService;

    @Value("${app.platform-fee-percent}")
    private int platformFeePercent;

    @Transactional
    public EscrowTransaction createEscrow(ClassListing classListing, User payer, User payee, BigDecimal amount) {
        Wallet payerWallet = walletRepo.findByUserId(payer.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found"));

        if (payerWallet.getBalance().compareTo(amount) < 0) {
            throw new BadRequestException("Insufficient balance");
        }

        BigDecimal fee = amount.multiply(BigDecimal.valueOf(platformFeePercent))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        // Deduct from payer wallet
        payerWallet.setBalance(payerWallet.getBalance().subtract(amount));
        walletRepo.save(payerWallet);

        EscrowTransaction tx = EscrowTransaction.builder()
                .classListing(classListing)
                .payer(payer)
                .payee(payee)
                .amount(amount)
                .platformFee(fee)
                .status(EscrowTransaction.EscrowStatus.HELD)
                .heldAt(LocalDateTime.now())
                .build();
        EscrowTransaction saved = escrowRepo.save(tx);

        notificationService.send(payee, "ESCROW_HELD",
                "Tiền học phí đã được giữ",
                String.format("Học phí %.0f VNĐ đang được giữ trong hệ thống", amount),
                saved.getId(), "ESCROW");
        return saved;
    }

    @Transactional
    public EscrowTransaction releaseEscrow(Long transactionId, User requestedBy) {
        EscrowTransaction tx = escrowRepo.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        if (tx.getStatus() != EscrowTransaction.EscrowStatus.HELD) {
            throw new BadRequestException("Transaction is not in HELD status");
        }
        // Only payer or admin can release
        if (!tx.getPayer().getId().equals(requestedBy.getId())
                && requestedBy.getRole() != User.Role.ADMIN) {
            throw new BadRequestException("Not authorized to release escrow");
        }

        BigDecimal netAmount = tx.getAmount().subtract(tx.getPlatformFee());
        Wallet payeeWallet = walletRepo.findByUserId(tx.getPayee().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Payee wallet not found"));
        payeeWallet.setBalance(payeeWallet.getBalance().add(netAmount));
        walletRepo.save(payeeWallet);

        tx.setStatus(EscrowTransaction.EscrowStatus.RELEASED);
        tx.setReleasedAt(LocalDateTime.now());

        notificationService.send(tx.getPayee(), "ESCROW_RELEASED",
                "Học phí đã được giải ngân",
                String.format("%.0f VNĐ đã được chuyển vào ví của bạn", netAmount),
                tx.getId(), "ESCROW");
        return escrowRepo.save(tx);
    }

    @Transactional
    public EscrowTransaction refundEscrow(Long transactionId, User admin) {
        EscrowTransaction tx = escrowRepo.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        if (tx.getStatus() != EscrowTransaction.EscrowStatus.HELD
                && tx.getStatus() != EscrowTransaction.EscrowStatus.DISPUTED) {
            throw new BadRequestException("Cannot refund this transaction");
        }

        Wallet payerWallet = walletRepo.findByUserId(tx.getPayer().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Payer wallet not found"));
        payerWallet.setBalance(payerWallet.getBalance().add(tx.getAmount()));
        walletRepo.save(payerWallet);

        tx.setStatus(EscrowTransaction.EscrowStatus.REFUNDED);
        tx.setRefundedAt(LocalDateTime.now());

        notificationService.send(tx.getPayer(), "ESCROW_REFUNDED",
                "Hoàn tiền thành công",
                String.format("%.0f VNĐ đã được hoàn lại vào ví của bạn", tx.getAmount()),
                tx.getId(), "ESCROW");
        return escrowRepo.save(tx);
    }
}
