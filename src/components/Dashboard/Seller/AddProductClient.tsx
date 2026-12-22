"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CheckCircle2,
  FileArchive,
  ImagePlus,
  Link2,
  Plus,
  Tag,
  Upload,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

const FALLBACK_CATEGORIES = [
  "Marketing & Sales",
  "AI & Design",
  "VPN & Security",
  "Website Templates",
  "UI Kits & Design",
  "Source Code",
  "Productivity Tools",
  "Creative Software",
  "Graphics & Icons",
  "E-Books & Guides",
];

const FILE_TYPE_OPTIONS = [
  "ZIP",
  "PDF",
  "RAR",
  "7Z",
  "LICENSE",
  "FIG",
  "TSX",
  "JSON",
  "SVG",
  "PSD",
  "TXT",
];

export default function AddProductClient() {
  const router = useRouter();
  const [categories, setCategories] = useState<string[]>(FALLBACK_CATEGORIES);

  // Form fields
  const [name, setName] = useState("");
  const [category, setCategory] = useState(FALLBACK_CATEGORIES[0]);
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  // Thumbnail state
  const [thumbMode, setThumbMode] = useState<"url" | "upload">("upload");
  const [thumbnail, setThumbnail] = useState("");
  const [isUploadingThumb, setIsUploadingThumb] = useState(false);

  // Preview images state
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [previewUrlInput, setPreviewUrlInput] = useState("");
  const [isUploadingPreview, setIsUploadingPreview] = useState(false);

  // Digital product file state
  const [fileStorageKey, setFileStorageKey] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [fileType, setFileType] = useState("ZIP");
  const [fileSize, setFileSize] = useState("");
  const [isUploadingAsset, setIsUploadingAsset] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load active marketplace categories
  useEffect(() => {
    const controller = new AbortController();
    fetch(apiUrl("/api/products/categories"), { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json?.data) && json.data.length > 0) {
          const names = json.data
            .map((c: { name?: string }) => c.name)
            .filter(Boolean) as string[];
          if (names.length > 0) {
            setCategories(names);
            setCategory((prev) => (names.includes(prev) ? prev : names[0]));
          }
        }
      })
      .catch(() => {
        // Keep fallback categories
      });
    return () => controller.abort();
  }, []);

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleUploadImage = async (
    file: File,
    target: "thumbnail" | "preview"
  ) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error("Please select a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller.");
      return;
    }

    if (target === "thumbnail") setIsUploadingThumb(true);
    else setIsUploadingPreview(true);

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
        throw new Error(json.message || "Image upload failed.");
      }

      if (target === "thumbnail") {
        setThumbnail(uploadedUrl);
        clearError("thumbnail");
        toast.success("Thumbnail uploaded.");
      } else {
        setPreviewImages((prev) => [...prev, uploadedUrl]);
        clearError("previewImages");
        toast.success("Preview image added.");
      }
    } catch (err) {
      toast.error((err as Error).message || "Could not upload image.");
    } finally {
      if (target === "thumbnail") setIsUploadingThumb(false);
      else setIsUploadingPreview(false);
    }
  };

  const handleAddPreviewUrl = () => {
    const trimmed = previewUrlInput.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        toast.error("Preview URL must start with http:// or https://.");
        return;
      }
    } catch {
      toast.error("Please enter a valid image URL.");
      return;
    }
    setPreviewImages((prev) => [...prev, trimmed]);
    setPreviewUrlInput("");
    clearError("previewImages");
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        digitalFile: "Digital product file must be 25MB or smaller.",
      }));
      return;
    }

    setIsUploadingAsset(true);
    clearError("digitalFile");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(apiUrl("/api/seller/upload-asset"), {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.data?.storageKey) {
        throw new Error(json.message || "Failed to upload product file.");
      }

      setFileStorageKey(json.data.storageKey);
      setUploadedFileName(json.data.fileName);
      setFileType(json.data.fileType || "ZIP");
      setFileSize(json.data.fileSize || "1 MB");
      clearError("fileType");
      clearError("fileSize");
      toast.success("Digital file uploaded privately.");
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        digitalFile: (err as Error).message || "File upload failed.",
      }));
    } finally {
      setIsUploadingAsset(false);
    }
  };

  const parsedTags = tagsInput
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedShort = shortDescription.trim();
    const trimmedFull = fullDescription.trim();
    const trimmedThumb = thumbnail.trim();
    const parsedPrice = Number(price);
    const hasDiscount = discountPrice.trim() !== "";
    const parsedDiscount = hasDiscount ? Number(discountPrice) : null;

    if (trimmedName.length < 3 || trimmedName.length > 120) {
      nextErrors.name = "Product name must be between 3 and 120 characters.";
    }
    if (!category) {
      nextErrors.category = "Please select a category.";
    }
    if (trimmedShort.length < 10 || trimmedShort.length > 250) {
      nextErrors.shortDescription =
        "Short description must be between 10 and 250 characters.";
    }
    if (trimmedFull.length < 20) {
      nextErrors.fullDescription =
        "Full description must be at least 20 characters.";
    }
    if (!trimmedThumb) {
      nextErrors.thumbnail = "Thumbnail image is required.";
    }
    if (previewImages.length === 0) {
      nextErrors.previewImages = "Add at least one preview image.";
    }
    if (!fileStorageKey.trim()) {
      nextErrors.digitalFile = "Please upload your digital product file.";
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = "Regular price must be greater than 0.";
    }
    if (
      parsedDiscount !== null &&
      (!Number.isFinite(parsedDiscount) ||
        parsedDiscount <= 0 ||
        parsedDiscount >= parsedPrice)
    ) {
      nextErrors.discountPrice =
        "Discount price must be greater than 0 and less than regular price.";
    }
    if (parsedTags.length === 0) {
      nextErrors.tags = "Enter at least one tag (comma-separated).";
    }
    if (!fileType.trim()) {
      nextErrors.fileType = "File type is required.";
    }
    if (!fileSize.trim()) {
      nextErrors.fileSize = "File size is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please complete all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(apiUrl("/api/seller/products"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          category,
          shortDescription: trimmedShort,
          fullDescription: trimmedFull,
          thumbnail: trimmedThumb,
          previewImages,
          fileStorageKey: fileStorageKey.trim(),
          price: parsedPrice,
          discountPrice: parsedDiscount,
          tags: parsedTags,
          fileType: fileType.trim(),
          fileSize: fileSize.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to submit product.");
      }

      // Reset all fields after successful submission
      setName("");
      setCategory(categories[0] || FALLBACK_CATEGORIES[0]);
      setShortDescription("");
      setFullDescription("");
      setPrice("");
      setDiscountPrice("");
      setTagsInput("");
      setThumbnail("");
      setPreviewImages([]);
      setPreviewUrlInput("");
      setFileStorageKey("");
      setUploadedFileName("");
      setFileType("ZIP");
      setFileSize("");
      setErrors({});

      toast.success("Product submitted! Status is Pending Admin approval.");
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error((err as Error).message || "Could not submit product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            Add New Product
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Submit a new digital product for Admin review. New listings start as
            Pending.
          </p>
        </div>

        <Link
          href="/dashboard/seller/products"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-brand-border bg-white px-4 py-2 text-sm font-semibold text-brand-ink transition hover:bg-brand-bg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to My Products
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Column: Product Details & Pricing */}
          <div className="space-y-6 lg:col-span-7 xl:col-span-8">
            {/* Section 1: Basic Information */}
            <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs sm:p-6">
          <h2 className="font-jakarta text-lg font-bold text-brand-ink">
            1. Basic Information
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="add-prod-name"
                className="block text-xs font-semibold text-brand-ink"
              >
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                id="add-prod-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
                placeholder="e.g., SaaS Admin Dashboard UI Kit"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="add-prod-category"
                className="block text-xs font-semibold text-brand-ink"
              >
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="add-prod-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  clearError("category");
                }}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.category}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="add-prod-short"
                className="block text-xs font-semibold text-brand-ink"
              >
                Short Description <span className="text-red-500">*</span>
              </label>
              <input
                id="add-prod-short"
                type="text"
                value={shortDescription}
                onChange={(e) => {
                  setShortDescription(e.target.value);
                  clearError("shortDescription");
                }}
                placeholder="One-sentence summary shown on cards and search results..."
                className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              />
              {errors.shortDescription && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.shortDescription}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="add-prod-full"
                className="block text-xs font-semibold text-brand-ink"
              >
                Full Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="add-prod-full"
                rows={4}
                value={fullDescription}
                onChange={(e) => {
                  setFullDescription(e.target.value);
                  clearError("fullDescription");
                }}
                placeholder="Describe features, included files, compatibility, and license details..."
                className="mt-1.5 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              />
              {errors.fullDescription && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.fullDescription}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Pricing & Tags */}
        <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
          <h2 className="font-jakarta text-lg font-bold text-brand-ink">
            2. Pricing & Discovery Tags
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="add-prod-price"
                className="block text-xs font-semibold text-brand-ink"
              >
                Regular Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                id="add-prod-price"
                type="number"
                step="0.01"
                min="0.01"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  clearError("price");
                }}
                placeholder="49.00"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              />
              {errors.price && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.price}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="add-prod-discount"
                className="block text-xs font-semibold text-brand-ink"
              >
                Discount Price ($) <span className="text-brand-muted">(Optional)</span>
              </label>
              <input
                id="add-prod-discount"
                type="number"
                step="0.01"
                min="0"
                value={discountPrice}
                onChange={(e) => {
                  setDiscountPrice(e.target.value);
                  clearError("discountPrice");
                }}
                placeholder="35.00"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              />
              {errors.discountPrice && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.discountPrice}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="add-prod-tags"
                className="block text-xs font-semibold text-brand-ink"
              >
                Tags (comma-separated) <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1.5">
                <Tag
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="add-prod-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => {
                    setTagsInput(e.target.value);
                    clearError("tags");
                  }}
                  placeholder="nextjs, dashboard, ui kit"
                  className="min-h-11 w-full rounded-xl border border-brand-border py-2.5 pr-3.5 pl-10 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              </div>
              {errors.tags && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.tags}
                </p>
              )}
            </div>
          </div>

          {parsedTags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {parsedTags.slice(0, 10).map((t, i) => (
                <span
                  key={`${t}-${i}`}
                  className="rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </section>
          </div>

          {/* Right Column: Media & Private File Upload */}
          <div className="space-y-6 lg:col-span-5 xl:col-span-4">
            {/* Section 3: Media (Thumbnail & Preview Images) */}
            <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs sm:p-6">
              <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                3. Product Media
              </h2>

              <div className="mt-5 space-y-5">
            {/* Thumbnail Image */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="add-prod-thumb-url"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Thumbnail Image <span className="text-red-500">*</span>
                </label>
                <div className="inline-flex rounded-xl border border-brand-border bg-brand-bg p-1">
                  <button
                    type="button"
                    onClick={() => setThumbMode("upload")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      thumbMode === "upload"
                        ? "bg-brand-primary text-white"
                        : "text-brand-muted"
                    }`}
                  >
                    <Upload className="h-3 w-3" /> Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setThumbMode("url")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      thumbMode === "url"
                        ? "bg-brand-primary text-white"
                        : "text-brand-muted"
                    }`}
                  >
                    <Link2 className="h-3 w-3" /> Image URL
                  </button>
                </div>
              </div>

              {thumbMode === "upload" ? (
                <label className="mt-2 flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand-primary/40 bg-brand-primary-soft/50 p-4 text-center text-xs font-semibold text-brand-primary transition hover:bg-brand-primary-soft">
                  <ImagePlus className="h-5 w-5" />
                  <span>
                    {isUploadingThumb
                      ? "Uploading thumbnail..."
                      : "Click to upload JPG, PNG, or WEBP (max 5MB)"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isUploadingThumb}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadImage(f, "thumbnail");
                    }}
                    className="sr-only"
                  />
                </label>
              ) : (
                <input
                  id="add-prod-thumb-url"
                  type="url"
                  value={thumbnail}
                  onChange={(e) => {
                    setThumbnail(e.target.value);
                    clearError("thumbnail");
                  }}
                  placeholder="https://i.ibb.co/..."
                  className="mt-2 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              )}

              {thumbnail && (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-brand-border p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnail}
                    alt="Thumbnail preview"
                    className="h-14 w-20 rounded-lg object-cover"
                  />
                  <span className="truncate text-xs text-brand-muted">
                    {thumbnail}
                  </span>
                </div>
              )}

              {errors.thumbnail && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.thumbnail}
                </p>
              )}
            </div>

            {/* Preview Images */}
            <div>
              <label
                htmlFor="add-prod-preview-url"
                className="block text-xs font-semibold text-brand-ink"
              >
                Preview Images <span className="text-red-500">*</span>
              </label>

              <div className="mt-2 flex gap-2">
                <input
                  id="add-prod-preview-url"
                  type="url"
                  value={previewUrlInput}
                  onChange={(e) => setPreviewUrlInput(e.target.value)}
                  placeholder="Paste preview image URL..."
                  className="min-h-11 flex-1 rounded-xl border border-brand-border px-3.5 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
                <button
                  type="button"
                  onClick={handleAddPreviewUrl}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-brand-border bg-white px-3.5 text-xs font-semibold text-brand-ink hover:bg-brand-bg"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>

              <label className="mt-2 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-border bg-brand-bg px-3 py-2 text-xs font-semibold text-brand-muted transition hover:border-brand-primary hover:text-brand-primary">
                <Upload className="h-4 w-4" />
                <span>
                  {isUploadingPreview
                    ? "Uploading preview..."
                    : "Or upload preview image (JPG/PNG/WEBP)"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={isUploadingPreview}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadImage(f, "preview");
                  }}
                  className="sr-only"
                />
              </label>

              {previewImages.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {previewImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="group relative h-16 w-24 overflow-hidden rounded-xl border border-brand-border"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Preview ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label={`Remove preview image ${idx + 1}`}
                        className="absolute top-1 right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/75 text-white hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {errors.previewImages && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.previewImages}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Section 4: Private Digital Product File */}
        <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs sm:p-6">
          <h2 className="font-jakarta text-lg font-bold text-brand-ink">
            4. Digital Product File
          </h2>
          <p className="mt-1 text-xs text-brand-muted">
            Stored privately on the server and unlocked only after verified payment.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-brand-ink">
                Digital Product File <span className="text-red-500">*</span>
              </label>
              <label className="mt-2 flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand-primary/40 bg-brand-primary-soft/40 p-4 text-center text-xs font-semibold text-brand-primary transition hover:bg-brand-primary-soft">
                <FileArchive className="h-5 w-5" />
                <span>
                  {isUploadingAsset
                    ? "Uploading private asset..."
                    : "Upload ZIP, PDF, RAR, 7Z, TSX, FIG, JSON, TXT (max 25MB)"}
                </span>
                <input
                  type="file"
                  accept=".zip,.pdf,.rar,.7z,.txt,.json,.tsx,.fig,.svg,.psd"
                  disabled={isUploadingAsset}
                  onChange={handleAssetUpload}
                  className="sr-only"
                />
              </label>

              {fileStorageKey && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    Uploaded: {uploadedFileName}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700">
                    Key: {fileStorageKey}
                  </span>
                </div>
              )}

              {errors.digitalFile && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.digitalFile}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="add-prod-filetype"
                className="block text-xs font-semibold text-brand-ink"
              >
                File Type <span className="text-red-500">*</span>
              </label>
              <select
                id="add-prod-filetype"
                value={fileType}
                onChange={(e) => {
                  setFileType(e.target.value);
                  clearError("fileType");
                }}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              >
                {FILE_TYPE_OPTIONS.map((ft) => (
                  <option key={ft} value={ft}>
                    {ft}
                  </option>
                ))}
              </select>
              {errors.fileType && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.fileType}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="add-prod-filesize"
                className="block text-xs font-semibold text-brand-ink"
              >
                File Size <span className="text-red-500">*</span>
              </label>
              <input
                id="add-prod-filesize"
                type="text"
                value={fileSize}
                onChange={(e) => {
                  setFileSize(e.target.value);
                  clearError("fileSize");
                }}
                placeholder="Auto-filled on upload (e.g., 14 MB)"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              />
              {errors.fileSize && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.fileSize}
                </p>
              )}
            </div>
          </div>
        </section>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex items-center justify-end gap-3">
          <Link
            href="/dashboard/seller/products"
            className="inline-flex min-h-11 items-center rounded-xl border border-brand-border bg-white px-5 py-2.5 text-sm font-semibold text-brand-muted hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={
              isSubmitting ||
              isUploadingThumb ||
              isUploadingPreview ||
              isUploadingAsset
            }
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 disabled:opacity-60"
          >
            {isSubmitting ? "Submitting Product..." : "Submit for Approval"}
          </button>
        </div>
      </form>
    </div>
  );
}
