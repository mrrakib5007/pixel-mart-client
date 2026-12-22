"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { authClient, getDashboardPathByRole } from "@/lib/auth-client";

interface LoginErrors {
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Allow only safe internal relative paths to prevent open-redirect attacks
function getSafeRedirect(rawRedirect: string | null): string | null {
  if (!rawRedirect) return null;
  if (rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")) {
    return rawRedirect;
  }
  return null;
}

export default function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeRedirect = getSafeRedirect(searchParams.get("redirect"));
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending || !session?.user) return;
    const role = (session.user as { role?: string }).role;
    router.replace(safeRedirect || getDashboardPathByRole(role));
  }, [isPending, session, safeRedirect, router]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});

  const validate = (): LoginErrors => {
    const nextErrors: LoginErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error("Please fill in all required fields.");
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");
        return;
      }

      toast.success("Logged in successfully!");
      const userRole = (data?.user as { role?: string } | undefined)?.role;
      router.push(safeRedirect || getDashboardPathByRole(userRole));
      router.refresh();
    } catch {
      toast.error("Unable to sign in. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const callbackURL = `${window.location.origin}${safeRedirect || "/dashboard/buyer"}`;
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      if (error) {
        toast.error(error.message || "Google sign in is not configured.");
      }
    } catch {
      toast.error("Unable to start Google sign in.");
    }
  };

  if (isPending || session?.user) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-brand-bg px-4">
        <Loader2
          className="h-7 w-7 animate-spin text-brand-primary"
          aria-label="Redirecting"
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-brand-bg px-3 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="w-full max-w-md rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-sm sm:rounded-3xl sm:p-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="font-jakarta text-xl font-extrabold tracking-tight text-brand-ink sm:text-2xl">
            Welcome back
          </h1>
          <p className="mt-1.5 text-xs text-brand-muted sm:text-sm">
            Sign in to access your downloads, purchases, and dashboard.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {/* Email Field */}
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-semibold text-brand-ink"
            >
              Email <span className="text-brand-error">*</span>
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-muted"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "login-email-error" : undefined}
                placeholder="you@example.com"
                className={`h-11 w-full rounded-xl border bg-brand-bg pr-4 pl-10 text-sm text-brand-ink placeholder:text-brand-muted/70 focus:bg-brand-surface focus:outline-none ${
                  errors.email
                    ? "border-brand-error focus:border-brand-error"
                    : "border-brand-border focus:border-brand-primary"
                }`}
              />
            </div>
            {errors.email && (
              <p
                id="login-email-error"
                className="mt-1.5 text-xs font-medium text-brand-error"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-semibold text-brand-ink"
            >
              Password <span className="text-brand-error">*</span>
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-muted"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
                placeholder="Enter your password"
                className={`h-11 w-full rounded-xl border bg-brand-bg pr-11 pl-10 text-sm text-brand-ink placeholder:text-brand-muted/70 focus:bg-brand-surface focus:outline-none ${
                  errors.password
                    ? "border-brand-error focus:border-brand-error"
                    : "border-brand-border focus:border-brand-primary"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-brand-muted transition-colors hover:bg-brand-surface hover:text-brand-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p
                id="login-password-error"
                className="mt-1.5 text-xs font-medium text-brand-error"
              >
                {errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 text-sm font-bold text-white shadow-xs transition-colors duration-150 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-brand-border" />
          <span className="text-xs font-medium uppercase tracking-wider text-brand-muted">
            or
          </span>
          <div className="h-px flex-1 bg-brand-border" />
        </div>

        {/* Google Social Login */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isSubmitting}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-brand-border bg-brand-surface px-4 text-sm font-semibold text-brand-ink transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-70"
        >
          <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* Register Link */}
        <p className="mt-6 text-center text-sm text-brand-muted">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-brand-primary hover:text-brand-primary-hover hover:underline"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
