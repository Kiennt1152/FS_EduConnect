package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.service.ChatbotService;

import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping("/ask")
    public ResponseEntity<ApiResponse<Map<String, Object>>> ask(
            @RequestBody Map<String, String> body) {
        String message = body.getOrDefault("message", "");
        ChatbotService.ChatbotResponse response = chatbotService.answer(message);
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "message", response.message(),
                "fromFaq", response.fromFaq()
        )));
    }
}
