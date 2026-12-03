import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ArrowRight, Mail, Lock, GraduationCap, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Sign in · Campus AI" },
      { name: "description", content: "Sign in to your Campus AI academic workspace." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [authMode, setAuthMode] = useState<"signin" | "signup" | "reset">("signin");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
    });
  }, [navigate]);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return toast.error(
          error.message === "Failed to fetch"
            ? "Unable to reach the authentication service. Check your Supabase URL."
            : error.message,
        );
      }
      toast.success("Signed in");
      await navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(
        error instanceof TypeError && error.message === "Failed to fetch"
          ? "Unable to reach the authentication service. Check your Supabase URL."
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: { full_name: name },
        },
      });
      if (error) return toast.error(error.message);
      toast.success("Account created. Check your inbox to confirm.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) return toast.error(error.message);
      toast.success("Password reset link sent to your email.");
      setAuthMode("signin");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setLoading(false);
      return toast.error("Google sign-in failed");
    }
    if (result.redirected) return;
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/40 px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <GraduationCap className="h-4 w-4" />
          </div>
          <span className="font-display text-lg font-semibold text-foreground">Campus AI</span>
        </Link>

        <div className="rounded-lg border border-border bg-card p-6 sm:p-7">
          {authMode === "reset" ? (
            <div>
              <button
                type="button"
                onClick={() => setAuthMode("signin")}
                className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
              </button>
              <h1 className="font-display text-xl font-semibold text-foreground">Reset password</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter your student email to receive a password reset link.
              </p>
              <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
                <Field
                  id="reset-email"
                  label="Email"
                  icon={<Mail className="h-4 w-4" />}
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="you@college.edu"
                  required
                />
                <Button type="submit" disabled={loading} className="w-full">
                  Send Reset Link
                </Button>
              </form>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="font-display text-xl font-semibold text-foreground">
                  Sign in to Campus AI
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Access your academic workspace with your student account.
                </p>
              </div>

              <Tabs
                value={authMode}
                onValueChange={(value) => setAuthMode(value as "signin" | "signup")}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2 bg-secondary">
                  <TabsTrigger value="signin">Sign in</TabsTrigger>
                  <TabsTrigger value="signup">Create account</TabsTrigger>
                </TabsList>

                <TabsContent value="signin" className="mt-5">
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <Field
                      id="signin-email"
                      label="Email"
                      icon={<Mail className="h-4 w-4" />}
                      type="email"
                      value={email}
                      onChange={setEmail}
                      placeholder="you@college.edu"
                      required
                    />
                    <Field
                      id="signin-password"
                      label="Password"
                      icon={<Lock className="h-4 w-4" />}
                      type="password"
                      value={password}
                      onChange={setPassword}
                      required
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setAuthMode("reset")}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <Button type="submit" disabled={loading} className="w-full gap-1.5">
                      Sign in <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup" className="mt-5">
                  <form onSubmit={handleSignUp} className="space-y-4">
                    <Field
                      id="signup-name"
                      label="Full name"
                      value={name}
                      onChange={setName}
                      placeholder="Aditi Sharma"
                      required
                    />
                    <Field
                      id="signup-email"
                      label="Email"
                      icon={<Mail className="h-4 w-4" />}
                      type="email"
                      value={email}
                      onChange={setEmail}
                      placeholder="you@college.edu"
                      required
                    />
                    <Field
                      id="signup-password"
                      label="Password"
                      icon={<Lock className="h-4 w-4" />}
                      type="password"
                      value={password}
                      onChange={setPassword}
                      required
                    />
                    <Button type="submit" disabled={loading} className="w-full gap-1.5">
                      Create account <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>

              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" /> or{" "}
                <span className="h-px flex-1 bg-border" />
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={handleGoogle}
                className="w-full border-border bg-card hover:bg-secondary"
              >
                <GoogleIcon /> Continue with Google
              </Button>
            </>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          Campus AI · Academic Workspace
        </p>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  icon,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
}: {
  id: string;
  label: string;
  icon?: React.ReactNode;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </Label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {icon}
          </span>
        )}
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className={icon ? "pl-9" : ""}
        />
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
