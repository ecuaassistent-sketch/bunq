import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ASSET, LINKS } from "./data";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="bunq-page min-h-dvh">
      <main className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10">
        <Image src={`${ASSET}/images/bg-plans.png`} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-70" priority />
        <div className="w-full max-w-[440px]">
          <div className="mb-8 flex flex-col items-center gap-5 text-center">
            <Link href={LINKS.home} aria-label="bunq">
              <Image src={`${ASSET}/images/bunq-logo.svg`} alt="bunq" width={96} height={28} unoptimized />
            </Link>
          </div>
          <div className="rounded-[32px] border border-white/12 bg-black/55 p-6 backdrop-blur-[26px] md:p-8">
            <h1 className="text-[28px] leading-[33.6px] font-bold tracking-[-0.56px] text-white md:text-[32px] md:leading-[38.4px] md:tracking-[-0.64px]">
              {title}
            </h1>
            {subtitle && <p className="mt-2 text-[15px] leading-[22px] tracking-[-0.1px] text-[rgb(209,209,214)]">{subtitle}</p>}
            <div className="mt-7">{children}</div>
          </div>
          <div className="mt-6 text-center text-[14px] leading-[21px] tracking-[-0.084px] text-[rgb(174,174,178)]">{footer}</div>
        </div>
      </main>
    </div>
  );
}

export function Field({
  label,
  id,
  ...props
}: { label: string; id: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false);
  const password = props.type === "password";
  return (
    <label htmlFor={id} className="flex flex-col gap-2">
      <span className="text-[14px] leading-[18px] font-medium tracking-[-0.1px] text-white">{label}</span>
      <span className="relative">
        <input
          id={id}
          {...props}
          type={password ? (visible ? "text" : "password") : props.type}
          className="h-12 w-full rounded-2xl border border-white/15 bg-white/5 px-4 pr-12 text-[16px] text-white outline-none transition-colors placeholder:text-[rgb(142,142,147)] focus:border-white/40"
        />
        {password && (
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={visible}
            className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-white/80 hover:bg-white/10"
          >
            {visible ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 4.2A11.2 11.2 0 0112 4c5.5 0 9 4.5 10 8a11.8 11.8 0 01-2.1 3.8M6.6 6.6C4.4 8 3 10 2 12c1 3.5 4.5 8 10 8a10.7 10.7 0 005.4-1.5" /></svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 12s3.5-8 10-8 10 8 10 8-3.5 8-10 8S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
            )}
          </button>
        )}
      </span>
    </label>
  );
}
