package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.EscrowTransaction;
import vn.educonnect.entity.User;
import vn.educonnect.service.EscrowService;

@RestController
@RequestMapping("/api/escrow")
@RequiredArgsConstructor
public class EscrowController {

    private final EscrowService escrowService;

    @PatchMapping("/{transactionId}/release")
    public ResponseEntity<ApiResponse<EscrowTransaction>> release(
            @PathVariable Long transactionId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Giải ngân thành công",
                escrowService.releaseEscrow(transactionId, currentUser)));
    }

    @PatchMapping("/{transactionId}/refund")
    public ResponseEntity<ApiResponse<EscrowTransaction>> refund(
            @PathVariable Long transactionId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Hoàn tiền thành công",
                escrowService.refundEscrow(transactionId, currentUser)));
    }
}
