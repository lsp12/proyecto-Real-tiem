import { useGeneralStore } from "../store/generalStore.js";
import { Avatar } from "./Avatar.js";

interface SidebarProps {
  is_mobile_open: boolean;
  on_close: () => void;
}

export function Sidebar({ is_mobile_open, on_close }: SidebarProps) {
  const { user, online_users, clearAuth } = useGeneralStore();

  const handle_logout = () => {
    clearAuth();
  };

  return (
    <>
      {/* Mobile overlay */}
      {is_mobile_open && (
        <div className="sidebar-overlay" onClick={on_close} aria-hidden="true" />
      )}

      <aside className={`sidebar ${is_mobile_open ? "sidebar--open" : ""}`} aria-label="Sidebar">
        {/* Logo */}
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon logo-icon--small">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="sidebar-logo-text">PulseChat</span>
          </div>
          <button className="sidebar-close-btn" onClick={on_close} aria-label="Close sidebar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Channel */}
        <div className="sidebar-section">
          <h2 className="sidebar-section-title">Channel</h2>
          <div className="channel-item channel-item--active">
            <span className="channel-hash">#</span>
            <span>global</span>
          </div>
        </div>

        {/* Online users */}
        <div className="sidebar-section sidebar-section--grow">
          <h2 className="sidebar-section-title">
            Online
            <span className="online-badge">{online_users.length}</span>
          </h2>
          <ul className="online-users-list" aria-label="Online users">
            {online_users.map((online_user) => (
              <li key={online_user.socket_id} className="online-user-item">
                <div className="online-indicator" aria-hidden="true" />
                <Avatar username={online_user.username} size="sm" />
                <span className="online-user-name">
                  {online_user.username}
                  {online_user.username === user?.username && (
                    <span className="you-badge">you</span>
                  )}
                </span>
              </li>
            ))}
            {online_users.length === 0 && (
              <li className="online-empty">No one online yet</li>
            )}
          </ul>
        </div>

        {/* User profile */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <Avatar username={user?.username || "?"} size="sm" />
            <div className="sidebar-user-info">
              <span className="sidebar-username">{user?.username}</span>
              <span className="sidebar-user-status">
                <span className="status-dot" aria-hidden="true" />
                Online
              </span>
            </div>
            <button
              id="logout-btn"
              className="logout-btn"
              onClick={handle_logout}
              aria-label="Logout"
              title="Logout"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
          <p className="sidebar-data-notice">
            Data deleted after 30 days
          </p>
        </div>
      </aside>
    </>
  );
}
