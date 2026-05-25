package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.entity.PaymentOrder;
import vn.educonnect.entity.User;
import vn.educonnect.entity.Wallet;
import vn.educonnect.exception.BadRequestException;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.PaymentOrderRepository;
import vn.educonnect.repository.WalletRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentOrderRepository paymentOrderRepository;
    private final WalletRepository walletRepository;
    private final NotificationService notificationService;

    @Value("${app.payos.client-id:demo-client-id}")
    private String payosClientId;

    @Value("${app.payos.api-key:demo-api-key}")
    private String payosApiKey;

    /**
     * Tạo lệnh nạp tiền vào ví qua PayOS (sandbox)
     */
    @Transactional
    public PaymentOrder createTopUpOrder(User user, BigDecimal amount, String description) {
        if (amount.compareTo(BigDecimal.valueOf(10000)) < 0) {
            throw new BadRequestException("Số tiền nạp tối thiểu là 10,000 VNĐ");
        }

        String orderCode = "EDU" + System.currentTimeMillis();

        // Trong môi trường thực, gọi PayOS API để tạo payment link
        // Hiện tại dùng sandbox simulation
        String checkoutUrl = generateSandboxCheckoutUrl(orderCode, amount);
        String qrCode = generateVietQRCode(orderCode, amount);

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

    /**
     * Xử lý webhook callback từ PayOS khi thanh toán thành công
     */
    @Transactional
    public void handlePaymentCallback(String orderCode, String status) {
        PaymentOrder order = paymentOrderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderCode));

        if (order.getStatus() != PaymentOrder.PaymentStatus.PENDING) {
            log.warn("Order {} already processed with status {}", orderCode, order.getStatus());
            return;
        }

        if ("PAID".equals(status)) {
            order.setStatus(PaymentOrder.PaymentStatus.PAID);
            order.setPaidAt(LocalDateTime.now());
            paymentOrderRepository.save(order);

            // Cộng tiền vào ví
            Wallet wallet = walletRepository.findByUserId(order.getUser().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Wallet not found"));
            wallet.setBalance(wallet.getBalance().add(order.getAmount()));
            walletRepository.save(wallet);

            notificationService.send(
                    order.getUser(),
                    "PAYMENT_SUCCESS",
                    "Nạp tiền thành công",
                    String.format("Đã nạp %s VNĐ vào ví của bạn",
                            order.getAmount().toPlainString()),
                    order.getId(), "PAYMENT"
            );
            log.info("Payment success for order {}, amount {}", orderCode, order.getAmount());

        } else if ("CANCELLED".equals(status)) {
            order.setStatus(PaymentOrder.PaymentStatus.CANCELLED);
            paymentOrderRepository.save(order);
        }
    }

    /**
     * Nạp tiền trực tiếp (dùng cho demo/sandbox)
     */
    @Transactional
    public Wallet topUpWalletDirect(User user, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Số tiền không hợp lệ");
        }
        Wallet wallet = walletRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found"));
        wallet.setBalance(wallet.getBalance().add(amount));
        return walletRepository.save(wallet);
    }

    // ---- Sandbox helpers ----
    private String generateSandboxCheckoutUrl(String orderCode, BigDecimal amount) {
        return String.format("https://pay.payos.vn/web/%s", orderCode);
    }

    private String generateVietQRCode(String orderCode, BigDecimal amount) {
        // VietQR format: bank|account|amount|description
        return String.format("https://img.vietqr.io/image/MB-0123456789-compact2.png?amount=%s&addInfo=%s",
                amount.toPlainString(), orderCode);
    }
}
