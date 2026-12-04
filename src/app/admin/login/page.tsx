"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock } from "lucide-react";
import { Button, Card, FormField, TextInput } from "@/components/ui";
import { loginAction } from "@/lib/actions/admin";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [rememberMe, setRememberMe] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await loginAction({ email, password, rememberMe });
      if (!res.ok) {
        setError(res.error.message);
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Check database connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-silver/50 bg-elevated text-silver">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <h1 className="font-mono text-lg font-semibold text-text">
              /admin
            </h1>
            <p className="text-xs text-text-2">
              Private portfolio CMS sign-in
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-silver/60 bg-surface-2 px-3.5 py-2.5 text-xs text-silver"
            >
              {error}
            </div>
          ) : null}

          <FormField id="login-email" label="Email" required>
            <TextInput
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@dasun.dev"
            />
          </FormField>

          <FormField id="login-password" label="Password" required>
            <div className="relative">
              <TextInput
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="pr-10"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-2 hover:text-text cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </FormField>

          <label className="flex items-center gap-2 text-xs text-text-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong bg-surface-2 accent-silver"
            />
            <span>Keep me signed in for 30 days</span>
          </label>

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            className="mt-2 w-full"
          >
            Sign in →
          </Button>
        </form>
      </Card>
    </div>
  );
}
