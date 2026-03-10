import { useCallback, useEffect, useRef, useState } from "react";
import type { StompSubscription } from "@stomp/stompjs";
import { dmApi, type DmResponse } from "../api/dmApi";
import { WsChatClient } from "../api/wsClient";
import { tokenStorage } from "../auth/tokenStorage";
import "../styles/app.css";

export default function DMPage(props: {
  friendUserId: string;
  friendUsername: string;
  onBack: () => void;
}) {
  const [messages, setMessages] = useState<DmResponse[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [wsStatus, setWsStatus] = useState<"idle" | "connecting" | "connected" | "error">("idle");
  const [error, setError] = useState("");

  const wsRef = useRef<WsChatClient | null>(null);
  const subRef = useRef<StompSubscription | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const currentUserId = tokenStorage.getUserIdFromAccessToken() ?? "";

  // Load lịch sử DM (REST)
  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const page = await dmApi.getHistory(props.friendUserId, 0, 50);
      // API trả về mới nhất trước → reverse để hiển thị cũ → mới
      setMessages([...page.items].reverse());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load messages");
    } finally {
      setLoading(false);
    }
  }, [props.friendUserId]);

  // ========== WebSocket setup (theo đúng pattern của ServerDetailPage) ==========
  const ensureWs = async (): Promise<WsChatClient> => {
    if (!wsRef.current) wsRef.current = new WsChatClient();
    if (wsStatus === "connected" && wsRef.current) return wsRef.current;

    setWsStatus("connecting");
    try {
      await wsRef.current.connect({ useSockJS: false });
      setWsStatus("connected");
    } catch {
      try {
        await wsRef.current.connect({ useSockJS: true });
        setWsStatus("connected");
      } catch (e2) {
        setWsStatus("error");
        throw new Error("WS connect failed: " + String(e2));
      }
    }
    return wsRef.current;
  };

  // Mở WS và subscribe user queue
  const setupWsAndSubscribe = async () => {
    try {
      const client = await ensureWs();

      // ✅ Spring STOMP user-destination:
      //    Server: convertAndSendToUser(userId, "/queue/dm", payload)
      //    Client subscribe: "/user/queue/dm"  ← Spring tự route theo session principal
      //    KHÔNG phải "/user/{userId}/queue/dm"
      if (subRef.current) subRef.current.unsubscribe();
      subRef.current = client.subscribe("/user/queue/dm", (frame) => {
        try {
          const payload = JSON.parse(frame.body) as DmResponse;
          // Chỉ hiển thị tin nhắn thuộc conversation hiện tại
          const relevant =
            (payload.senderId === props.friendUserId && payload.receiverId === currentUserId) ||
            (payload.senderId === currentUserId && payload.receiverId === props.friendUserId);
          if (relevant) {
            setMessages((prev) => [...prev, payload]);
          }
        } catch {
          // ignore parse errors
        }
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "WS setup failed");
    }
  };

  // Khi friendUserId thay đổi: load history + connect WS + subscribe
  useEffect(() => {
    setMessages([]);
    setWsStatus("idle");
    wsRef.current?.disconnect().catch(() => {});
    wsRef.current = null;

    loadHistory();
    setupWsAndSubscribe();

    return () => {
      subRef.current?.unsubscribe();
      wsRef.current?.disconnect().catch(() => {});
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.friendUserId]);

  // Auto-scroll khi messages thay đổi
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Gửi tin nhắn qua STOMP
  const sendMessage = useCallback(async () => {
    const content = input.trim();
    if (!content) return;

    try {
      const client = await ensureWs();
      // Publish tới /app/dm/{receiverId}/send
      client.publish(`/app/dm/${props.friendUserId}/send`, { content });
      setInput("");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, props.friendUserId, wsStatus]);

  const formatTime = (iso: string) => {
    try { return new Date(iso).toLocaleString(); } catch { return iso; }
  };

  const wsColor: Record<string, string> = {
    idle: "#6b7280",
    connecting: "#f59e0b",
    connected: "#22c55e",
    error: "#ef4444",
  };

  return (
    <div className="app-container">
      <div
        className="app-card"
        style={{ display: "flex", flexDirection: "column", height: "80vh" }}
      >
        {/* Header */}
        <div className="app-row" style={{ marginBottom: 12 }}>
          <button className="app-btn" type="button" onClick={props.onBack}>
            ← Back
          </button>
          <div>
            <div className="app-title">💬 {props.friendUsername}</div>
            <div className="app-sub" style={{ marginBottom: 0 }}>
              Private conversation
            </div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, color: wsColor[wsStatus] }}>
              ● WS {wsStatus}
            </span>
            <button className="app-btn" type="button" onClick={loadHistory} disabled={loading}>
              {loading ? "..." : "↻"}
            </button>
          </div>
        </div>

        {error && (
          <div className="app-msg err" style={{ marginBottom: 8 }}>{error}</div>
        )}

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(0,0,0,0.18)",
            padding: 12,
            marginBottom: 10,
          }}
        >
          {loading ? (
            <div className="app-sub">Loading...</div>
          ) : messages.length === 0 ? (
            <div className="app-sub">No messages yet. Say hello! 👋</div>
          ) : (
            messages.map((m) => {
              const isMe = m.senderId === currentUserId;
              return (
                <div
                  key={m.id}
                  style={{
                    marginBottom: 12,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isMe ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      maxWidth: "70%",
                      padding: "8px 12px",
                      borderRadius: isMe
                        ? "16px 16px 4px 16px"
                        : "16px 16px 16px 4px",
                      background: isMe
                        ? "rgba(99,102,241,0.4)"
                        : "rgba(255,255,255,0.08)",
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                  >
                    {m.deleted ? (
                      <i style={{ opacity: 0.5 }}>[deleted]</i>
                    ) : (
                      m.content
                    )}
                  </div>
                  <div style={{ fontSize: 10, opacity: 0.5, marginTop: 2 }}>
                    {isMe ? "You" : m.senderUsername} •{" "}
                    {formatTime(m.createdAt)}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              wsStatus === "connected"
                ? "Type a message..."
                : wsStatus === "connecting"
                ? "Connecting..."
                : "WS Error — click ↻ to retry"
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            style={{
              flex: 1,
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(0,0,0,0.22)",
              color: "#e5e7eb",
              outline: "none",
              opacity: wsStatus === "error" ? 0.5 : 1,
            }}
          />
          <button
            className="app-btn primary"
            type="button"
            onClick={sendMessage}
            disabled={!input.trim() || wsStatus === "error"}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
