import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useGeneralStore } from "../store/generalStore.js";
import { chat_service } from "../services/api.service.js";
import { MessageBubble } from "../components/MessageBubble.js";
import { MessageInput } from "../components/MessageInput.js";
import { Sidebar } from "../components/Sidebar.js";

export function ChatPage() {
  const { user, messages, setMessages, typing_users, is_socket_connected } = useGeneralStore();
  const bottom_ref = useRef<HTMLDivElement>(null);
  const [is_sidebar_open, set_is_sidebar_open] = useState(false);

  // Fetch initial messages
  const { isLoading } = useQuery({
    queryKey: ["messages"],
    queryFn: async () => {
      const data = await chat_service.getMessages();
      setMessages(data);
      return data;
    },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  // Auto-scroll on new messages
  useEffect(() => {
    bottom_ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing_users]);

  const typing_text = typing_users.length > 0
    ? typing_users.length === 1
      ? `${typing_users[0]} is typing...`
      : `${typing_users.slice(0, 2).join(", ")} are typing...`
    : null;

  return (
    <div className="chat-layout">
      <Sidebar
        is_mobile_open={is_sidebar_open}
        on_close={() => set_is_sidebar_open(false)}
      />

      <main className="chat-main">
        {/* Header */}
        <header className="chat-header">
          <div className="chat-header-left">
            <button
              className="menu-btn"
              onClick={() => set_is_sidebar_open(true)}
              aria-label="Open sidebar"
              id="open-sidebar-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
            <div className="chat-header-title">
              <span className="channel-hash channel-hash--header">#</span>
              <h1 className="channel-name">global</h1>
            </div>
          </div>
          <div className="chat-header-right">
            <div className={`connection-status ${is_socket_connected ? "connection-status--connected" : "connection-status--disconnected"}`}>
              <span className="connection-dot" aria-hidden="true" />
              <span>{is_socket_connected ? "Connected" : "Connecting..."}</span>
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="messages-area" role="log" aria-live="polite" aria-label="Chat messages">
          {isLoading ? (
            <div className="messages-loading">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="skeleton-message">
                  <div className="skeleton skeleton-avatar" />
                  <div className="skeleton-lines">
                    <div className="skeleton skeleton-name" />
                    <div className="skeleton skeleton-text" />
                  </div>
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="messages-empty">
              <div className="messages-empty-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p>No messages yet. Say hello! 👋</p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const prev_msg = messages[index - 1];
              const show_avatar = !prev_msg || prev_msg.username !== msg.username;
              return (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  is_own={msg.username === user?.username}
                  show_avatar={show_avatar}
                />
              );
            })
          )}

          {/* Typing indicator */}
          {typing_text && (
            <div className="typing-indicator" aria-live="polite" aria-atomic="true">
              <div className="typing-dots">
                <span />
                <span />
                <span />
              </div>
              <span className="typing-text">{typing_text}</span>
            </div>
          )}

          <div ref={bottom_ref} />
        </div>

        {/* Input */}
        <MessageInput disabled={!is_socket_connected} />
      </main>
    </div>
  );
}
