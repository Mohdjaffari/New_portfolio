import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderKanban,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import "./LoginForm.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LoginForm({
  onSubmit,
  pending = false,
  error = "",
  notice = "",
  onClearError,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  function validate() {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!onSubmit || pending) return;
    if (!validate()) return;
    onSubmit({ email: email.trim(), password });
  }

  function handleCapsLock(event) {
    if (typeof event.getModifierState === "function") {
      setCapsLockOn(event.getModifierState("CapsLock"));
    }
  }

  return (
    <section className="inbox-signin-panel" aria-labelledby="login-heading">
      <div className="inbox-signin-intro">
        <span className="inbox-signin-icon" aria-hidden="true">
          <ShieldCheck size={24} />
        </span>
        <span className="aw-kicker">Protected workspace</span>
        <h2>Portfolio Studio</h2>
        <p>
          Manage your portfolio projects, published articles, profile details, and
          client inquiries from one secure dashboard.
        </p>

        <ul className="inbox-signin-features" aria-label="Workspace modules">
          <li>
            <FolderKanban size={16} aria-hidden="true" />
            <span>Projects &amp; case studies</span>
          </li>
          <li>
            <BookOpen size={16} aria-hidden="true" />
            <span>Blog posts &amp; comments</span>
          </li>
          <li>
            <Mail size={16} aria-hidden="true" />
            <span>Contact inbox &amp; leads</span>
          </li>
        </ul>

        <div className="inbox-signin-security">
          <LockKeyhole size={14} aria-hidden="true" />
          <span>Protected by HTTP-only session cookies</span>
        </div>
      </div>

      <form className="inbox-signin" onSubmit={handleSubmit} noValidate>
        <div className="inbox-signin-form-heading">
          <h3 id="login-heading">Admin sign in</h3>
          <p>Enter your account credentials to continue to your workspace.</p>
        </div>

        {notice && !error && (
          <p className="inbox-signin-notice" role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{notice}</span>
          </p>
        )}

        {error && (
          <p className="inbox-signin-error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        <div className="inbox-field-group">
          <label htmlFor="inbox-email">Email address</label>
          <div
            className={`inbox-signin-field${fieldErrors.email ? " has-error" : ""}`}
          >
            <Mail size={17} aria-hidden="true" />
            <input
              id="inbox-email"
              name="email"
              type="email"
              autoFocus
              required
              autoComplete="email"
              inputMode="email"
              placeholder="admin@example.com"
              value={email}
              disabled={pending}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "inbox-email-error" : undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: "" }));
                }
                if (error) onClearError?.();
              }}
            />
          </div>
          {fieldErrors.email && (
            <span className="inbox-field-error" id="inbox-email-error" role="alert">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="inbox-field-group">
          <label htmlFor="inbox-password">Password</label>
          <div
            className={`inbox-signin-field${fieldErrors.password ? " has-error" : ""}`}
          >
            <LockKeyhole size={17} aria-hidden="true" />
            <input
              id="inbox-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              disabled={pending}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password
                  ? "inbox-password-error"
                  : capsLockOn
                    ? "inbox-capslock-hint"
                    : undefined
              }
              onKeyDown={handleCapsLock}
              onKeyUp={handleCapsLock}
              onBlur={() => setCapsLockOn(false)}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: "" }));
                }
                if (error) onClearError?.();
              }}
            />
            <button
              type="button"
              className="inbox-password-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              disabled={pending}
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {fieldErrors.password && (
            <span className="inbox-field-error" id="inbox-password-error" role="alert">
              {fieldErrors.password}
            </span>
          )}
          {!fieldErrors.password && capsLockOn && (
            <span className="inbox-capslock-hint" id="inbox-capslock-hint" role="status">
              Caps Lock is on
            </span>
          )}
        </div>

        <button
          type="submit"
          className="aw-button aw-primary inbox-signin-submit"
          disabled={pending || !onSubmit}
        >
          {pending ? (
            <>
              <Loader2 size={16} className="inbox-submit-spinner" aria-hidden="true" />
              <span>Signing in…</span>
            </>
          ) : (
            <>
              <span>Sign in to workspace</span>
              <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
        </button>

        {!onSubmit && (
          <p className="inbox-signin-unavailable">
            Sign-in is currently unavailable.
          </p>
        )}
      </form>
    </section>
  );
}
