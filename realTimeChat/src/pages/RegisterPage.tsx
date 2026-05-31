import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { auth_service } from "../services/api.service.js";
import { useGeneralStore } from "../store/generalStore.js";
import type { IApiError } from "../types/index.js";
import { AxiosError } from "axios";

interface RegisterPageProps {
  on_switch_to_login: () => void;
}

export function RegisterPage({ on_switch_to_login }: RegisterPageProps) {
  const [username, set_username] = useState("");
  const [password, set_password] = useState("");
  const [confirm_password, set_confirm_password] = useState("");
  const [error_msg, set_error_msg] = useState("");

  const { setAuth, connectChatSocket } = useGeneralStore();

  const register_mutation = useMutation({
    mutationFn: () => auth_service.register(username, password, confirm_password),
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      connectChatSocket(data.token);
    },
    onError: (err: AxiosError<IApiError>) => {
      const details = err.response?.data?.details;
      if (details) {
        const first_error = Object.values(details)[0]?.[0];
        set_error_msg(first_error || "registration failed.");
      } else {
        set_error_msg(err.response?.data?.error || "registration failed. please try again.");
      }
    },
  });

  const handle_submit = (e: React.FormEvent) => {
    e.preventDefault();
    set_error_msg("");
    if (!username.trim() || !password || !confirm_password) {
      set_error_msg("please fill in all fields.");
      return;
    }
    if (password !== confirm_password) {
      set_error_msg("passwords do not match.");
      return;
    }
    register_mutation.mutate();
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

        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Join the conversation — no email required</p>

        <form className="auth-form" onSubmit={handle_submit}>
          <div className="form-group">
            <label htmlFor="register-username" className="form-label">Username</label>
            <input
              id="register-username"
              type="text"
              className="form-input"
              placeholder="your_username"
              value={username}
              onChange={(e) => set_username(e.target.value.toLowerCase())}
              autoComplete="username"
              disabled={register_mutation.isPending}
            />
            <span className="form-hint">Lowercase letters, numbers and underscores only</span>
          </div>

          <div className="form-group">
            <label htmlFor="register-password" className="form-label">Password</label>
            <input
              id="register-password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => set_password(e.target.value)}
              autoComplete="new-password"
              disabled={register_mutation.isPending}
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-confirm" className="form-label">Confirm password</label>
            <input
              id="register-confirm"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={confirm_password}
              onChange={(e) => set_confirm_password(e.target.value)}
              autoComplete="new-password"
              disabled={register_mutation.isPending}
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
            id="register-submit"
            type="submit"
            className="btn btn-primary"
            disabled={register_mutation.isPending}
          >
            {register_mutation.isPending ? (
              <span className="btn-loading">
                <span className="spinner" />
                Creating account...
              </span>
            ) : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <button className="auth-link" onClick={on_switch_to_login}>
            Sign in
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
