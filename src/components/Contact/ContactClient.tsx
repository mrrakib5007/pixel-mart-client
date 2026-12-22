"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send, UserCheck } from "lucide-react";
import { apiUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

interface ContactErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactClient() {
  const { data: session } = authClient.useSession();
  const sessionUser = session?.user as
    | { name?: string | null; email?: string | null; role?: string | null }
    | undefined;
  const loggedInName = sessionUser?.name?.trim() || "";
  const loggedInEmail = sessionUser?.email?.trim() || "";
  const loggedInRole = sessionUser?.role || "Buyer";
  const isLoggedIn = Boolean(loggedInEmail);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [isSending, setIsSending] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const effectiveName = isLoggedIn ? loggedInName || "PixelMart User" : name.trim();
  const effectiveEmail = isLoggedIn ? loggedInEmail : email.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: ContactErrors = {};

    if (effectiveName.length < 2) {
      nextErrors.name = "Please enter your full name.";
    }
    if (!EMAIL_REGEX.test(effectiveEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (subject.trim().length < 3) {
      nextErrors.subject = "Please enter a subject.";
    }
    if (message.trim().length < 10) {
      nextErrors.message = "Message must be at least 10 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSending(true);
    try {
      const res = await fetch(apiUrl("/api/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: effectiveName,
          email: effectiveEmail,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to send message.");
        return;
      }

      setIsSubmitted(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      toast.success(
        json.message || "Message sent! Our support team will reply shortly."
      );
    } catch {
      toast.error("Unable to reach support right now. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-brand-bg py-12 sm:py-16">
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-jakarta text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
            Contact Support
          </h1>
          <p className="mt-2 text-sm text-brand-muted sm:text-base">
            Questions about a digital product, order verification, or becoming a
            seller? Send us a message below.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Info Cards */}
          <aside className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xs">
              <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                Get in touch
              </h2>
              <ul className="mt-5 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-brand-ink">Support Email</p>
                    <p className="text-xs text-brand-muted">
                      support@pixelmart.com
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-brand-ink">Phone</p>
                    <p className="text-xs text-brand-muted">+880 1700-000000</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-brand-ink">Support Hours</p>
                    <p className="text-xs text-brand-muted">
                      Sun - Thu, 9:00 AM - 6:00 PM (GMT+6)
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-brand-ink">Office</p>
                    <p className="text-xs text-brand-muted">
                      Dhaka, Bangladesh
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </aside>

          {/* Contact Form */}
          <section className="rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xs sm:p-8 lg:col-span-7">
            {isSubmitted ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-jakarta text-xl font-bold text-brand-ink">
                  Thank you for reaching out!
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
                  We have received your message and our team will respond to
                  your email within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {isLoggedIn ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-primary/20 bg-brand-primary-soft/60 px-4 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-surface text-brand-primary shadow-2xs">
                        <UserCheck className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-brand-ink">
                          {effectiveName}
                        </p>
                        <p className="truncate text-xs text-brand-muted">
                          {effectiveEmail}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-brand-primary/25 bg-brand-surface px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                      {loggedInRole}
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-brand-ink"
                      >
                        Your Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-brand-ink"
                      >
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-brand-ink"
                  >
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Order support, licensing, or seller inquiry"
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-brand-ink"
                  >
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="mt-1.5 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSending}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {isSending ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
