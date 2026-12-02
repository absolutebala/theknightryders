"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { normalizePhone } from "@/lib/phone";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [reason, setReason] = useState("");
  const [phone, setPhone] = useState("");
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  // Set when someone is already signed in but has not given their phone / reason yet.
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      const user = data.user;
      if (!user) return;
      // Existing members have nothing to complete here.
      const { data: member } = await supabase.from("members").select("id").eq("user_id", user.id).maybeSingle();
      if (member) {
        router.replace("/members");
        return;
      }
      setCompleting(true);
      setName(user.user_metadata?.full_name ?? "");
      setEmail(user.email ?? "");
      setError("Please complete your details (mobile number and why you want to join) to finish signing up.");
    });
  }, []);

  // Shared check for every sign-up route. Scrolls up and shows the message when something is missing.
  function validateDetails(): string | null {
    if (!reason.trim()) return "Please tell us why you want to join the club.";
    if (!phone.trim()) return "Please enter your mobile number.";
    if (!normalizePhone(phone)) return "Please enter a valid mobile number (10 digits, or with country code).";
    return null;
  }
  function fail(msg: string) {
    setError(msg);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleComplete(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const msg = validateDetails();
    if (msg) return fail(msg);
    setLoading(true);
    const supabase = createClient();
    const { error: saveErr } = await supabase.rpc("save_signup_info", { p_phone: normalizePhone(phone), p_reason: reason.trim() });
    await supabase.rpc("save_join_reason", { p_reason: reason.trim() });
    setLoading(false);
    if (saveErr) return fail(saveErr.message);
    router.push("/members");
    router.refresh();
  }
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogleSignup() {
    setError(null);
    const msg = validateDetails();
    if (msg) return fail(msg);
    setGoogleLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/members&reason=${encodeURIComponent(reason.trim().slice(0, 1500))}&phone=${encodeURIComponent(normalizePhone(phone) ?? "")}`,
      },
    });

    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const msg = validateDetails();
    if (msg) return fail(msg);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name, join_reason: reason.trim(), phone: normalizePhone(phone) },
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess(true);
  }

  if (success) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <h1>Check your inbox</h1>
          <p className="sub">
            We&apos;ve sent a confirmation link to {email}. Confirm your
            email, then log in.
          </p>
          <a className="btn btn-amber auth-submit" href="/login">
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card" ref={topRef}>
        <h1>Join the Club</h1>
        <p className="sub">Create your Knight Ryders member account.</p>

        {error && <div className="auth-error">{error}</div>}

        <div className="field">
          <label htmlFor="reason">Why do you want to join the club? *</label>
          <textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            maxLength={1500}
            placeholder="Tell us a bit about yourself and your riding"
            style={{ width: "100%", padding: "11px 14px", border: "1.5px solid #c7d3cf", borderRadius: 8, fontSize: 15, fontFamily: "inherit", resize: "vertical" }}
          />
        </div>

        <div className="field">
          <label htmlFor="phone">Mobile number (WhatsApp) *</label>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 98765 43210"
          />
        </div>


        {completing ? (
          <form onSubmit={handleComplete}>
            <p style={{ fontSize: 14, color: "var(--grey)", marginBottom: 14 }}>
              Signed in as <b>{email}</b>
            </p>
            <button type="submit" className="btn btn-amber auth-submit" disabled={loading}>
              {loading ? "Saving…" : "Submit for approval"}
            </button>
          </form>
        ) : (
          <>
        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={googleLoading}
          className="btn auth-submit"
          style={{
            background: "#ffffff",
            color: "#3a4a4f",
            border: "1.5px solid #c7d3cf",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            marginBottom: 22,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62z"
            />
            <path
              fill="#34A853"
              d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18z"
            />
            <path
              fill="#FBBC05"
              d="M3.96 10.71A5.4 5.4 0 0 1 3.68 9c0-.59.1-1.17.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.04l3-2.33z"
            />
            <path
              fill="#EA4335"
              d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58z"
            />
          </svg>
          {googleLoading ? "Redirecting…" : "Continue with Google"}
        </button>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            margin: "0 0 20px",
            color: "var(--grey)",
            fontSize: 12.5,
            textTransform: "uppercase",
            letterSpacing: ".05em",
          }}
        >
          <span style={{ flex: 1, height: 1, background: "#c7d3cf" }} />
          or
          <span style={{ flex: 1, height: 1, background: "#c7d3cf" }} />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-amber auth-submit"
            disabled={loading}
          >
            {loading ? "Creating account…" : "Sign Up"}
          </button>
        </form>
          </>
        )}

        <div className="auth-footer">
          Already a member? <a href="/login">Log in</a>
        </div>
      </div>
    </div>
  );
}
