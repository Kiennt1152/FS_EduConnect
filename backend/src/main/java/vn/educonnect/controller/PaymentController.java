package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.PaymentOrder;
import vn.educonnect.entity.User;
import vn.educonnect.entity.Wallet;
import vn.educonnect.repository.PaymentOrderRepository;
import vn.educonnect.service.PaymentService;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;
    private final PaymentOrderRepository paymentOrderRepository;

    /** Tạo lệnh nạp tiền qua PayOS */
    @PostMapping("/top-up")
    public ResponseEntity<ApiResponse<PaymentOrder>> createTopUp(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User currentUser) {
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        String description = (String) body.getOrDefault("description", null);
        PaymentOrder order = paymentService.createTopUpOrder(currentUser, amount, description);
        return ResponseEntity.ok(ApiResponse.ok("Tạo lệnh thanh toán thành công", order));
    }

    /** Nạp tiền trực tiếp (sandbox/demo) */
    @PostMapping("/top-up/direct")
    public ResponseEntity<ApiResponse<Wallet>> topUpDirect(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User currentUser) {
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        Wallet wallet = paymentService.topUpWalletDirect(currentUser, amount);
        return ResponseEntity.ok(ApiResponse.ok("Nạp tiền thành công", wallet));
    }

    /** PayOS webhook callback */
    @PostMapping("/webhook/payos")
    public ResponseEntity<Map<String, String>> payosWebhook(
            @RequestBody Map<String, Object> payload) {
        String orderCode = payload.get("orderCode").toString();
        String status    = payload.get("status").toString();
        paymentService.handlePaymentCallback(orderCode, status);
        return ResponseEntity.ok(Map.of("code", "00", "desc", "success"));
    }

    /** Lịch sử thanh toán */
    @GetMapping("/history")
    public ResponseEntity<ApiResponse<Page<PaymentOrder>>> history(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                paymentOrderRepository.findByUserIdOrderByCreatedAtDesc(
                        currentUser.getId(), PageRequest.of(page, size))));
    }
}
