package com.example.realtimechat.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
//Documment đại diện cho channel(text/voice)
@Document(collection = "channels")
public class Channel {
    @Id
    private String id;

    @Indexed
    private String serverId;

    @Indexed
    private String categoryId; // có thể null nếu muốn channel không thuộc category

    @Indexed
    private String name;

    @Indexed
    private ChannelType type = ChannelType.TEXT;

    private int position = 0;

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public Channel() {}

    public Channel(String serverId, String categoryId, String name, ChannelType type, int position) {
        this.serverId = serverId;
        this.categoryId = categoryId;
        this.name = name;
        this.type = type;
        this.position = position;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public String getServerId() { return serverId; }
    public String getCategoryId() { return categoryId; }
    public String getName() { return name; }
    public ChannelType getType() { return type; }
    public int getPosition() { return position; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setId(String id) { this.id = id; }
    public void setServerId(String serverId) { this.serverId = serverId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }
    public void setName(String name) { this.name = name; }
    public void setType(ChannelType type) { this.type = type; }
    public void setPosition(int position) { this.position = position; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}