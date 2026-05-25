package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.*;
import vn.educonnect.service.EscrowService;

@RestController
@RequestMapping("/api/escrow")
@RequiredArgsConstructor
public class EscrowController {

    private final EscrowService escrowService;

    @PatchMapping("/{id}/release")
    public ResponseEntity<ApiResponse<EscrowTransaction>> release(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Giải ngân thành công",
                escrowService.releaseEscrow(id, currentUser)));
    }

    @PatchMapping("/{id}/refund")
    public ResponseEntity<ApiResponse<EscrowTransaction>> refund(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Hoàn tiền thành công",
                escrowService.refundEscrow(id, currentUser)));
    }
}
