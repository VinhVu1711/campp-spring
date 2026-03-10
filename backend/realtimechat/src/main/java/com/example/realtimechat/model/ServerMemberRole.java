package com.example.realtimechat.model;

import java.util.Set;

//Các roll trong server
public enum ServerMemberRole {
    OWNER,
    ADMIN,
    MODERATOR,
    MEMBER;

    /**
     * Default permissions for this role (used when no per-server override exists).
     */
    public Set<Permission> getDefaultPermissions() {
        switch (this) {
            case OWNER:
                return Set.of(Permission.values()); // All permissions
            case ADMIN:
                return Set.of(
                        Permission.SEND_MESSAGE,
                        Permission.DELETE_MESSAGE,
                        Permission.EDIT_MESSAGE,
                        Permission.KICK_MEMBER,
                        Permission.BAN_MEMBER,
                        Permission.CREATE_CHANNEL,
                        Permission.MANAGE_CHANNELS,
                        Permission.MANAGE_ROLES);
            case MODERATOR:
                return Set.of(
                        Permission.SEND_MESSAGE,
                        Permission.DELETE_MESSAGE,
                        Permission.EDIT_MESSAGE,
                        Permission.KICK_MEMBER);
            case MEMBER:
            default:
                return Set.of(
                        Permission.SEND_MESSAGE);
        }
    }
}