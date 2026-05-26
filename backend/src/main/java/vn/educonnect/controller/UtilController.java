package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Utility endpoint - CHỈ DÙNG CHO DEVELOPMENT
 * Xóa file này trước khi deploy production
 */
@RestController
@RequestMapping("/api/util")
@RequiredArgsConstructor
public class UtilController {

    private final PasswordEncoder passwordEncoder;

    @GetMapping("/hash")
    public Map<String, String> hash(@RequestParam String password) {
        return Map.of(
            "password", password,
            "hash", passwordEncoder.encode(password)
        );
    }
}
