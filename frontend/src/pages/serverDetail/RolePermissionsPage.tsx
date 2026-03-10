import { useEffect, useState } from "react";
import {
  serverApi,
  type RolePermissionsResponse,
} from "../../api/serverApi";

const ALL_PERMISSIONS = [
  { key: "SEND_MESSAGE", label: "Gửi tin nhắn" },
  { key: "DELETE_MESSAGE", label: "Xóa tin nhắn" },
  { key: "EDIT_MESSAGE", label: "Sửa tin nhắn" },
  { key: "KICK_MEMBER", label: "Kick thành viên" },
  { key: "BAN_MEMBER", label: "Ban thành viên" },
  { key: "CREATE_CHANNEL", label: "Tạo channel" },
  { key: "MANAGE_CHANNELS", label: "Quản lý channel/category" },
  { key: "MANAGE_ROLES", label: "Quản lý role" },
];

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  MODERATOR: "Moderator",
  MEMBER: "Member",
};

interface Props {
  serverId: string;
}

export default function RolePermissionsPage({ serverId }: Props) {
  const [rolePermissions, setRolePermissions] = useState<RolePermissionsResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<string | null>(null); // role being saved
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Local edits: role -> Set of permissions
  const [localPerms, setLocalPerms] = useState<Record<string, Set<string>>>({});

  const loadPermissions = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await serverApi.getRolePermissions(serverId);
      setRolePermissions(data);
      // Initialize local state
      const init: Record<string, Set<string>> = {};
      for (const rp of data) {
        init[rp.role] = new Set(rp.permissions);
      }
      setLocalPerms(init);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tải quyền thất bại");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPermissions();
  }, [serverId]);

  const togglePermission = (role: string, perm: string) => {
    setLocalPerms((prev) => {
      const current = new Set(prev[role] ?? []);
      if (current.has(perm)) {
        current.delete(perm);
      } else {
        current.add(perm);
      }
      return { ...prev, [role]: current };
    });
  };

  const saveRole = async (role: string) => {
    setSaving(role);
    setError("");
    setSuccessMsg("");
    try {
      const perms = Array.from(localPerms[role] ?? []);
      await serverApi.updateRolePermissions(serverId, role, perms);
      setSuccessMsg(`Đã lưu quyền cho ${ROLE_LABELS[role] ?? role}`);
      await loadPermissions();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lưu quyền thất bại");
    } finally {
      setSaving(null);
    }
  };

  if (loading) return <p>Đang tải quyền...</p>;

  return (
    <div>
      <h3 style={{ marginBottom: 16 }}>Chỉnh sửa quyền theo Role</h3>
      <p style={{ color: "#666", fontSize: "0.85rem", marginBottom: 16 }}>
        Chỉ <strong>OWNER</strong> mới có thể thay đổi quyền. OWNER luôn có toàn quyền và không thể chỉnh sửa.
      </p>

      {error && <p style={{ color: "red", marginBottom: 8 }}>{error}</p>}
      {successMsg && <p style={{ color: "green", marginBottom: 8 }}>{successMsg}</p>}

      {rolePermissions.map((rp) => (
        <div
          key={rp.role}
          className="app-card"
          style={{ marginBottom: 16 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div>
              <strong style={{ fontSize: "1rem" }}>{ROLE_LABELS[rp.role] ?? rp.role}</strong>
              {rp.isDefault && (
                <span style={{
                  fontSize: "0.75rem",
                  backgroundColor: "#e3f2fd",
                  color: "#1565c0",
                  borderRadius: 4,
                  padding: "2px 6px",
                  marginLeft: 8,
                }}>
                  Default
                </span>
              )}
            </div>
            <button
              className="app-btn"
              style={{ padding: "4px 14px", fontSize: "0.85rem" }}
              onClick={() => saveRole(rp.role)}
              disabled={saving === rp.role}
            >
              {saving === rp.role ? "Đang lưu..." : "Lưu"}
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            {ALL_PERMISSIONS.map((perm) => {
              const checked = localPerms[rp.role]?.has(perm.key) ?? false;
              return (
                <label
                  key={perm.key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    cursor: "pointer",
                    padding: "4px 8px",
                    borderRadius: 4,
                    background: checked ? "#e8f5e9" : "#f5f5f5",
                    transition: "background 0.15s",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePermission(rp.role, perm.key)}
                    style={{ cursor: "pointer" }}
                  />
                  <span style={{ fontSize: "0.85rem" }}>{perm.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
