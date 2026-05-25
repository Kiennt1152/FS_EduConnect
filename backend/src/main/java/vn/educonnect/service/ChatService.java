package vn.educonnect.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.educonnect.entity.Conversation;
import vn.educonnect.entity.Message;
import vn.educonnect.entity.User;
import vn.educonnect.exception.ForbiddenException;
import vn.educonnect.exception.ResourceNotFoundException;
import vn.educonnect.repository.ConversationRepository;
import vn.educonnect.repository.MessageRepository;
import vn.educonnect.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public Conversation getOrCreateConversation(Long userId1, Long userId2) {
        return conversationRepository.findBetween(userId1, userId2)
                .orElseGet(() -> {
                    User u1 = userRepository.findById(userId1)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                    User u2 = userRepository.findById(userId2)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                    Conversation conv = Conversation.builder()
                            .participantOne(u1)
                            .participantTwo(u2)
                            .build();
                    return conversationRepository.save(conv);
                });
    }

    @Transactional
    public Message sendMessage(Long conversationId, User sender, String content) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));

        // Verify sender is participant
        boolean isParticipant = conversation.getParticipantOne().getId().equals(sender.getId())
                || conversation.getParticipantTwo().getId().equals(sender.getId());
        if (!isParticipant) throw new ForbiddenException("Not a participant of this conversation");

        Message message = Message.builder()
                .conversation(conversation)
                .sender(sender)
                .content(content)
                .build();
        Message saved = messageRepository.save(message);

        // Update last message time
        conversation.setLastMessageAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        // Push via WebSocket to the other participant
        User recipient = conversation.getParticipantOne().getId().equals(sender.getId())
                ? conversation.getParticipantTwo()
                : conversation.getParticipantOne();

        messagingTemplate.convertAndSendToUser(
                recipient.getEmail(),
                "/queue/messages",
                saved
        );
        return saved;
    }

    public Page<Message> getMessages(Long conversationId, User currentUser, Pageable pageable) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        boolean isParticipant = conversation.getParticipantOne().getId().equals(currentUser.getId())
                || conversation.getParticipantTwo().getId().equals(currentUser.getId());
        if (!isParticipant) throw new ForbiddenException("Not a participant");

        messageRepository.markAsRead(conversationId, currentUser.getId());
        return messageRepository.findByConversationIdOrderBySentAtAsc(conversationId, pageable);
    }

    public List<Conversation> getMyConversations(Long userId) {
        return conversationRepository.findByUserId(userId);
    }
}
