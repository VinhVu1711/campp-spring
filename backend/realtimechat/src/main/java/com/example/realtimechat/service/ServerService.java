package com.example.realtimechat.service;

import com.example.realtimechat.dto.server.*;
import com.example.realtimechat.exception.ApiException;
import com.example.realtimechat.model.Server;
import com.example.realtimechat.model.ServerMember;
import com.example.realtimechat.model.ServerMemberRole;
import com.example.realtimechat.repository.CategoryRepository;
import com.example.realtimechat.repository.ChannelRepository;
import com.example.realtimechat.repository.ServerMemberRepository;
import com.example.realtimechat.repository.ServerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
//Xử lý logic server
@Service
public class ServerService {

    private final ServerRepository serverRepository;
    private final ServerMemberRepository serverMemberRepository;
    private final CategoryRepository categoryRepository;
    private final ChannelRepository channelRepository;

    private static final SecureRandom RANDOM = new SecureRandom();

    public ServerService(
            ServerRepository serverRepository,
            ServerMemberRepository serverMemberRepository,
            CategoryRepository categoryRepository,
            ChannelRepository channelRepository
    ) {
        this.serverRepository = serverRepository;
        this.serverMemberRepository = serverMemberRepository;
        this.categoryRepository = categoryRepository;
        this.channelRepository = channelRepository;
    }

    public ServerResponse createServer(String userId, ServerCreateRequest req) {
        String inviteCode = generateInviteCode();
        Server server = new Server(userId, req.getName(), inviteCode);
        server = serverRepository.save(server);

        // owner becomes member with role OWNER
        serverMemberRepository.save(new ServerMember(server.getId(), userId, ServerMemberRole.OWNER));

        return toResponse(server);
    }

    public List<ServerListItemResponse> myServers(String userId) {
        List<ServerMember> memberships = serverMemberRepository.findByUserId(userId);
        if (memberships.isEmpty()) return List.of();

        // fetch servers by ids
        // (MongoRepository lacks findByIdIn unless declare; keep simple loop)
        return memberships.stream().map(m -> {
            Server s = serverRepository.findById(m.getServerId()).orElse(null);
            if (s == null) return null;
            return new ServerListItemResponse(s.getId(), s.getName(), m.getRole().name());
        }).filter(x -> x != null).toList();
    }

    public ServerResponse getServer(String userId, String serverId) {
        requireMember(userId, serverId);
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Server not found"));
        return toResponse(server);
    }

    public ServerResponse updateServer(String userId, String serverId, ServerUpdateRequest req) {
        requireOwner(userId, serverId);
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Server not found"));

        server.setName(req.getName());
        server.setUpdatedAt(Instant.now());

        server = serverRepository.save(server);
        return toResponse(server);
    }

    public void deleteServer(String userId, String serverId) {
        requireOwner(userId, serverId);

        // delete dependents
        channelRepository.deleteByServerId(serverId);
        categoryRepository.deleteByServerId(serverId);
        serverMemberRepository.deleteByServerId(serverId);
        serverRepository.deleteById(serverId);
    }

    public JoinLeaveResponse joinByServerId(String userId, String serverId) {
        serverRepository.findById(serverId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Server not found"));

        boolean exists = serverMemberRepository.findByServerIdAndUserId(serverId, userId).isPresent();
        if (exists) return new JoinLeaveResponse("Already joined");

        serverMemberRepository.save(new ServerMember(serverId, userId, ServerMemberRole.MEMBER));
        return new JoinLeaveResponse("Joined server");
    }

    public JoinLeaveResponse joinByInviteCode(String userId, String inviteCode) {
        Server server = serverRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invalid invite code"));

        return joinByServerId(userId, server.getId());
    }

    public JoinLeaveResponse leaveServer(String userId, String serverId) {
        ServerMember member = requireMember(userId, serverId);
        if (member.getRole() == ServerMemberRole.OWNER) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Owner cannot leave. Delete server or transfer ownership.");
        }

        serverMemberRepository.deleteByServerIdAndUserId(serverId, userId);
        return new JoinLeaveResponse("Left server");
    }

    public ServerMember requireMember(String userId, String serverId) {
        return serverMemberRepository.findByServerIdAndUserId(serverId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Not a member of this server"));
    }

    public void requireOwner(String userId, String serverId) {
        ServerMember m = requireMember(userId, serverId);
        if (m.getRole() != ServerMemberRole.OWNER) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only OWNER can perform this action");
        }
    }

    private ServerResponse toResponse(Server s) {
        return new ServerResponse(
                s.getId(),
                s.getOwnerId(),
                s.getName(),
                s.getInviteCode(),
                s.getCreatedAt(),
                s.getUpdatedAt()
        );
    }

    private String generateInviteCode() {
        byte[] bytes = new byte[8];
        RANDOM.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }
}