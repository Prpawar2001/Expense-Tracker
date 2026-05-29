"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Stage = "email" | "otp";

export default function SignInPage() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function sendOtp() {
    setError(null);
    setLoading(true);
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    setLoading(false);
    if (error) setError(error.message);
    else setStage("otp");
  }

  async function verifyOtp() {
    setError(null);
    setLoading(true);
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.auth.verifyOtp({ email, token: otp, type: "email" });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/groups");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-3xl font-bold text-brand-600">Sign in to Tabby</h1>
      <p className="mt-1 text-sm text-gray-600">
        We&apos;ll email you a one-time code. No passwords.
      </p>

      {stage === "email" && (
        <div className="mt-8 space-y-3">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoFocus
          />
          <Button onClick={sendOtp} disabled={!email || loading} className="w-full">
            {loading ? "Sending…" : "Send code"}
          </Button>
        </div>
      )}

      {stage === "otp" && (
        <div className="mt-8 space-y-3">
          <p className="text-sm text-gray-600">
            We sent a code to <span className="font-medium">{email}</span>
          </p>
          <Input
            inputMode="numeric"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="6-digit code"
            autoFocus
          />
          <Button onClick={verifyOtp} disabled={otp.length < 6 || loading} className="w-full">
            {loading ? "Verifying…" : "Verify and continue"}
          </Button>
          <Button variant="ghost" onClick={() => setStage("email")} className="w-full">
            Use a different email
          </Button>
        </div>
      )}

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
    </main>
  );
}
