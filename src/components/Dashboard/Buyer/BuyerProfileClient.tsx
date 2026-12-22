"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Calendar,
  CheckCircle2,
  ImagePlus,
  Link2,
  Mail,
  MessageSquare,
  Save,
  ShieldCheck,
  ShoppingBag,
  Upload,
  User,
} from "lucide-react";
import { apiUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

interface BuyerProfileData {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  status: string;
  phone: string;
  country: string;
  bio: string;
  createdAt: string | null;
  updatedAt: string | null;
  stats: {
    totalOrders: number;
    totalReviews: number;
  };
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "B"
  );
}

export default function BuyerProfileClient() {
  const [profile, setProfile] = useState<BuyerProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Editable form fields
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [bio, setBio] = useState("");
  const [photoMode, setPhotoMode] = useState<"url" | "upload">("url");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // Field validation errors
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    image?: string;
    phone?: string;
    country?: string;
    bio?: string;
  }>({});

  const fetchProfile = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(apiUrl("/api/buyer/profile"), {
      credentials: "include",
      signal,
    });
    const json = await res.json();
    if (!res.ok || !json.data) {
      throw new Error(json.message || "Failed to load your profile.");
    }
    return json.data as BuyerProfileData;
  }, []);

  const applyProfileToForm = useCallback((data: BuyerProfileData) => {
    setProfile(data);
    setName(data.name || "");
    setImage(data.image || "");
    setPhone(data.phone || "");
    setCountry(data.country || "");
    setBio(data.bio || "");
    setImgFailed(false);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchProfile(controller.signal)
      .then((data) => {
        applyProfileToForm(data);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to load profile.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });
    return () => controller.abort();
  }, [fetchProfile, applyProfileToForm]);

  const handleRetry = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchProfile();
      applyProfileToForm(data);
    } catch (err) {
      setErrorMsg((err as Error).message || "Unable to load profile.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        image: "Please upload a JPG, PNG, or WEBP image.",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((prev) => ({
        ...prev,
        image: "Image size must be 5MB or smaller.",
      }));
      return;
    }

    setIsUploadingPhoto(true);
    setFieldErrors((prev) => ({ ...prev, image: undefined }));
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(apiUrl("/api/upload"), {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const json = await res.json();
      const uploadedUrl = json.data?.url || json.url;
      if (!res.ok || !uploadedUrl) {
        throw new Error(json.message || "Failed to upload photo.");
      }

      setImage(uploadedUrl);
      setImgFailed(false);
      toast.success("Photo uploaded. Click Save Profile to apply.");
    } catch (err) {
      toast.error((err as Error).message || "Photo upload failed.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: typeof fieldErrors = {};
    const trimmedName = name.trim();
    const trimmedImage = image.trim();
    const trimmedPhone = phone.trim();
    const trimmedCountry = country.trim();
    const trimmedBio = bio.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      errors.name = "Full name must be between 2 and 80 characters.";
    }

    if (trimmedImage) {
      try {
        const parsed = new URL(trimmedImage);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          errors.image = "Photo URL must start with http:// or https://.";
        }
      } catch {
        errors.image = "Please enter a valid image URL.";
      }
    }

    if (trimmedPhone.length > 30) {
      errors.phone = "Phone number cannot exceed 30 characters.";
    }
    if (trimmedCountry.length > 60) {
      errors.country = "Country name cannot exceed 60 characters.";
    }
    if (trimmedBio.length > 300) {
      errors.bio = "Bio cannot exceed 300 characters.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);
    setFieldErrors({});
    try {
      const res = await fetch(apiUrl("/api/buyer/profile"), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          image: trimmedImage,
          phone: trimmedPhone,
          country: trimmedCountry,
          bio: trimmedBio,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to update profile.");
      }

      // Sync Better Auth client session so top header and sidebar update immediately
      try {
        await authClient.updateUser({
          name: trimmedName,
          image: trimmedImage || undefined,
        });
      } catch {
        // Ignore session sync fallback if already updated in DB
      }

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              name: trimmedName,
              image: trimmedImage || null,
              phone: trimmedPhone,
              country: trimmedCountry,
              bio: trimmedBio,
              updatedAt: json.data?.updatedAt || new Date().toISOString(),
            }
          : prev
      );
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error((err as Error).message || "Could not update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200/70 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (errorMsg || !profile) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-semibold text-red-700">
          {errorMsg || "Profile could not be loaded."}
        </p>
        <button
          type="button"
          onClick={handleRetry}
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
        >
          Retry
        </button>
      </div>
    );
  }

  const previewUrl = image.trim();
  const showPreviewImg = Boolean(previewUrl && !imgFailed);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
        <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Manage your personal information, profile photo, and account details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Summary Card */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-brand-border bg-white p-6 text-center shadow-xs">
            <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-brand-primary/25 bg-brand-primary-soft text-2xl font-bold text-brand-primary">
              {showPreviewImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt={name || profile.name}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{getInitials(name || profile.name)}</span>
              )}
            </div>

            <h2 className="mt-4 font-jakarta text-lg font-bold text-brand-ink">
              {name.trim() || profile.name}
            </h2>
            <p className="mt-0.5 break-all text-xs text-brand-muted">
              {profile.email}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {profile.role}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {profile.status}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-brand-border pt-5 text-left">
              <div className="rounded-xl bg-brand-bg p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-muted">
                  <ShoppingBag className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                  Paid Orders
                </div>
                <p className="mt-1 font-jakarta text-lg font-bold text-brand-ink">
                  {profile.stats.totalOrders}
                </p>
              </div>
              <div className="rounded-xl bg-brand-bg p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-muted">
                  <MessageSquare className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                  Reviews
                </div>
                <p className="mt-1 font-jakarta text-lg font-bold text-brand-ink">
                  {profile.stats.totalReviews}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-brand-muted">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Member since {formatDate(profile.createdAt)}</span>
            </div>
          </div>
        </aside>

        {/* Right Edit Profile Form */}
        <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="font-jakarta text-lg font-bold text-brand-ink">
            Account Information
          </h2>
          <p className="mt-0.5 text-xs text-brand-muted">
            Your email address and account role are managed by PixelMart security.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="buyer-profile-name"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1.5">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="buyer-profile-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) {
                        setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder="Your full name"
                    className="min-h-11 w-full rounded-xl border border-brand-border bg-white py-2.5 pr-3.5 pl-10 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                {fieldErrors.name && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              {/* Email (Read-only) */}
              <div>
                <label
                  htmlFor="buyer-profile-email"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="buyer-profile-email"
                    type="email"
                    value={profile.email}
                    disabled
                    readOnly
                    className="min-h-11 w-full cursor-not-allowed rounded-xl border border-brand-border bg-slate-50 py-2.5 pr-3.5 pl-10 text-sm text-slate-500"
                  />
                </div>
              </div>
            </div>

            {/* Profile Photo */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="buyer-profile-photo-url"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Profile Photo
                </label>

                <div className="inline-flex rounded-xl border border-brand-border bg-brand-bg p-1">
                  <button
                    type="button"
                    onClick={() => setPhotoMode("url")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                      photoMode === "url"
                        ? "bg-brand-primary text-white shadow-xs"
                        : "text-brand-muted hover:text-brand-ink"
                    }`}
                  >
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Image Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoMode("upload")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                      photoMode === "upload"
                        ? "bg-brand-primary text-white shadow-xs"
                        : "text-brand-muted hover:text-brand-ink"
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Upload
                  </button>
                </div>
              </div>

              {photoMode === "url" ? (
                <input
                  id="buyer-profile-photo-url"
                  type="url"
                  value={image}
                  onChange={(e) => {
                    setImage(e.target.value);
                    setImgFailed(false);
                    if (fieldErrors.image) {
                      setFieldErrors((prev) => ({ ...prev, image: undefined }));
                    }
                  }}
                  placeholder="https://i.ibb.co/..."
                  className="mt-2 min-h-11 w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              ) : (
                <div className="mt-2">
                  <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-primary/40 bg-brand-primary-soft/50 px-4 py-3 text-xs font-semibold text-brand-primary transition hover:bg-brand-primary-soft">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isUploadingPhoto
                        ? "Uploading image..."
                        : "Choose JPG, PNG, or WEBP (Max 5MB)"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isUploadingPhoto}
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}

              {fieldErrors.image && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.image}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Phone */}
              <div>
                <label
                  htmlFor="buyer-profile-phone"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Phone Number
                </label>
                <input
                  id="buyer-profile-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (fieldErrors.phone) {
                      setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                    }
                  }}
                  placeholder="+880 1XXX-XXXXXX"
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>

              {/* Country */}
              <div>
                <label
                  htmlFor="buyer-profile-country"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Country / Region
                </label>
                <input
                  id="buyer-profile-country"
                  type="text"
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    if (fieldErrors.country) {
                      setFieldErrors((prev) => ({ ...prev, country: undefined }));
                    }
                  }}
                  placeholder="Bangladesh"
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
                {fieldErrors.country && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.country}
                  </p>
                )}
              </div>
            </div>

            {/* Bio */}
            <div>
              <label
                htmlFor="buyer-profile-bio"
                className="block text-xs font-semibold text-brand-ink"
              >
                Short Bio
              </label>
              <textarea
                id="buyer-profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value);
                  if (fieldErrors.bio) {
                    setFieldErrors((prev) => ({ ...prev, bio: undefined }));
                  }
                }}
                placeholder="Tell creators a little about what you build or look for..."
                className="mt-1.5 w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              />
              <div className="mt-1 flex items-center justify-between text-xs">
                {fieldErrors.bio ? (
                  <span className="font-medium text-red-600">
                    {fieldErrors.bio}
                  </span>
                ) : (
                  <span className="text-brand-muted">Optional (max 300 characters)</span>
                )}
                <span className="text-brand-muted">{bio.trim().length}/300</span>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-brand-border pt-4">
              <button
                type="submit"
                disabled={isSaving || isUploadingPhoto}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {isSaving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
