import { useEffect, useState } from "react";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ServersPage from "./pages/ServersPage";
import ServerDetailPage from "./pages/ServerDetailPage";
import FriendsPage from "./pages/FriendsPage";
import DMPage from "./pages/DMPage";
import { tokenStorage } from "./auth/tokenStorage";
import "./styles/app.css";

type View = "landing" | "auth" | "dashboard" | "servers" | "serverDetail" | "friends" | "dm";

export default function App() {
  const [view, setView] = useState<View>(
    tokenStorage.hasTokens() ? "dashboard" : "landing",
  );
  const [selectedServerId, setSelectedServerId] = useState<string>("");
  const [dmFriendId, setDmFriendId] = useState<string>("");
  const [dmFriendUsername, setDmFriendUsername] = useState<string>("");

  const goLanding = () => setView("landing");
  const goAuth = () => setView("auth");
  const goDashboard = () => setView("dashboard");
  const goServers = () => setView("servers");
  const goFriends = () => setView("friends");

  const openServer = (serverId: string) => {
    setSelectedServerId(serverId);
    setView("serverDetail");
  };

  const openDM = (friendUserId: string, friendUsername: string) => {
    setDmFriendId(friendUserId);
    setDmFriendUsername(friendUsername);
    setView("dm");
  };

  const logout = () => {
    tokenStorage.clear();
    setSelectedServerId("");
    setView("landing");
  };

  // Guard: nếu token bị clear => quay về landing
  useEffect(() => {
    const protectedViews: View[] = ["dashboard", "servers", "serverDetail", "friends", "dm"];
    if (protectedViews.includes(view) && !tokenStorage.hasTokens()) {
      setSelectedServerId("");
      setView("landing");
    }
  }, [view]);

  if (view === "landing") {
    return <LandingPage onStart={goAuth} />;
  }

  if (view === "auth") {
    return (
      <AuthPage
        onAuthed={() => {
          goDashboard();
        }}
      />
    );
  }

  if (view === "dashboard") {
    return (
      <DashboardPage
        onLogout={logout}
        onGoApp={goServers}
        onBackToLanding={goLanding}
      />
    );
  }

  // Shared topbar for all authenticated views
  const email = tokenStorage.getEmailFromAccessToken() ?? "(unknown email)";
  function SharedTopbar({ title, icon }: { title: string; icon: string }) {
    return (
      <header className="app-topbar">
        <div className="app-topbar-inner">
          <div className="app-brand">
            <span className="app-brand-badge" aria-hidden="true">{icon}</span>
            <span>{title}</span>
          </div>
          <div className="app-actions">
            <button className="app-btn" onClick={goServers} type="button">Servers</button>
            <button
              className="app-btn"
              onClick={goFriends}
              type="button"
              style={{
                background: view === "friends" || view === "dm"
                  ? "rgba(99,102,241,0.25)"
                  : undefined,
              }}
            >
              👥 Friends
            </button>
            <span className="app-pill" title="Logged in as">{email}</span>
            <button className="app-btn danger" onClick={logout} type="button">Logout</button>
          </div>
        </div>
      </header>
    );
  }

  if (view === "servers") {
    return (
      <div className="app-shell">
        <SharedTopbar title="Realtime Chat" icon="💬" />
        <ServersPage onOpenServer={openServer} />
      </div>
    );
  }

  if (view === "friends") {
    return (
      <div className="app-shell">
        <SharedTopbar title="Friends & DM" icon="👥" />
        <FriendsPage onOpenDM={openDM} />
      </div>
    );
  }

  if (view === "dm") {
    return (
      <div className="app-shell">
        <SharedTopbar title={`DM — ${dmFriendUsername}`} icon="💬" />
        <DMPage
          friendUserId={dmFriendId}
          friendUsername={dmFriendUsername}
          onBack={goFriends}
        />
      </div>
    );
  }

  // serverDetail
  return (
    <div className="app-shell">
      <SharedTopbar title="Server Detail" icon="🧩" />
      <ServerDetailPage serverId={selectedServerId} onBack={goServers} />
    </div>
  );
}
