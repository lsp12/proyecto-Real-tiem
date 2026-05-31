export interface IJwtPayload {
  user_id: string;
  username: string;
}

export interface IAuthResponse {
  token: string;
  user: {
    id: string;
    username: string;
  };
}

export interface IMessageResponse {
  id: string;
  username: string;
  content: string;
  created_at: string;
}

export interface IOnlineUser {
  username: string;
  socket_id: string;
}
