import React, { useEffect, useState } from "react";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ServersPage from "./pages/ServersPage";
import ServerDetailPage from "./pages/ServerDetailPage";
import { tokenStorage } from "./auth/tokenStorage";
import "./styles/app.css";

type View = "landing" | "auth" | "dashboard" | "servers" | "serverDetail";

export default function App() {
  const [view, setView] = useState<View>(
    tokenStorage.hasTokens() ? "dashboard" : "landing",
  );
  const [selectedServerId, setSelectedServerId] = useState<string>("");

  const goLanding = () => setView("landing");
  const goAuth = () => setView("auth");
  const goDashboard = () => setView("dashboard");
  const goServers = () => setView("servers");

  const openServer = (serverId: string) => {
    setSelectedServerId(serverId);
    setView("serverDetail");
  };

  const logout = () => {
    tokenStorage.clear();
    setSelectedServerId("");
    setView("landing");
  };

  // ✅ Guard đúng cách: nếu token bị clear (refresh fail) => tự quay về landing
  useEffect(() => {
    const protectedViews: View[] = ["dashboard", "servers", "serverDetail"];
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

  if (view === "servers") {
    const email = tokenStorage.getEmailFromAccessToken() ?? "(unknown email)";

    return (
      <div className="app-shell">
        <header className="app-topbar">
          <div className="app-topbar-inner">
            <div className="app-brand">
              <span className="app-brand-badge" aria-hidden="true">
                💬
              </span>
              <span>Realtime Chat • Phase 2</span>
            </div>

            <div className="app-actions">
              <button className="app-btn" onClick={goDashboard} type="button">
                Home
              </button>

              <span className="app-pill" title="Tài khoản đang đăng nhập">
                {email}
              </span>

              <button className="app-btn danger" onClick={logout} type="button">
                Logout
              </button>
            </div>
          </div>
        </header>

        <ServersPage onOpenServer={openServer} />
      </div>
    );
  }

  // serverDetail
  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div className="app-topbar-inner">
          <div className="app-brand">
            <span className="app-brand-badge" aria-hidden="true">
              🧩
            </span>
            <span>Server Detail</span>
          </div>
          <div className="app-actions">
            <button className="app-btn" onClick={goServers} type="button">
              Servers
            </button>
            <button className="app-btn danger" onClick={logout} type="button">
              Logout
            </button>
          </div>
        </div>
      </header>

      <ServerDetailPage serverId={selectedServerId} onBack={goServers} />
    </div>
  );
}
