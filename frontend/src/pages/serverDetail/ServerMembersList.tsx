import { useEffect, useState } from "react";
import { serverApi, type ServerMemberResponse } from "../../api/serverApi";

interface Props {
  serverId: string;
  currentUserRole: string; // "OWNER" | "ADMIN" | "MODERATOR" | "MEMBER"
}

export default function ServerMembersList({ serverId, currentUserRole }: Props) {
  const [members, setMembers] = useState<ServerMemberResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadMembers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await serverApi.getServerMembers(serverId);
      setMembers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load members error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, [serverId]);

  const canManageRole = (targetRole: string) => {
    if (currentUserRole === "OWNER" && targetRole !== "OWNER") return true;
    if (currentUserRole === "ADMIN" && targetRole !== "OWNER" && targetRole !== "ADMIN") return true;
    return false;
  };

  const canKick = (targetRole: string) => {
    if (currentUserRole === "OWNER" && targetRole !== "OWNER") return true;
    if (currentUserRole === "ADMIN" && targetRole !== "OWNER" && targetRole !== "ADMIN") return true;
    if (currentUserRole === "MODERATOR" && targetRole !== "OWNER" && targetRole !== "ADMIN" && targetRole !== "MODERATOR") return true;
    return false;
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await serverApi.updateMemberRole(serverId, userId, newRole);
      await loadMembers();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Update role failed");
    }
  };

  const handleKick = async (userId: string, username: string) => {
    if (!window.confirm(`Kick ${username}?`)) return;
    try {
      await serverApi.kickMember(serverId, userId);
      await loadMembers();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Kick failed");
    }
  };

  return (
    <div className="app-card">
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h3>Server Members</h3>
        <button className="app-btn" onClick={loadMembers} disabled={loading} style={{ fontSize: "0.8rem", padding: "4px 8px" }}>
          {loading ? "..." : "Refresh"}
        </button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}
      
      <div style={{ maxHeight: "300px", overflowY: "auto", marginTop: "10px" }}>
        {members.map(m => (
          <div key={m.userId} style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center",
            padding: "8px",
            borderBottom: "1px solid #ccc"
          }}>
            <div>
              <strong>{m.username}</strong>
              <span style={{ 
                fontSize: "0.8rem", 
                backgroundColor: "#eee", 
                padding: "2px 6px", 
                borderRadius: "4px",
                marginLeft: "8px"
              }}>
                {m.role}
              </span>
            </div>
            
            <div style={{ display: "flex", gap: "5px" }}>
              {canManageRole(m.role) && (
                <select 
                  className="app-input" 
                  style={{ padding: "4px", width: "auto" }}
                  value={m.role}
                  onChange={e => handleRoleChange(m.userId, e.target.value)}
                >
                  <option value="MEMBER">Member</option>
                  <option value="MODERATOR">Moderator</option>
                  <option value="ADMIN">Admin</option>
                </select>
              )}
              {canKick(m.role) && (
                <button 
                  className="app-btn" 
                  style={{ background: "#dc3545", padding: "4px 8px" }}
                  onClick={() => handleKick(m.userId, m.username)}
                >
                  Kick
                </button>
              )}
            </div>
          </div>
        ))}
        {members.length === 0 && !loading && <p>No members found</p>}
      </div>
    </div>
  );
}
