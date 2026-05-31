export interface IUser {
  id: string;
  username: string;
}

export interface IMessage {
  id: string;
  username: string;
  content: string;
  created_at: string;
}

export interface IOnlineUser {
  username: string;
  socket_id: string;
}

export interface ITypingEvent {
  username: string;
  is_typing: boolean;
}

export interface IAuthResponse {
  token: string;
  user: IUser;
}

export interface IApiError {
  error: string;
  details?: Record<string, string[]>;
}
