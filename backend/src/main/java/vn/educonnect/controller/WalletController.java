package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.User;
import vn.educonnect.entity.Wallet;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.WalletRepository;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
public class WalletController {

    private final WalletRepository walletRepository;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Wallet>> getMyWallet(@AuthenticationPrincipal User currentUser) {
        Wallet wallet = walletRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found"));
        return ResponseEntity.ok(ApiResponse.ok(wallet));
    }
}
