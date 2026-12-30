"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ASSET, LINKS } from "./data";

/** Account controls — reflect the server session (web only, no mobile app). */
function AuthActions({ compact = false, authed }: { compact?: boolean; authed: boolean }) {
  const router = useRouter();

  async function onLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.refresh();
  }

  const ghost = compact
    ? "inline-flex h-10 items-center rounded-full border border-white/10 bg-white/10 px-4 text-[15px] font-medium tracking-[-0.3px] text-white backdrop-blur-[24px] transition-colors hover:bg-white/20"
    : "inline-flex h-12 items-center rounded-full border border-white/10 bg-white/10 px-6 text-[20px] leading-6 font-medium tracking-[-0.5px] text-white backdrop-blur-[24px] transition-colors hover:bg-white/20";
  const solid = compact
    ? "inline-flex h-10 items-center rounded-full bg-white px-4 text-[15px] font-medium tracking-[-0.3px] text-black transition-colors hover:bg-[rgb(229,229,234)]"
    : "inline-flex h-12 items-center rounded-full bg-white px-6 text-[20px] leading-6 font-medium tracking-[-0.5px] text-black transition-colors hover:bg-[rgb(229,229,234)]";

  if (authed) {
    return (
      <div className="flex items-center gap-2 md:gap-4">
        {!compact && (
          <button type="button" onClick={onLogout} className={ghost}>
            Cerrar sesión
          </button>
        )}
        <Link href={LINKS.dashboard} className={solid}>
          Mi cuenta
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 md:gap-4">
      <Link href={LINKS.login} className={ghost}>
        {compact ? "Entrar" : "Iniciar sesión"}
      </Link>
      <Link href={LINKS.signup} className={solid}>
        Regístrate
      </Link>
    </div>
  );
}

export function Header({ authed = false }: { authed?: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-[8]">
      <div
        className={cn(
          "relative transition-[background-color,border-color,backdrop-filter] duration-300",
          scrolled ? "border-b border-white/10 bg-black/60 backdrop-blur-[24px]" : "border-b border-transparent",
        )}
      >
        <div className="flex h-16 items-center justify-between px-[18px] md:h-[80px] md:px-[max(80px,calc((100%-1280px)/2))]">
          <Link href={LINKS.home} aria-label="bunq" className="flex shrink-0 items-center">
            <Image src={`${ASSET}/images/bunq-logo.svg`} alt="bunq" width={75} height={30} priority />
          </Link>

          <div className="hidden md:flex">
            <AuthActions authed={authed} />
          </div>
          <div className="md:hidden">
            <AuthActions compact authed={authed} />
          </div>
        </div>
      </div>
    </div>
  );
}
