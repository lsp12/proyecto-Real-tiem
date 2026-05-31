import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { auth_service } from "../services/api.service.js";
import { useGeneralStore } from "../store/generalStore.js";
import type { IApiError } from "../types/index.js";
import { AxiosError } from "axios";

interface LoginPageProps {
  on_switch_to_register: () => void;
}

export function LoginPage({ on_switch_to_register }: LoginPageProps) {
  const [username, set_username] = useState("");
  const [password, set_password] = useState("");
  const [error_msg, set_error_msg] = useState("");

  const { setAuth, connectChatSocket } = useGeneralStore();

  const login_mutation = useMutation({
    mutationFn: () => auth_service.login(username, password),
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      connectChatSocket(data.token);
    },
    onError: (err: AxiosError<IApiError>) => {
      set_error_msg(err.response?.data?.error || "login failed. please try again.");
    },
  });

  const handle_submit = (e: React.FormEvent) => {
    e.preventDefault();
    set_error_msg("");
    if (!username.trim() || !password) {
      set_error_msg("please fill in all fields.");
      return;
    }
    login_mutation.mutate();
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="logo-text">PulseChat</span>
        </div>

        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to your account to continue</p>

        <form className="auth-form" onSubmit={handle_submit}>
          <div className="form-group">
            <label htmlFor="login-username" className="form-label">Username</label>
            <input
              id="login-username"
              type="text"
              className="form-input"
              placeholder="your_username"
              value={username}
              onChange={(e) => set_username(e.target.value.toLowerCase())}
              autoComplete="username"
              disabled={login_mutation.isPending}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => set_password(e.target.value)}
              autoComplete="current-password"
              disabled={login_mutation.isPending}
            />
          </div>

          {error_msg && (
            <div className="form-error" role="alert">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {error_msg}
            </div>
          )}

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary"
            disabled={login_mutation.isPending}
          >
            {login_mutation.isPending ? (
              <span className="btn-loading">
                <span className="spinner" />
                Signing in...
              </span>
            ) : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <button className="auth-link" onClick={on_switch_to_register}>
            Create one
          </button>
        </p>

        <p className="data-notice">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Messages and accounts are automatically deleted after 30 days.
        </p>
      </div>
    </div>
  );
}
