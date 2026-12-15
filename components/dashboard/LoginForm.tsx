"use client";

import { LOGIN_COPY } from "@/constants/dashboard";
import { useLoginForm } from "@/hooks/useLoginForm";
import type { LoginFormProps } from "@/types/dashboard";

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.8 21.8 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function LoginForm({ authHandler, onSuccess }: LoginFormProps) {
  const {
    email,
    password,
    showPassword,
    fieldErrors,
    error,
    info,
    loading,
    setEmail,
    setPassword,
    toggleShowPassword,
    handleSubmit,
    handleReset,
  } = useLoginForm(authHandler, onSuccess);

  return (
    <div className="loginwrap">
      <form className="sheet small" onSubmit={handleSubmit} noValidate>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logos/p11-white-t.png"
          alt="Piso 11"
          className="login-logo"
        />
        <h3>{LOGIN_COPY.title}</h3>
        <p style={{ margin: 0, color: "var(--muted)" }}>
          {LOGIN_COPY.subtitle}
        </p>

        <label className="fld" htmlFor="lmail">
          <span>{LOGIN_COPY.emailLabel}</span>
          <input
            id="lmail"
            type="email"
            autoComplete="username"
            required
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "lmail-err" : undefined}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {fieldErrors.email && (
            <span id="lmail-err" className="fld-err">
              {fieldErrors.email}
            </span>
          )}
        </label>

        <div className="fld">
          <label htmlFor="lpass">
            <span>{LOGIN_COPY.passwordLabel}</span>
          </label>
          <div className="pwd-wrap">
            <input
              id="lpass"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "lpass-err" : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="pwd-toggle"
              aria-label={
                showPassword
                  ? LOGIN_COPY.hidePasswordLabel
                  : LOGIN_COPY.showPasswordLabel
              }
              aria-pressed={showPassword}
              onClick={toggleShowPassword}
            >
              <EyeIcon visible={showPassword} />
            </button>
          </div>
          {fieldErrors.password && (
            <span id="lpass-err" className="fld-err">
              {fieldErrors.password}
            </span>
          )}
        </div>

        {error && (
          <div className="note bad" role="alert">
            {error}
          </div>
        )}
        {info && (
          <div className="note" role="status">
            {info}
          </div>
        )}

        <div className="actions">
          <button
            type="button"
            className="linkbtn spacer"
            onClick={handleReset}
            disabled={loading}
          >
            {LOGIN_COPY.resetLabel}
          </button>
          <button type="submit" className="btn pri" disabled={loading}>
            {loading ? LOGIN_COPY.submittingLabel : LOGIN_COPY.submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
