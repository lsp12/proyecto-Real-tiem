import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useGeneralStore } from "./store/generalStore.js";
import { LoginPage } from "./pages/LoginPage.js";
import { RegisterPage } from "./pages/RegisterPage.js";
import { ChatPage } from "./pages/ChatPage.js";
import { DBDownModal } from "./components/DBDownModal.js";

const query_client = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

type AuthView = "login" | "register";
type DbStatus = "checking" | "ok" | "down";

function AppContent() {
  const { is_authenticated, token, connectChatSocket } = useGeneralStore();
  const [auth_view, set_auth_view] = useState<AuthView>("login");
  const [db_status, set_db_status] = useState<DbStatus>("checking");

  // Check DB health on mount
  useEffect(() => {
    let cancelled = false;

    async function check_health() {
      try {
        const response = await fetch(`${API_URL}/health`, {
          signal: AbortSignal.timeout(10_000), // 10s timeout
        });
        const data = await response.json();

        if (cancelled) return;

        if (response.ok && data.status === "ok") {
          set_db_status("ok");
        } else {
          set_db_status("down");
        }
      } catch {
        if (!cancelled) set_db_status("down");
      }
    }

    check_health();

    return () => { cancelled = true; };
  }, []);

  // Reconnect socket if already authenticated (page refresh)
  useEffect(() => {
    if (is_authenticated && token && db_status === "ok") {
      connectChatSocket(token);
    }
  }, [db_status]);

  // Show modal if DB is down
  if (db_status === "down") {
    return <DBDownModal />;
  }

  // Show nothing while checking (avoids flicker)
  if (db_status === "checking") {
    return (
      <div className="app-loading" aria-label="Checking server status...">
        <div className="app-loading-spinner" />
      </div>
    );
  }

  if (!is_authenticated) {
    if (auth_view === "register") {
      return (
        <RegisterPage on_switch_to_login={() => set_auth_view("login")} />
      );
    }
    return (
      <LoginPage on_switch_to_register={() => set_auth_view("register")} />
    );
  }

  return <ChatPage />;
}

function App() {
  return (
    <QueryClientProvider client={query_client}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
