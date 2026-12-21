import React from "react";
import type { Metadata } from "next";
import RegisterClient from "@/components/Auth/RegisterClient";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Create your PixelMart account to buy, download, and review digital products.",
};

export default function RegisterPage() {
  return <RegisterClient />;
}
