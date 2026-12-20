"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Mail,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  FieldError,
  FormBanner,
  helpClass,
  inputClass,
  labelClass,
} from "@/components/ui/form";
import { SUPABASE_SETUP_MESSAGE } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type Provider = "google" | "github";
type AuthMode = "password" | "signup" | "magic";

export type EnabledAuthProviders = {
  email: boolean;
  google: boolean;
  github: boolean;
  disableSignup: boolean;
};

function describeInitialError(
  code: string | undefined,
  message: string | undefined,
): string | null {
  if (message && message.trim()) return message.trim();
  if (!code || code === "config") return null;
  if (code === "oauth") {
    return "That sign-in was cancelled or refused by the provider. Please try again.";
  }
  if (code === "link") {
    return "That sign-in link is invalid or has expired. Sign in with your password or request a new link below.";
  }
  return "We could not complete that sign-in. Please try again.";
}

function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Incorrect email or password. Double-check your details or switch to Create account.";
  }
  if (lower.includes("email not confirmed")) {
    return "Your email address is not confirmed yet. Check your inbox for the confirmation link or 6-digit code.";
  }
  if (lower.includes("already registered") || lower.includes("already exists")) {
    return "An account with that email already exists. Switch to Sign in instead.";
  }
  if (lower.includes("rate") || lower.includes("too many") || lower.includes("limit")) {
    return "Email sending rate limit reached for now. Wait a few minutes, or sign in with your email and password.";
  }
  if (lower.includes("not enabled") || lower.includes("provider")) {
    return "That sign-in method is not switched on in Supabase yet. Use email & password instead.";
  }
  if (lower.includes("redirect") || lower.includes("url")) {
    return "This site address is not on the Supabase redirect list yet. Add /auth/callback in Supabase Auth URL settings.";
  }
  if (lower.includes("password")) {
    return message;
  }
  return message || "We could not complete that sign-in. Please try again.";
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignInForm({
  configured,
  nextPath,
  initialErrorCode,
  initialErrorMessage,
  enabledProviders = {
    email: true,
    google: false,
    github: false,
    disableSignup: false,
  },
}: {
  configured: boolean;
  nextPath: string;
  initialErrorCode?: string;
  initialErrorMessage?: string;
  enabledProviders?: EnabledAuthProviders;
}) {
  const [mode, setMode] = useState<AuthMode>("password");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpVerifyType, setOtpVerifyType] = useState<"signup" | "email" | null>(
    null,
  );
  const [needsEmailConfirm, setNeedsEmailConfirm] = useState(false);

  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  const [status, setStatus] = useState<{
    tone: "error" | "success" | "info";
    text: string;
  } | null>(() => {
    const text = describeInitialError(initialErrorCode, initialErrorMessage);
    return text ? { tone: "error", text } : null;
  });
  const [pending, setPending] = useState<string | null>(null);

  const hasOAuth = enabledProviders.google || enabledProviders.github;

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setNameError(null);
    setEmailError(null);
    setPasswordError(null);
    setOtpError(null);
    setStatus(null);
    setOtpVerifyType(null);
    setNeedsEmailConfirm(false);
  }

  function validateEmailField(): string | null {
    const value = email.trim();
    if (!EMAIL_REGEX.test(value)) {
      setEmailError("Enter a valid email address, like sam@example.com.");
      return null;
    }
    setEmailError(null);
    return value;
  }

  async function handleOAuth(provider: Provider) {
    if (!configured || pending) return;
    setStatus(null);
    setPending(provider);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo },
      });
      if (error) {
        setStatus({ tone: "error", text: friendlyAuthError(error.message) });
        setPending(null);
      }
    } catch (error) {
      setStatus({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Sign-in is not connected yet. Add your Supabase keys and restart the app.",
      });
      setPending(null);
    }
  }

  async function handlePasswordSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured || pending) return;

    const cleanEmail = validateEmailField();
    if (!cleanEmail) return;
    if (password.length < 6) {
      setPasswordError("Enter your password (at least 6 characters).");
      return;
    }
    setPasswordError(null);
    setNeedsEmailConfirm(false);
    setStatus(null);
    setPending("password");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) {
        if (error.message.toLowerCase().includes("email not confirmed")) {
          setNeedsEmailConfirm(true);
          setOtpVerifyType("signup");
        }
        setStatus({ tone: "error", text: friendlyAuthError(error.message) });
        setPending(null);
        return;
      }
      window.location.assign(nextPath);
    } catch (error) {
      setStatus({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not sign in. Check your internet connection and try again.",
      });
      setPending(null);
    }
  }

  async function handleSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured || pending) return;

    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      setNameError("Enter your name (at least 2 characters).");
      return;
    }
    setNameError(null);

    const cleanEmail = validateEmailField();
    if (!cleanEmail) return;

    if (password.length < 6) {
      setPasswordError("Choose a password with at least 6 characters.");
      return;
    }
    setPasswordError(null);
    setStatus(null);
    setPending("signup");

    try {
      const supabase = createClient();
      const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo,
          data: { full_name: cleanName },
        },
      });
      if (error) {
        setStatus({ tone: "error", text: friendlyAuthError(error.message) });
        setPending(null);
        return;
      }
      if (data.session) {
        window.location.assign(nextPath);
        return;
      }
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setOtpVerifyType("signup");
        setNeedsEmailConfirm(true);
        setStatus({
          tone: "info",
          text: `An account for ${cleanEmail} already exists, so no new signup email was sent. Sign in with your password, or click Resend confirmation if you haven't confirmed it yet.`,
        });
        return;
      }
      // Email confirmation required by Supabase project settings.
      setOtpVerifyType("signup");
      setNeedsEmailConfirm(true);
      setStatus({
        tone: "success",
        text: `Confirmation link sent to ${cleanEmail}. Check your inbox (and Spam/Junk) and click the link to confirm. Supabase's default email sends a link rather than a 6-digit code.`,
      });
    } catch (error) {
      setStatus({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not create your account. Please try again.",
      });
    } finally {
      setPending(null);
    }
  }

  async function handleMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured || pending) return;

    const cleanEmail = validateEmailField();
    if (!cleanEmail) return;

    setStatus(null);
    setPending("magic");
    try {
      const supabase = createClient();
      const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: { emailRedirectTo, shouldCreateUser: true },
      });
      if (error) {
        setStatus({ tone: "error", text: friendlyAuthError(error.message) });
      } else {
        setOtpVerifyType("email");
        setStatus({
          tone: "success",
          text: `Check your inbox (and Spam/Junk). We sent a sign-in link to ${cleanEmail}.`,
        });
      }
    } catch (error) {
      setStatus({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not send a sign-in link right now.",
      });
    } finally {
      setPending(null);
    }
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured || pending || !otpVerifyType) return;

    const cleanEmail = validateEmailField();
    if (!cleanEmail) return;
    const token = otpCode.trim();
    if (!/^\d{6,8}$/.test(token)) {
      setOtpError("Enter the 6-digit code from your email.");
      return;
    }

    setOtpError(null);
    setStatus(null);
    setPending("otp");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token,
        type: otpVerifyType,
      });
      if (error) {
        setStatus({ tone: "error", text: friendlyAuthError(error.message) });
        setPending(null);
        return;
      }
      window.location.assign(nextPath);
    } catch (error) {
      setStatus({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not verify that code. Please try again.",
      });
      setPending(null);
    }
  }

  async function handleResendConfirmation() {
    if (!configured || pending) return;
    const cleanEmail = validateEmailField();
    if (!cleanEmail) return;

    setStatus(null);
    setPending("resend");
    try {
      const supabase = createClient();
      const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: cleanEmail,
        options: { emailRedirectTo },
      });
      if (error) {
        setStatus({ tone: "error", text: friendlyAuthError(error.message) });
      } else {
        setStatus({
          tone: "success",
          text: `Confirmation email re-sent to ${cleanEmail}.`,
        });
      }
    } catch (error) {
      setStatus({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not resend confirmation email.",
      });
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="w-full">
      {!configured ? (
        <FormBanner tone="info" className="mb-6">
          <p className="font-semibold text-ink">Connect Supabase to turn on sign-in</p>
          <p className="mt-1 text-muted">{SUPABASE_SETUP_MESSAGE}</p>
        </FormBanner>
      ) : null}

      {status ? (
        <FormBanner tone={status.tone} className="mb-5">
          {status.text}
        </FormBanner>
      ) : null}

      {/* Material 3 Segmented Mode Switcher */}
      <div
        role="tablist"
        aria-label="Sign in method"
        className="mb-5 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-paper p-1"
      >
        {[
          { id: "password" as const, label: "Sign in" },
          ...(!enabledProviders.disableSignup
            ? [{ id: "signup" as const, label: "Create account" }]
            : []),
          { id: "magic" as const, label: "Magic link" },
        ].map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchMode(tab.id)}
              className={cn(
                "android-press min-h-10 rounded-xl px-2 text-xs font-semibold transition-colors sm:text-sm",
                active
                  ? "bg-cream text-ink shadow-sm ring-1 ring-line"
                  : "text-muted hover:text-ink",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {mode === "password" ? (
        <form onSubmit={handlePasswordSignIn} noValidate className="space-y-4">
          <div>
            <label htmlFor="signin-email" className={labelClass}>
              Email address
            </label>
            <input
              id="signin-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="sam@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={!configured || pending !== null}
              aria-invalid={emailError ? "true" : undefined}
              aria-describedby={emailError ? "signin-email-error" : undefined}
              className={inputClass}
            />
            <FieldError id="signin-email-error" message={emailError ?? undefined} />
          </div>

          <div>
            <label htmlFor="signin-password" className={labelClass}>
              Password
            </label>
            <div className="relative">
              <input
                id="signin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={!configured || pending !== null}
                aria-invalid={passwordError ? "true" : undefined}
                aria-describedby={
                  passwordError ? "signin-password-error" : undefined
                }
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-ink/5 hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <FieldError
              id="signin-password-error"
              message={passwordError ?? undefined}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={!configured || pending !== null}
          >
            {pending === "password" ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <KeyRound className="size-4" aria-hidden="true" />
            )}
            {pending === "password" ? "Signing in…" : "Sign in"}
          </Button>

          {needsEmailConfirm ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-cream px-4 py-3 text-xs text-muted">
              <span>Need a new confirmation email?</span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={pending !== null}
                onClick={handleResendConfirmation}
              >
                {pending === "resend" ? "Sending…" : "Resend link"}
              </Button>
            </div>
          ) : null}
        </form>
      ) : null}

      {mode === "signup" ? (
        <form onSubmit={handleSignUp} noValidate className="space-y-4">
          <div>
            <label htmlFor="signup-name" className={labelClass}>
              Your name
            </label>
            <input
              id="signup-name"
              name="fullName"
              type="text"
              autoComplete="name"
              maxLength={80}
              placeholder="Sam Okafor"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              disabled={!configured || pending !== null}
              aria-invalid={nameError ? "true" : undefined}
              aria-describedby={nameError ? "signup-name-error" : undefined}
              className={inputClass}
            />
            <FieldError id="signup-name-error" message={nameError ?? undefined} />
          </div>

          <div>
            <label htmlFor="signup-email" className={labelClass}>
              Email address
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="sam@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={!configured || pending !== null}
              aria-invalid={emailError ? "true" : undefined}
              aria-describedby={emailError ? "signup-email-error" : undefined}
              className={inputClass}
            />
            <FieldError id="signup-email-error" message={emailError ?? undefined} />
          </div>

          <div>
            <label htmlFor="signup-password" className={labelClass}>
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={!configured || pending !== null}
                aria-invalid={passwordError ? "true" : undefined}
                aria-describedby={
                  passwordError ? "signup-password-error" : "signup-password-help"
                }
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-ink/5 hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <p id="signup-password-help" className={helpClass}>
              Minimum 6 characters.
            </p>
            <FieldError
              id="signup-password-error"
              message={passwordError ?? undefined}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            variant="clay"
            className="w-full"
            disabled={!configured || pending !== null}
          >
            {pending === "signup" ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="size-4" aria-hidden="true" />
            )}
            {pending === "signup" ? "Creating account…" : "Create volunteer account"}
          </Button>
        </form>
      ) : null}

      {mode === "magic" ? (
        <form onSubmit={handleMagicLink} noValidate className="space-y-4">
          <div>
            <label htmlFor="magic-email" className={labelClass}>
              Email address
            </label>
            <input
              id="magic-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="sam@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={!configured || pending !== null}
              aria-invalid={emailError ? "true" : undefined}
              aria-describedby={emailError ? "magic-email-error" : "magic-email-help"}
              className={inputClass}
            />
            <FieldError id="magic-email-error" message={emailError ?? undefined} />
            <p id="magic-email-help" className={helpClass}>
              We&apos;ll email you a one-time sign-in link and code.
            </p>
          </div>

          <Button
            type="submit"
            size="lg"
            variant="clay"
            disabled={!configured || pending !== null}
            className="w-full"
          >
            {pending === "magic" ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Mail className="size-4" aria-hidden="true" />
            )}
            {otpVerifyType === "email" ? "Resend sign-in link" : "Email me a sign-in link"}
          </Button>
        </form>
      ) : null}

      {/* Optional 6-digit OTP verification + resend/sign-in helpers */}
      {otpVerifyType ? (
        <form
          onSubmit={handleVerifyOtp}
          noValidate
          className="mt-5 rounded-2xl border border-line bg-cream p-4"
        >
          <label htmlFor="otp-code" className={labelClass}>
            6-digit code{" "}
            <span className="font-normal text-muted">(if shown in your email)</span>
          </label>
          <div className="flex gap-2">
            <input
              id="otp-code"
              name="token"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              placeholder="123456"
              value={otpCode}
              onChange={(event) => setOtpCode(event.target.value)}
              disabled={pending !== null}
              aria-invalid={otpError ? "true" : undefined}
              aria-describedby={otpError ? "otp-code-error" : "otp-code-help"}
              className={inputClass}
            />
            <Button type="submit" disabled={pending !== null}>
              {pending === "otp" ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              Verify
            </Button>
          </div>
          <p id="otp-code-help" className={helpClass}>
            Default Supabase emails include a confirmation link instead of a
            code. Supabase&apos;s built-in email limit is 2 emails/hour.
          </p>
          <FieldError id="otp-code-error" message={otpError ?? undefined} />
          {otpVerifyType === "signup" ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={pending !== null}
                onClick={handleResendConfirmation}
              >
                {pending === "resend" ? "Sending…" : "Resend confirmation email"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => switchMode("password")}
              >
                Go to Sign in
              </Button>
            </div>
          ) : null}
        </form>
      ) : null}

      {hasOAuth ? (
        <>
          <div className="my-6 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              or continue with
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="grid gap-3">
            {enabledProviders.google ? (
              <Button
                variant="secondary"
                size="lg"
                className="w-full justify-center"
                disabled={!configured || pending !== null}
                onClick={() => handleOAuth("google")}
              >
                {pending === "google" ? (
                  <LoaderCircle className="size-4.5 animate-spin" aria-hidden="true" />
                ) : (
                  <GoogleMark />
                )}
                Continue with Google
              </Button>
            ) : null}

            {enabledProviders.github ? (
              <Button
                variant="secondary"
                size="lg"
                className="w-full justify-center"
                disabled={!configured || pending !== null}
                onClick={() => handleOAuth("github")}
              >
                {pending === "github" ? (
                  <LoaderCircle className="size-4.5 animate-spin" aria-hidden="true" />
                ) : (
                  <GithubMark />
                )}
                Continue with GitHub
              </Button>
            ) : null}
          </div>
        </>
      ) : null}

      <p className="mt-7 border-t border-line pt-5 text-xs leading-relaxed text-muted">
        Every volunteer sees only their own tickets. An admin can see totals,
        never your ticket details.
      </p>
    </div>
  );
}

function GithubMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4.5"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
    </svg>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3.01c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27a7.2 7.2 0 0 1 0-4.54v-3.1H1.29a12 12 0 0 0 0 10.74l3.98-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.29 6.63l3.98 3.1C6.22 6.88 8.87 4.77 12 4.77Z"
      />
    </svg>
  );
}
