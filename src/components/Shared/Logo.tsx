import React from "react";
import Image from "next/image";
import Link from "next/link";
import logoIcon from "../../../public/images/logo.png";

type LogoSize = "sm" | "md" | "lg";

interface LogoProps {
  size?: LogoSize;
  showText?: boolean;
  inverted?: boolean;
  href?: string | null;
  onClick?: () => void;
  className?: string;
}

const SIZE_STYLES: Record<
  LogoSize,
  { box: string; imgSize: number; text: string; gap: string }
> = {
  sm: {
    box: "h-8 w-8 rounded-lg p-1",
    imgSize: 32,
    text: "text-lg",
    gap: "gap-2",
  },
  md: {
    box: "h-9 w-9 rounded-xl p-1",
    imgSize: 36,
    text: "text-xl",
    gap: "gap-2.5",
  },
  lg: {
    box: "h-11 w-11 rounded-xl p-1.5",
    imgSize: 44,
    text: "text-2xl",
    gap: "gap-3",
  },
};

export default function Logo({
  size = "md",
  showText = true,
  inverted = false,
  href = "/",
  onClick,
  className = "",
}: LogoProps) {
  const styles = SIZE_STYLES[size];

  const content = (
    <span className={`inline-flex items-center ${styles.gap} ${className}`}>
      <span
        className={`relative shrink-0 overflow-hidden border border-brand-primary/20 bg-brand-primary-soft shadow-xs transition-transform duration-200 group-hover:scale-105 ${styles.box}`}
      >
        <Image
          src={logoIcon}
          alt="PixelMart logo"
          width={styles.imgSize}
          height={styles.imgSize}
          className="h-full w-full object-contain"
          priority
        />
      </span>
      {showText && (
        <span
          className={`font-jakarta font-bold tracking-tight ${
            inverted ? "text-white" : "text-brand-ink"
          } ${styles.text}`}
        >
          Pixel
          <span className={inverted ? "text-emerald-400" : "text-brand-primary"}>
            Mart
          </span>
        </span>
      )}
    </span>
  );

  if (href === null) {
    return content;
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className="group inline-flex items-center rounded-lg py-0.5 pr-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
    >
      {content}
    </Link>
  );
}
