package vn.educonnect.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.educonnect.dto.response.ApiResponse;
import vn.educonnect.entity.Conversation;
import vn.educonnect.entity.Message;
import vn.educonnect.entity.User;
import vn.educonnect.service.ChatService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @PostMapping("/conversations")
    public ResponseEntity<ApiResponse<Conversation>> getOrCreate(
            @RequestParam Long withUserId,
            @AuthenticationPrincipal User currentUser) {
        Conversation conv = chatService.getOrCreateConversation(currentUser.getId(), withUserId);
        return ResponseEntity.ok(ApiResponse.ok(conv));
    }

    @GetMapping("/conversations")
    public ResponseEntity<ApiResponse<List<Conversation>>> myConversations(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(
                chatService.getMyConversations(currentUser.getId())));
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<Page<Message>>> getMessages(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                chatService.getMessages(id, currentUser, PageRequest.of(page, size))));
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<Message>> sendMessage(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User currentUser) {
        Message msg = chatService.sendMessage(id, currentUser, body.get("content"));
        return ResponseEntity.ok(ApiResponse.ok("Đã gửi", msg));
    }
}
