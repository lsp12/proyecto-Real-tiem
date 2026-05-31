import { api_client } from "../lib/api-client.js";
import type { IAuthResponse, IMessage } from "../types/index.js";

export const auth_service = {
  async register(username: string, password: string, confirm_password: string): Promise<IAuthResponse> {
    const { data } = await api_client.post<IAuthResponse>("/api/auth/register", {
      username,
      password,
      confirm_password,
    });
    return data;
  },

  async login(username: string, password: string): Promise<IAuthResponse> {
    const { data } = await api_client.post<IAuthResponse>("/api/auth/login", {
      username,
      password,
    });
    return data;
  },

  async getMe(): Promise<{ id: string; username: string }> {
    const { data } = await api_client.get<{ id: string; username: string }>("/api/auth/me");
    return data;
  },
};

export const chat_service = {
  async getMessages(): Promise<IMessage[]> {
    const { data } = await api_client.get<IMessage[]>("/api/chat/messages");
    return data;
  },
};
