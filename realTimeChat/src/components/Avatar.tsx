interface AvatarProps {
  username: string;
  size?: "sm" | "md" | "lg";
}

const AVATAR_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#ef4444",
  "#f97316", "#eab308", "#22c55e", "#14b8a6",
  "#3b82f6", "#06b6d4",
];

function get_avatar_color(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function get_initials(username: string): string {
  return username.slice(0, 2).toUpperCase();
}

export function Avatar({ username, size = "md" }: AvatarProps) {
  const color = get_avatar_color(username);
  const initials = get_initials(username);

  return (
    <div
      className={`avatar avatar-${size}`}
      style={{ backgroundColor: color }}
      title={username}
      aria-label={`Avatar for ${username}`}
    >
      {initials}
    </div>
  );
}
