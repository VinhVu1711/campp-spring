package com.example.realtimechat.controller;

import com.example.realtimechat.dto.message.MessagePageResponse;
import com.example.realtimechat.service.MessageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    /**
     * GET /api/messages/channel/{channelId}?page=0&size=20
     */
    @GetMapping("/channel/{channelId}")
    public ResponseEntity<MessagePageResponse> getChannelHistory(
            @PathVariable String channelId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(messageService.getChannelHistory(channelId, page, size));
    }
}