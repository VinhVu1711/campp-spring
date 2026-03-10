package com.example.realtimechat.websocket;

import com.example.realtimechat.dto.presence.PresenceResponse;
import com.example.realtimechat.repository.UserRepository;
import com.example.realtimechat.service.PresenceService;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;

/**
 * Lắng nghe sự kiện kết nối / ngắt kết nối WebSocket để cập nhật presence.
 * Broadcast PresenceResponse tới /topic/presence mỗi khi trạng thái thay đổi.
 */
@Component
public class PresenceEventListener {

    private final PresenceService presenceService;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public PresenceEventListener(PresenceService presenceService,
            UserRepository userRepository,
            SimpMessagingTemplate messagingTemplate) {
        this.presenceService = presenceService;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @EventListener
    public void handleSessionConnected(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal principal = accessor.getUser();
        if (principal == null)
            return;

        String email = principal.getName();
        userRepository.findByEmail(email).ifPresent(user -> {
            presenceService.setOnline(user.getId());
            PresenceResponse resp = presenceService.getPresence(user.getId());
            messagingTemplate.convertAndSend("/topic/presence", resp);
        });
    }

    @EventListener
    public void handleSessionDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal principal = accessor.getUser();
        if (principal == null)
            return;

        String email = principal.getName();
        userRepository.findByEmail(email).ifPresent(user -> {
            presenceService.setOffline(user.getId());
            PresenceResponse resp = presenceService.getPresence(user.getId());
            messagingTemplate.convertAndSend("/topic/presence", resp);
        });
    }
}
