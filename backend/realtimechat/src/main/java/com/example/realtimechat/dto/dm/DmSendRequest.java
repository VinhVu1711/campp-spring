package com.example.realtimechat.dto.dm;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class DmSendRequest {

    @NotBlank(message = "content is required")
    @Size(max = 4000, message = "Message too long")
    private String content;

    public DmSendRequest() {
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }
}
