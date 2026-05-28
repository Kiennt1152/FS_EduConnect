package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.*;
import vn.educonnect.service.PaymentService;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    // =============================================
    // NẠP TIỀN
    // =============================================

    /** Tạo lệnh nạp tiền qua VietQR */
    @PostMapping("/top-up")
    public ResponseEntity<ApiResponse<PaymentOrder>> createTopUp(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User currentUser) {
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        String description = (String) body.getOrDefault("description", null);
        PaymentOrder order = paymentService.createTopUpOrder(currentUser, amount, description);
        return ResponseEntity.ok(ApiResponse.ok("Tạo lệnh thanh toán thành công", order));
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

    /** Lịch sử nạp tiền */
    @GetMapping("/history")
    public ResponseEntity<ApiResponse<Page<PaymentOrder>>> history(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                paymentService.getHistory(currentUser.getId(), PageRequest.of(page, size))));
    }

    // =============================================
    // RÚT TIỀN
    // =============================================

    /** Tạo yêu cầu rút tiền */
    @PostMapping("/withdraw")
    public ResponseEntity<ApiResponse<WithdrawRequest>> withdraw(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User currentUser) {
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        String bankName      = (String) body.get("bankName");
        String bankAccount   = (String) body.get("bankAccount");
        String accountHolder = (String) body.get("accountHolder");
        WithdrawRequest req = paymentService.createWithdrawRequest(
                currentUser, amount, bankName, bankAccount, accountHolder);
        return ResponseEntity.ok(ApiResponse.ok("Yêu cầu rút tiền đã được gửi", req));
    }

    /** Lịch sử rút tiền */
    @GetMapping("/withdraw/history")
    public ResponseEntity<ApiResponse<Page<WithdrawRequest>>> withdrawHistory(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                paymentService.getWithdrawHistory(currentUser.getId(), PageRequest.of(page, size))));
    }

    // =============================================
    // ADMIN
    // =============================================

    @PatchMapping("/withdraw/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<WithdrawRequest>> approveWithdraw(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        String note = body != null ? body.getOrDefault("note", "Đã xử lý") : "Đã xử lý";
        return ResponseEntity.ok(ApiResponse.ok("Đã duyệt",
                paymentService.approveWithdraw(id, note)));
    }

    @PatchMapping("/withdraw/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<WithdrawRequest>> rejectWithdraw(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String note = body.getOrDefault("note", "Không đủ điều kiện");
        return ResponseEntity.ok(ApiResponse.ok("Đã từ chối",
                paymentService.rejectWithdraw(id, note)));
    }
}
