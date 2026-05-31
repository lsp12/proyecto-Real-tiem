import type { IMessage } from "../types/index.js";
import { Avatar } from "./Avatar.js";

interface MessageBubbleProps {
  message: IMessage;
  is_own: boolean;
  show_avatar: boolean;
}

function format_time(date_string: string): string {
  const date = new Date(date_string);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function MessageBubble({ message, is_own, show_avatar }: MessageBubbleProps) {
  return (
    <div className={`message-row ${is_own ? "message-row--own" : "message-row--other"}`}>
      {!is_own && (
        <div className="message-avatar-col">
          {show_avatar ? <Avatar username={message.username} size="sm" /> : <div className="avatar-spacer" />}
        </div>
      )}

      <div className="message-content">
        {show_avatar && !is_own && (
          <span className="message-username">{message.username}</span>
        )}
        <div className={`message-bubble ${is_own ? "message-bubble--own" : "message-bubble--other"}`}>
          <p className="message-text">{message.content}</p>
        </div>
        <span className="message-time">{format_time(message.created_at)}</span>
      </div>

      {is_own && (
        <div className="message-avatar-col">
          {show_avatar ? <Avatar username={message.username} size="sm" /> : <div className="avatar-spacer" />}
        </div>
      )}
    </div>
  );
}
