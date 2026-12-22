import type { Metadata } from "next";
import ContactClient from "@/components/Contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact Us | PixelMart",
  description:
    "Contact PixelMart support for digital product questions, order help, or seller inquiries.",
};

export default function ContactPage() {
  return <ContactClient />;
}
