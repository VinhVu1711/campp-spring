import { useEffect, useMemo, useRef, useState } from "react";
import type { StompSubscription } from "@stomp/stompjs";
import {
  serverApi,
  type CategoryResponse,
  type ChannelResponse,
  type ChannelType,
  type ServerResponse,
} from "../api/serverApi";
import "../styles/app.css";
import { getChannelMessages, type MessageResponse } from "../api/messageApi";
import { WsChatClient } from "../api/wsClient";
import { tokenStorage } from "../auth/tokenStorage";

import ServerHeaderCard from "./serverDetail/ServerHeaderCard";
import CategoriesCard from "./serverDetail/CategoriesCard";
import CreateChannelCard from "./serverDetail/CreateChannelCard";
import ChannelsCard from "./serverDetail/ChannelsCard";
import ServerChat from "./serverDetail/ServerChat";
import ServerMembersList from "./serverDetail/ServerMembersList";
import RolePermissionsPage from "./serverDetail/RolePermissionsPage";
import type { WsStatus } from "./serverDetail/type";

export default function ServerDetailPage(props: {
  serverId: string;
  onBack: () => void;
}) {
  const [server, setServer] = useState<ServerResponse | null>(null);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [channels, setChannels] = useState<ChannelResponse[]>([]);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<string>("MEMBER");
  const [showMembersPage, setShowMembersPage] = useState(false);
  const [showPermissionsSection, setShowPermissionsSection] = useState(false);

  // server update
  const [serverName, setServerName] = useState("");

  // create category
  const [catName, setCatName] = useState("General");
  const [catPos, setCatPos] = useState<number>(0);

  // create channel
  const [chName, setChName] = useState("general-chat");
  const [chType, setChType] = useState<ChannelType>("TEXT");
  const [chPos, setChPos] = useState<number>(0);
  const [chCategoryId, setChCategoryId] = useState<string>("");

  // ========== Phase 3: Chat UI state ==========
  const [selectedChannelId, setSelectedChannelId] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<MessageResponse[]>([]);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatLoading, setChatLoading] = useState(false);
  const [wsStatus, setWsStatus] = useState<WsStatus>("idle");

  const wsRef = useRef<WsChatClient | null>(null);
  const subRef = useRef<StompSubscription | null>(null);

  const email = tokenStorage.getEmailFromAccessToken() ?? "(unknown email)";

  const categoriesById = useMemo(() => {
    const map = new Map<string, CategoryResponse>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const selectedChannel = useMemo(() => {
    return channels.find((c) => c.id === selectedChannelId) ?? null;
  }, [channels, selectedChannelId]);

  const loadAll = async () => {
    setLoading(true);
    setError("");
    setMsg("");
    try {
      const [s, cats, chs, members] = await Promise.all([
        serverApi.getServer(props.serverId),
        serverApi.listCategories(props.serverId),
        serverApi.listChannels(props.serverId),
        serverApi.getServerMembers(props.serverId)
      ]);
      
      setServer(s);
      setServerName(s.name);
      setCategories(cats);
      setChannels(chs);
      
      const currentUserId = tokenStorage.getUserIdFromAccessToken();
      const me = members.find(m => m.userId === currentUserId);
      if (me) setCurrentUserRole(me.role);

      // auto pick first TEXT channel if not selected
      if (!selectedChannelId) {
        const firstText = chs.find((x) => x.type === "TEXT");
        if (firstText) setSelectedChannelId(firstText.id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load server detail error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.serverId]);

  const updateServerName = async () => {
    setError("");
    setMsg("");
    try {
      const s = await serverApi.updateServer(props.serverId, serverName.trim());
      setServer(s);
      setMsg("Update server name OK");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update server error");
    }
  };

  const deleteServer = async () => {
    setError("");
    setMsg("");
    const ok = confirm("Xoá server? (Chỉ OWNER mới xoá được)");
    if (!ok) return;

    try {
      await serverApi.deleteServer(props.serverId);
      props.onBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete server error");
    }
  };

  const leaveServer = async () => {
    setError("");
    setMsg("");
    const ok = confirm("Leave server? (OWNER không được leave)");
    if (!ok) return;

    try {
      const res = await serverApi.leaveServer(props.serverId);
      setMsg(res.message);
      props.onBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Leave server error");
    }
  };

  const createCategory = async () => {
    setError("");
    setMsg("");
    try {
      await serverApi.createCategory(props.serverId, {
        name: catName.trim(),
        position: catPos,
      });
      setMsg("Create category OK");
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create category error");
    }
  };

  const updateCategory = async (c: CategoryResponse) => {
    const name = prompt("New category name", c.name);
    if (name === null) return;

    const posStr = prompt("New position (number)", String(c.position));
    if (posStr === null) return;

    const pos = Number(posStr);
    if (Number.isNaN(pos)) {
      setError("Position must be a number");
      return;
    }

    setError("");
    setMsg("");
    try {
      await serverApi.updateCategory(props.serverId, c.id, {
        name: name.trim(),
        position: pos,
      });
      setMsg("Update category OK");
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update category error");
    }
  };

  const deleteCategory = async (c: CategoryResponse) => {
    const ok = confirm(`Delete category "${c.name}" ?`);
    if (!ok) return;

    setError("");
    setMsg("");
    try {
      await serverApi.deleteCategory(props.serverId, c.id);
      setMsg("Delete category OK");
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete category error");
    }
  };

  const createChannel = async () => {
    setError("");
    setMsg("");

    const payload: {
      name: string;
      type?: ChannelType;
      categoryId?: string | null;
      position?: number;
    } = {
      name: chName.trim(),
      type: chType,
      position: chPos,
    };

    // categoryId: nếu "" -> gửi null (detach)
    if (chCategoryId.trim() === "") payload.categoryId = null;
    else payload.categoryId = chCategoryId;

    try {
      await serverApi.createChannel(props.serverId, payload);
      setMsg("Create channel OK");
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create channel error");
    }
  };

  const updateChannel = async (ch: ChannelResponse) => {
    const name = prompt("New channel name", ch.name);
    if (name === null) return;

    const type = prompt('Type ("TEXT" or "VOICE")', ch.type);
    if (type === null) return;
    const upper = type.toUpperCase();
    if (upper !== "TEXT" && upper !== "VOICE") {
      setError('Type must be "TEXT" or "VOICE"');
      return;
    }

    const posStr = prompt("New position (number)", String(ch.position));
    if (posStr === null) return;
    const pos = Number(posStr);
    if (Number.isNaN(pos)) {
      setError("Position must be a number");
      return;
    }

    const catId = prompt(
      "CategoryId (blank để detach, hoặc nhập categoryId hợp lệ)",
      ch.categoryId ?? "",
    );
    if (catId === null) return;

    setError("");
    setMsg("");
    try {
      await serverApi.updateChannel(props.serverId, ch.id, {
        name: name.trim(),
        type: upper as ChannelType,
        position: pos,
        categoryId: catId.trim() === "" ? null : catId.trim(),
      });
      setMsg("Update channel OK");
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update channel error");
    }
  };

  const deleteChannel = async (ch: ChannelResponse) => {
    const ok = confirm(`Delete channel "${ch.name}" ?`);
    if (!ok) return;

    setError("");
    setMsg("");
    try {
      await serverApi.deleteChannel(props.serverId, ch.id);
      setMsg("Delete channel OK");
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete channel error");
    }
  };

  const categoryLabel = (categoryId: string | null) => {
    if (!categoryId) return "(no category)";
    const c = categoriesById.get(categoryId);
    return c ? c.name : "(invalid category)";
  };

  // ========== Phase 3: Chat functions ==========
  const ensureWs = async () => {
    if (!wsRef.current) wsRef.current = new WsChatClient();
    if (wsStatus === "connected") return;

    setWsStatus("connecting");
    try {
      await wsRef.current.connect({ useSockJS: false });
      setWsStatus("connected");
    } catch {
      try {
        await wsRef.current.connect({ useSockJS: true });
        setWsStatus("connected");
      } catch (e2) {
        console.error(e2);
        setWsStatus("error");
        throw new Error("WS connect failed");
      }
    }
  };

  const loadHistory = async (channelId: string) => {
    setChatLoading(true);
    try {
      const page = await getChannelMessages(channelId, 0, 50);
      const asc = [...page.items].reverse();
      setChatMessages(asc);
    } catch (e) {
      console.error(e);
      setChatMessages([]);
      setError(e instanceof Error ? e.message : "Load messages error");
    } finally {
      setChatLoading(false);
    }
  };

  const subscribeChannel = async (channelId: string) => {
    await ensureWs();
    if (!wsRef.current) return;

    if (subRef.current) {
      subRef.current.unsubscribe();
    }

    const topic = `/topic/server/${props.serverId}/channel/${channelId}`;
    subRef.current = wsRef.current.subscribe(topic, (frame) => {
      try {
        const payload = JSON.parse(frame.body) as MessageResponse;
        setChatMessages((prev) => [...prev, payload]);
      } catch (e) {
        console.error("Parse WS message error", e);
      }
    });
  };

  const openTextChannel = async (channelId: string) => {
    setError("");
    setMsg("");
    setSelectedChannelId(channelId);
    setChatMessages([]);
    await loadHistory(channelId);
    await subscribeChannel(channelId);
  };

  const sendChat = async () => {
    const content = chatInput.trim();
    if (!content) return;
    if (!selectedChannelId) return;

    try {
      await ensureWs();
      if (!wsRef.current) return;

      wsRef.current.publish(
        `/app/server/${props.serverId}/channel/${selectedChannelId}/send`,
        { content, replyToMessageId: null },
      );

      setChatInput("");
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Send message error");
    }
  };

  // Khi đổi serverId -> cleanup WS + reset chat state
  useEffect(() => {
    setSelectedChannelId("");
    setChatMessages([]);
    setChatInput("");
    setWsStatus("idle");

    subRef.current?.unsubscribe();
    wsRef.current?.disconnect().catch(() => {});
    wsRef.current = null;

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.serverId]);

  // cleanup on unmount
  useEffect(() => {
    return () => {
      subRef.current?.unsubscribe();
      wsRef.current?.disconnect().catch(() => {});
      wsRef.current = null;
    };
  }, []);

  // Nếu đã có selectedChannelId mà channel list load xong, auto open nếu là TEXT
  useEffect(() => {
    if (!selectedChannelId) return;
    const ch = channels.find((x) => x.id === selectedChannelId);
    if (!ch) return;
    if (ch.type !== "TEXT") return;

    openTextChannel(selectedChannelId).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channels]);

  if (showMembersPage) {
    return (
      <div className="app-container">
        <div className="app-row" style={{ marginBottom: 12 }}>
          <button className="app-btn" onClick={() => { setShowMembersPage(false); setShowPermissionsSection(false); }} type="button">
            ← Back to Server Dashboard
          </button>
          {currentUserRole === "OWNER" && (
            <button
              className="app-btn"
              style={{ background: showPermissionsSection ? "#6c757d" : "#6f42c1" }}
              onClick={() => setShowPermissionsSection((v) => !v)}
              type="button"
            >
              {showPermissionsSection ? "← Danh sach thanh vien" : "⚙ Manage Permissions"}
            </button>
          )}
        </div>

        {showPermissionsSection ? (
          <>
            <h2>Chỉnh sửa quyền theo Role</h2>
            <div style={{ marginTop: 12 }}>
              <RolePermissionsPage serverId={props.serverId} />
            </div>
          </>
        ) : (
          <>
            <h2>Members &amp; Roles Management</h2>
            <div style={{ marginTop: 12 }}>
              <ServerMembersList serverId={props.serverId} currentUserRole={currentUserRole} />
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="app-row" style={{ marginBottom: 12 }}>
        <button className="app-btn" onClick={props.onBack} type="button">
          ← Back
        </button>
        <button
          className="app-btn"
          onClick={loadAll}
          type="button"
          disabled={loading}
        >
          {loading ? "Loading..." : "Reload"}
        </button>
      </div>

      <ServerHeaderCard
        server={server}
        serverName={serverName}
        setServerName={setServerName}
        catName={catName}
        setCatName={setCatName}
        catPos={catPos}
        setCatPos={setCatPos}
        onUpdateServerName={updateServerName}
        onDeleteServer={deleteServer}
        onLeaveServer={leaveServer}
        onCreateCategory={createCategory}
        onManageMembers={() => setShowMembersPage(true)}
        msg={msg}
        error={error}
      />

      <div className="app-grid-2" style={{ marginTop: 12 }}>
        {/* Categories management: only for OWNER/ADMIN (MANAGE_CHANNELS) */}
        {(currentUserRole === "OWNER" || currentUserRole === "ADMIN") && (
          <CategoriesCard
            categories={categories}
            onUpdateCategory={updateCategory}
            onDeleteCategory={deleteCategory}
          />
        )}

        {/* Create channel card: only for OWNER/ADMIN (CREATE_CHANNEL + MANAGE_CHANNELS) */}
        {(currentUserRole === "OWNER" || currentUserRole === "ADMIN") && (
          <CreateChannelCard
            categories={categories}
            chName={chName}
            setChName={setChName}
            chType={chType}
            setChType={setChType}
            chPos={chPos}
            setChPos={setChPos}
            chCategoryId={chCategoryId}
            setChCategoryId={setChCategoryId}
            onCreateChannel={createChannel}
          />
        )}
      </div>

      <ChannelsCard
        channels={channels}
        categoryLabel={categoryLabel}
        onUpdateChannel={updateChannel}
        onDeleteChannel={deleteChannel}
      />

      <ServerChat
        serverId={props.serverId}
        email={email}
        wsStatus={wsStatus}
        categories={categories}
        channels={channels}
        selectedChannelId={selectedChannelId}
        selectedChannel={selectedChannel}
        chatMessages={chatMessages}
        chatLoading={chatLoading}
        chatInput={chatInput}
        onChangeChatInput={setChatInput}
        onOpenTextChannel={openTextChannel}
        onReloadHistory={() => {
          if (!selectedChannelId) return;
          loadHistory(selectedChannelId);
        }}
        onSendChat={sendChat}
        onVoiceNotSupported={() => setMsg("VOICE channel chưa hỗ trợ chat text.")}
      />
    </div>
  );
}
