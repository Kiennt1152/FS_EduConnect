package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.entity.FaqItem;
import vn.educonnect.repository.FaqItemRepository;

import java.util.List;

/**
 * WBS 6.1 - FAQ Chatbot
 * Tìm kiếm câu trả lời từ FAQ database dựa trên keyword matching.
 * Có thể mở rộng tích hợp Gemini API / OpenAI API sau.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ChatbotService {

    private final FaqItemRepository faqItemRepository;

    @Transactional(readOnly = true)
    public ChatbotResponse answer(String userMessage) {
        if (userMessage == null || userMessage.trim().isEmpty()) {
            return ChatbotResponse.of("Xin chào! Tôi có thể giúp gì cho bạn?", false);
        }

        String query = userMessage.trim().toLowerCase();

        // Greeting detection
        if (query.matches(".*(xin chào|hello|hi|chào|hey).*")) {
            return ChatbotResponse.of(
                "Xin chào! Tôi là trợ lý EduConnect. Tôi có thể giúp bạn về:\n" +
                "• Đăng ký / đăng nhập tài khoản\n" +
                "• Tìm gia sư và lớp học\n" +
                "• Thanh toán và Escrow\n" +
                "• Xác minh gia sư\n\n" +
                "Bạn cần hỗ trợ về vấn đề gì?", false);
        }

        // Search FAQ by keyword
        List<FaqItem> results = faqItemRepository.searchByKeyword(query);

        if (!results.isEmpty()) {
            FaqItem best = results.get(0);
            String response = best.getAnswer();

            // If multiple results, suggest related questions
            if (results.size() > 1) {
                StringBuilder sb = new StringBuilder(response);
                sb.append("\n\n📌 Câu hỏi liên quan:\n");
                results.stream().skip(1).limit(2).forEach(f ->
                    sb.append("• ").append(f.getQuestion()).append("\n")
                );
                response = sb.toString();
            }
            return ChatbotResponse.of(response, true);
        }

        // Fallback
        return ChatbotResponse.of(
            "Xin lỗi, tôi chưa có câu trả lời cho câu hỏi này. " +
            "Vui lòng liên hệ hỗ trợ qua email: support@educonnect.vn " +
            "hoặc hotline: 1900-xxxx để được tư vấn trực tiếp.", false);
    }

    public record ChatbotResponse(String message, boolean fromFaq) {
        public static ChatbotResponse of(String message, boolean fromFaq) {
            return new ChatbotResponse(message, fromFaq);
        }
    }
}
