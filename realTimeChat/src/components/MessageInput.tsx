import { useState, useRef, useEffect } from "react";
import { useGeneralStore } from "../store/generalStore.js";

interface MessageInputProps {
  disabled?: boolean;
}

export function MessageInput({ disabled }: MessageInputProps) {
  const [content, set_content] = useState("");
  const [is_typing_sent, set_is_typing_sent] = useState(false);
  const typing_timeout_ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textarea_ref = useRef<HTMLTextAreaElement>(null);
  const { socket } = useGeneralStore();

  const send_typing = (typing: boolean) => {
    if (socket?.connected) {
      socket.emit("chat:typing", typing);
    }
  };

  const handle_change = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    set_content(e.target.value);

    if (!is_typing_sent) {
      send_typing(true);
      set_is_typing_sent(true);
    }

    if (typing_timeout_ref.current) {
      clearTimeout(typing_timeout_ref.current);
    }

    typing_timeout_ref.current = setTimeout(() => {
      send_typing(false);
      set_is_typing_sent(false);
    }, 2000);
  };

  const handle_send = () => {
    const trimmed = content.trim();
    if (!trimmed || !socket?.connected) return;

    socket.emit("chat:message", { content: trimmed });
    set_content("");

    send_typing(false);
    set_is_typing_sent(false);
    if (typing_timeout_ref.current) {
      clearTimeout(typing_timeout_ref.current);
    }

    // Reset textarea height
    if (textarea_ref.current) {
      textarea_ref.current.style.height = "auto";
    }
  };

  const handle_key_down = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handle_send();
    }
  };

  // Auto-resize textarea
  const handle_input = () => {
    if (textarea_ref.current) {
      textarea_ref.current.style.height = "auto";
      textarea_ref.current.style.height = `${Math.min(textarea_ref.current.scrollHeight, 120)}px`;
    }
  };

  useEffect(() => {
    return () => {
      if (typing_timeout_ref.current) {
        clearTimeout(typing_timeout_ref.current);
      }
    };
  }, []);

  return (
    <div className="message-input-area">
      <div className="message-input-wrapper">
        <textarea
          ref={textarea_ref}
          id="message-input"
          className="message-input"
          placeholder="Message #global..."
          value={content}
          onChange={handle_change}
          onKeyDown={handle_key_down}
          onInput={handle_input}
          disabled={disabled}
          rows={1}
          maxLength={2000}
        />
        <button
          id="message-send-btn"
          className={`send-btn ${content.trim() ? "send-btn--active" : ""}`}
          onClick={handle_send}
          disabled={!content.trim() || disabled}
          aria-label="Send message"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
      <p className="input-hint">Press <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for new line</p>
    </div>
  );
}
