package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.entity.*;
import vn.educonnect.exception.BadRequestException;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentOrderRepository paymentOrderRepository;
    private final WalletRepository walletRepository;
    private final WithdrawRequestRepository withdrawRequestRepository;
    private final NotificationService notificationService;

    @Value("${app.payos.client-id:demo-client-id}")
    private String payosClientId;

    @Value("${app.payos.api-key:demo-api-key}")
    private String payosApiKey;

    // =============================================
    // NẠP TIỀN qua VietQR / PayOS
    // =============================================
    @Transactional
    public PaymentOrder createTopUpOrder(User user, BigDecimal amount, String description) {
        if (amount.compareTo(BigDecimal.valueOf(10000)) < 0) {
            throw new BadRequestException("Số tiền nạp tối thiểu là 10,000 VNĐ");
        }
        String orderCode = "EDU" + System.currentTimeMillis();
        String qrCode = generateVietQRCode(orderCode, amount);
        String checkoutUrl = generateSandboxCheckoutUrl(orderCode, amount);

        PaymentOrder order = PaymentOrder.builder()
                .user(user)
                .orderCode(orderCode)
                .amount(amount)
                .description(description != null ? description : "Nạp tiền vào ví EduConnect")
                .paymentMethod(PaymentOrder.PaymentMethod.PAYOS)
                .payosCheckoutUrl(checkoutUrl)
                .payosQrCode(qrCode)
                .build();
        return paymentOrderRepository.save(order);
    }

    /** Webhook callback từ PayOS */
    @Transactional
    public void handlePaymentCallback(String orderCode, String status) {
        PaymentOrder order = paymentOrderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderCode));
        if (order.getStatus() != PaymentOrder.PaymentStatus.PENDING) return;

        if ("PAID".equals(status)) {
            order.setStatus(PaymentOrder.PaymentStatus.PAID);
            order.setPaidAt(LocalDateTime.now());
            paymentOrderRepository.save(order);

            Wallet wallet = walletRepository.findByUserId(order.getUser().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Wallet not found"));
            wallet.setBalance(wallet.getBalance().add(order.getAmount()));
            walletRepository.save(wallet);

            notificationService.send(order.getUser(), "PAYMENT_SUCCESS",
                    "Nạp tiền thành công",
                    String.format("Đã nạp %,.0f VNĐ vào ví của bạn", order.getAmount()),
                    order.getId(), "PAYMENT");
        } else if ("CANCELLED".equals(status)) {
            order.setStatus(PaymentOrder.PaymentStatus.CANCELLED);
            paymentOrderRepository.save(order);
        }
    }

    public Page<PaymentOrder> getHistory(Long userId, Pageable pageable) {
        return paymentOrderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }

    // =============================================
    // RÚT TIỀN
    // =============================================
    @Transactional
    public WithdrawRequest createWithdrawRequest(User user, BigDecimal amount,
                                                  String bankName, String bankAccount,
                                                  String accountHolder) {
        if (amount.compareTo(BigDecimal.valueOf(50000)) < 0) {
            throw new BadRequestException("Số tiền rút tối thiểu là 50,000 VNĐ");
        }
        Wallet wallet = walletRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ví"));
        if (wallet.getBalance().compareTo(amount) < 0) {
            throw new BadRequestException("Số dư không đủ. Số dư hiện tại: "
                    + String.format("%,.0f", wallet.getBalance()) + " VNĐ");
        }
        if (bankName == null || bankName.isBlank()) throw new BadRequestException("Vui lòng nhập tên ngân hàng");
        if (bankAccount == null || bankAccount.isBlank()) throw new BadRequestException("Vui lòng nhập số tài khoản");
        if (accountHolder == null || accountHolder.isBlank()) throw new BadRequestException("Vui lòng nhập tên chủ tài khoản");

        // Tạm giữ tiền (trừ khỏi ví ngay)
        wallet.setBalance(wallet.getBalance().subtract(amount));
        walletRepository.save(wallet);

        WithdrawRequest req = WithdrawRequest.builder()
                .user(user)
                .amount(amount)
                .bankName(bankName)
                .bankAccount(bankAccount)
                .accountHolder(accountHolder)
                .status(WithdrawRequest.WithdrawStatus.PENDING)
                .build();
        WithdrawRequest saved = withdrawRequestRepository.save(req);

        notificationService.send(user, "WITHDRAW_PENDING",
                "Yêu cầu rút tiền đã được gửi",
                String.format("Yêu cầu rút %,.0f VNĐ đang chờ xử lý (1-3 ngày làm việc)", amount),
                saved.getId(), "WITHDRAW");
        return saved;
    }

    public Page<WithdrawRequest> getWithdrawHistory(Long userId, Pageable pageable) {
        return withdrawRequestRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }

    /** Admin duyệt rút tiền */
    @Transactional
    public WithdrawRequest approveWithdraw(Long requestId, String adminNote) {
        WithdrawRequest req = withdrawRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu"));
        if (req.getStatus() != WithdrawRequest.WithdrawStatus.PENDING) {
            throw new BadRequestException("Yêu cầu đã được xử lý");
        }
        req.setStatus(WithdrawRequest.WithdrawStatus.COMPLETED);
        req.setAdminNote(adminNote);
        req.setProcessedAt(LocalDateTime.now());

        notificationService.send(req.getUser(), "WITHDRAW_COMPLETED",
                "Rút tiền thành công",
                String.format("%,.0f VNĐ đã được chuyển vào tài khoản %s - %s",
                        req.getAmount(), req.getBankName(), req.getBankAccount()),
                req.getId(), "WITHDRAW");
        return withdrawRequestRepository.save(req);
    }

    /** Admin từ chối rút tiền — hoàn tiền lại ví */
    @Transactional
    public WithdrawRequest rejectWithdraw(Long requestId, String adminNote) {
        WithdrawRequest req = withdrawRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu"));
        if (req.getStatus() != WithdrawRequest.WithdrawStatus.PENDING) {
            throw new BadRequestException("Yêu cầu đã được xử lý");
        }
        // Hoàn tiền lại ví
        Wallet wallet = walletRepository.findByUserId(req.getUser().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ví"));
        wallet.setBalance(wallet.getBalance().add(req.getAmount()));
        walletRepository.save(wallet);

        req.setStatus(WithdrawRequest.WithdrawStatus.REJECTED);
        req.setAdminNote(adminNote);
        req.setProcessedAt(LocalDateTime.now());

        notificationService.send(req.getUser(), "WITHDRAW_REJECTED",
                "Yêu cầu rút tiền bị từ chối",
                String.format("Yêu cầu rút %,.0f VNĐ bị từ chối. Lý do: %s. Tiền đã được hoàn lại ví.",
                        req.getAmount(), adminNote),
                req.getId(), "WITHDRAW");
        return withdrawRequestRepository.save(req);
    }

    // ---- Helpers ----
    private String generateSandboxCheckoutUrl(String orderCode, BigDecimal amount) {
        return "https://pay.payos.vn/web/" + orderCode;
    }

    private String generateVietQRCode(String orderCode, BigDecimal amount) {
        return String.format(
            "https://img.vietqr.io/image/MB-0123456789-compact2.png?amount=%s&addInfo=EDUCONNECT%%20%s&accountName=EDUCONNECT%%20PLATFORM",
            amount.toPlainString(), orderCode);
    }
}
