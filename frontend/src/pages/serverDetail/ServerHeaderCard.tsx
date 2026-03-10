import type { ServerResponse } from "./type";
// import type { ServerResponse } from "./types";

export default function ServerHeaderCard(props: {
  server: ServerResponse | null;
  serverName: string;
  setServerName: (v: string) => void;

  catName: string;
  setCatName: (v: string) => void;
  catPos: number;
  setCatPos: (v: number) => void;

  onUpdateServerName: () => void;
  onDeleteServer: () => void;
  onLeaveServer: () => void;
  onCreateCategory: () => void;
  onManageMembers: () => void;

  msg: string;
  error: string;
}) {
  return (
    <div className="app-card">
      <div className="app-title">Server Detail</div>
      <div className="app-sub">
        {props.server ? (
          <>
            <span className="app-pill">serverId</span>{" "}
            <span className="code-like">{props.server.id}</span>
            <div style={{ marginTop: 6 }}>
              <span className="app-pill">inviteCode</span>{" "}
              <span className="code-like">{props.server.inviteCode}</span>
            </div>
          </>
        ) : (
          "Loading server..."
        )}
      </div>

      <div className="app-grid-2">
        <div>
          <div className="app-field">
            <label>Server name (OWNER mới update được)</label>
            <input
              value={props.serverName}
              onChange={(e) => props.setServerName(e.target.value)}
            />
          </div>
          <div className="app-row">
            <button
              className="app-btn primary"
              onClick={props.onUpdateServerName}
              type="button"
            >
              Update name
            </button>
            <div className="app-mini-actions">
              <button
                className="app-btn"
                onClick={props.onManageMembers}
                type="button"
              >
                Members
              </button>
              <button
                className="app-btn danger"
                onClick={props.onDeleteServer}
                type="button"
              >
                Delete server
              </button>
              <button
                className="app-btn"
                onClick={props.onLeaveServer}
                type="button"
              >
                Leave server
              </button>
            </div>
          </div>
        </div>

        <div className="app-card" style={{ padding: 12 }}>
          <div className="app-title">Create Category</div>
          <div className="app-field">
            <label>Name</label>
            <input
              value={props.catName}
              onChange={(e) => props.setCatName(e.target.value)}
            />
          </div>
          <div className="app-field">
            <label>Position</label>
            <input
              value={props.catPos}
              onChange={(e) => props.setCatPos(Number(e.target.value))}
            />
          </div>
          <button
            className="app-btn primary"
            onClick={props.onCreateCategory}
            type="button"
          >
            Create Category
          </button>
        </div>
      </div>

      {props.msg && <div className="app-msg ok">✅ {props.msg}</div>}
      {props.error && <div className="app-msg err">❌ {props.error}</div>}
    </div>
  );
}
