"use client";

import React, { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  Lock,
  Mail,
  User,
} from "lucide-react";

interface RegisterErrors {
  name?: string;
  email?: string;
  profilePhoto?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoMode, setPhotoMode] = useState<"link" | "upload">("link");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});

  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);

  const validate = (): RegisterErrors => {
    const nextErrors: RegisterErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhotoUrl = photoUrl.trim();

    if (!trimmedName) {
      nextErrors.name = "Name is required.";
    }

    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (photoMode === "link") {
      if (!trimmedPhotoUrl) {
        nextErrors.profilePhoto = "Profile photo link is required.";
      } else if (!/^https?:\/\/.+/i.test(trimmedPhotoUrl)) {
        nextErrors.profilePhoto =
          "Please enter a valid image URL starting with http:// or https://.";
      }
    } else if (!photoFile) {
      nextErrors.profilePhoto = "Please select a profile photo to upload.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (!hasMinLength || !hasUppercase || !hasLowercase) {
      nextErrors.password =
        "Password must be at least 6 characters with 1 uppercase and 1 lowercase letter.";
    }

    return nextErrors;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setPhotoFile(file);

    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPhotoPreview(objectUrl);
      if (errors.profilePhoto) {
        setErrors((prev) => ({ ...prev, profilePhoto: undefined }));
      }
    } else {
      setPhotoPreview("");
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setErrors({});
    const payload = {
      name: name.trim(),
      email: email.trim(),
      profilePhotoMode: photoMode,
      profilePhoto:
        photoMode === "link"
          ? photoUrl.trim()
          : photoFile
            ? {
                fileName: photoFile.name,
                fileSize: photoFile.size,
                fileType: photoFile.type,
              }
            : null,
      password,
      role: "Buyer",
    };

    console.log("Registration form data:", payload);
    toast.success("Registration successful! Check console for form data.");
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-brand-bg px-3 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="w-full max-w-md rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-sm sm:rounded-3xl sm:p-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="font-jakarta text-xl font-extrabold tracking-tight text-brand-ink sm:text-2xl">
            Create your account
          </h1>
          <p className="mt-1.5 text-xs text-brand-muted sm:text-sm">
            Join PixelMart to buy digital assets or start selling your work.
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {/* Name Field */}
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-sm font-semibold text-brand-ink"
            >
              Full Name <span className="text-brand-error">*</span>
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-muted"
                aria-hidden="true"
              />
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "register-name-error" : undefined}
                placeholder="John Doe"
                className={`h-11 w-full rounded-xl border bg-brand-bg pr-4 pl-10 text-sm text-brand-ink placeholder:text-brand-muted/70 focus:bg-brand-surface focus:outline-none ${
                  errors.name
                    ? "border-brand-error focus:border-brand-error"
                    : "border-brand-border focus:border-brand-primary"
                }`}
              />
            </div>
            {errors.name && (
              <p
                id="register-name-error"
                className="mt-1.5 text-xs font-medium text-brand-error"
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label
              htmlFor="register-email"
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
                id="register-email"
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
                aria-describedby={
                  errors.email ? "register-email-error" : undefined
                }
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
                id="register-email-error"
                className="mt-1.5 text-xs font-medium text-brand-error"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* Profile Photo (Direct Link or ImgBB Upload) */}
          <div>
            <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold text-brand-ink">
                Profile Photo <span className="text-brand-error">*</span>
              </span>

              <div className="grid w-full grid-cols-2 rounded-lg border border-brand-border bg-brand-bg p-0.5 text-xs sm:inline-flex sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    setPhotoMode("link");
                    setErrors((prev) => ({ ...prev, profilePhoto: undefined }));
                  }}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 font-medium transition-colors sm:py-1 ${
                    photoMode === "link"
                      ? "bg-brand-primary text-white"
                      : "text-brand-muted hover:text-brand-ink"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Image Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoMode("upload");
                    setErrors((prev) => ({ ...prev, profilePhoto: undefined }));
                  }}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 font-medium transition-colors sm:py-1 ${
                    photoMode === "upload"
                      ? "bg-brand-primary text-white"
                      : "text-brand-muted hover:text-brand-ink"
                  }`}
                >
                  <ImagePlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Upload</span>
                </button>
              </div>
            </div>

            {photoMode === "link" ? (
              <div className="relative">
                <Link2
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-muted"
                  aria-hidden="true"
                />
                <input
                  id="register-photo-url"
                  type="url"
                  value={photoUrl}
                  onChange={(e) => {
                    setPhotoUrl(e.target.value);
                    if (errors.profilePhoto) {
                      setErrors((prev) => ({
                        ...prev,
                        profilePhoto: undefined,
                      }));
                    }
                  }}
                  aria-label="Profile photo URL"
                  aria-invalid={Boolean(errors.profilePhoto)}
                  aria-describedby={
                    errors.profilePhoto ? "register-photo-error" : undefined
                  }
                  placeholder="https://i.ibb.co/your-avatar.png"
                  className={`h-11 w-full rounded-xl border bg-brand-bg pr-4 pl-10 text-sm text-brand-ink placeholder:text-brand-muted/70 focus:bg-brand-surface focus:outline-none ${
                    errors.profilePhoto
                      ? "border-brand-error focus:border-brand-error"
                      : "border-brand-border focus:border-brand-primary"
                  }`}
                />
              </div>
            ) : (
              <label
                htmlFor="register-photo-file"
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed bg-brand-bg px-4 py-3 transition-colors hover:border-brand-primary/50 ${
                  errors.profilePhoto
                    ? "border-brand-error"
                    : "border-brand-border"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  {photoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoPreview}
                      alt="Profile preview"
                      className="h-9 w-9 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-primary-soft text-brand-primary">
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-brand-ink">
                      {photoFile
                        ? photoFile.name
                        : "Choose an image for ImgBB upload"}
                    </p>
                    <p className="text-[11px] text-brand-muted">
                      PNG, JPG or WEBP
                    </p>
                  </div>
                </div>
                <input
                  id="register-photo-file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  aria-invalid={Boolean(errors.profilePhoto)}
                  aria-describedby={
                    errors.profilePhoto ? "register-photo-error" : undefined
                  }
                  className="sr-only"
                />
              </label>
            )}

            {errors.profilePhoto && (
              <p
                id="register-photo-error"
                className="mt-1.5 text-xs font-medium text-brand-error"
              >
                {errors.profilePhoto}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="register-password"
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
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "register-password-error" : undefined
                }
                placeholder="Create a strong password"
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
                id="register-password-error"
                className="mt-1.5 text-xs font-medium text-brand-error"
              >
                {errors.password}
              </p>
            )}

            {/* Password Strength Checklist */}
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
              <span
                className={`inline-flex items-center gap-1 ${
                  hasMinLength ? "font-semibold text-brand-primary" : "text-brand-muted"
                }`}
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                6+ characters
              </span>
              <span
                className={`inline-flex items-center gap-1 ${
                  hasUppercase ? "font-semibold text-brand-primary" : "text-brand-muted"
                }`}
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                1 uppercase
              </span>
              <span
                className={`inline-flex items-center gap-1 ${
                  hasLowercase ? "font-semibold text-brand-primary" : "text-brand-muted"
                }`}
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                1 lowercase
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="mt-2 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-brand-primary px-6 text-sm font-bold text-white shadow-xs transition-colors duration-150 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            Create Account
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-brand-border" />
          <span className="text-xs font-medium uppercase tracking-wider text-brand-muted">
            or
          </span>
          <div className="h-px flex-1 bg-brand-border" />
        </div>

        {/* Google Social Signup */}
        <button
          type="button"
          onClick={() => {
            console.log("Google signup clicked", { role: "Buyer" });
            toast("Google signup clicked (UI preview).");
          }}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-brand-border bg-brand-surface px-4 text-sm font-semibold text-brand-ink transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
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

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-brand-muted">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand-primary hover:text-brand-primary-hover hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
