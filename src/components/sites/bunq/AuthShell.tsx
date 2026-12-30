import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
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
  return (
    <label htmlFor={id} className="flex flex-col gap-2">
      <span className="text-[14px] leading-[18px] font-medium tracking-[-0.1px] text-white">{label}</span>
      <input
        id={id}
        className="h-12 rounded-2xl border border-white/15 bg-white/5 px-4 text-[16px] text-white outline-none transition-colors placeholder:text-[rgb(142,142,147)] focus:border-white/40"
        {...props}
      />
    </label>
  );
}
