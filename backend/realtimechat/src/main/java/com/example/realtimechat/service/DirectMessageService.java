package com.example.realtimechat.service;

import com.example.realtimechat.dto.dm.DmPageResponse;
import com.example.realtimechat.dto.dm.DmResponse;
import com.example.realtimechat.exception.ApiException;
import com.example.realtimechat.model.DirectMessage;
import com.example.realtimechat.model.User;
import com.example.realtimechat.repository.DirectMessageRepository;
import com.example.realtimechat.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DirectMessageService {

    private final DirectMessageRepository dmRepository;
    private final UserRepository userRepository;
    private final FriendService friendService;

    public DirectMessageService(DirectMessageRepository dmRepository,
            UserRepository userRepository,
            FriendService friendService) {
        this.dmRepository = dmRepository;
        this.userRepository = userRepository;
        this.friendService = friendService;
    }

    /**
     * Gửi DM. Yêu cầu 2 người phải là bạn bè (ACCEPTED).
     */
    public DmResponse sendDm(String senderId, String receiverId, String content) {
        // Kiểm tra receiver tồn tại
        userRepository.findById(receiverId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Receiver not found"));

        // Kiểm tra bạn bè
        if (!friendService.areFriends(senderId, receiverId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You must be friends to send a direct message");
        }

        DirectMessage dm = new DirectMessage(senderId, receiverId, content);
        dm = dmRepository.save(dm);
        return toResponse(dm, senderId);
    }

    /**
     * Lấy lịch sử DM giữa 2 user, sắp xếp từ mới nhất → cũ nhất.
     */
    public DmPageResponse getHistory(String currentUserId, String otherId, int page, int size) {
        if (page < 0)
            page = 0;
        if (size <= 0 || size > 100)
            size = 30;

        // Kiểm tra bạn bè
        if (!friendService.areFriends(currentUserId, otherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You must be friends to view DM history");
        }

        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<DirectMessage> pageResult = dmRepository.findConversation(currentUserId, otherId, pageable);

        // Batch fetch usernames
        List<String> senderIds = pageResult.getContent().stream()
                .map(DirectMessage::getSenderId).distinct().collect(Collectors.toList());
        Map<String, String> usernameMap = userRepository.findByIdIn(senderIds).stream()
                .collect(Collectors.toMap(User::getId, User::getUsername));

        List<DmResponse> items = pageResult.getContent().stream()
                .map(dm -> {
                    String uname = usernameMap.getOrDefault(dm.getSenderId(), "Unknown");
                    return toResponseWithUsername(dm, uname);
                })
                .collect(Collectors.toList());

        DmPageResponse resp = new DmPageResponse();
        resp.setItems(items);
        resp.setPage(pageResult.getNumber());
        resp.setSize(pageResult.getSize());
        resp.setTotalItems(pageResult.getTotalElements());
        resp.setTotalPages(pageResult.getTotalPages());
        return resp;
    }

    // ---- helpers ----

    private DmResponse toResponse(DirectMessage dm, String senderId) {
        String uname = userRepository.findById(senderId).map(User::getUsername).orElse("Unknown");
        return toResponseWithUsername(dm, uname);
    }

    private DmResponse toResponseWithUsername(DirectMessage dm, String senderUsername) {
        DmResponse r = new DmResponse();
        r.setId(dm.getId());
        r.setSenderId(dm.getSenderId());
        r.setSenderUsername(senderUsername);
        r.setReceiverId(dm.getReceiverId());
        r.setContent(dm.isDeleted() ? "[deleted]" : dm.getContent());
        r.setDeleted(dm.isDeleted());
        r.setCreatedAt(dm.getCreatedAt());
        r.setEditedAt(dm.getEditedAt());
        return r;
    }
}
