"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ASSET, LINKS } from "../data";
import { eurFmt } from "../bankDetails";
import { MaskIcon } from "../MaskIcon";
import { findPlan, PLAN_THEMES } from "../planTheme";
import type { Card, Deposit } from "@/lib/account";
import { ThemeToggle } from "./ThemeToggle";
import { SettingsPanel } from "./SettingsPanel";
import { CardModal, InternationalModal, PlansModal, SaveModal, SendMoneyModal } from "./Modals";
import { SupportChat } from "../SupportChat";

export type DashUser = {
  id: string;
  name: string;
  email: string;
  plan: string;
  iban: string;
  balance: number;
  status: string;
  whatsapp: string | null;
  cardsEnabled: boolean;
  cryptoWalletUrl: string | null;
};

const STATUS_COLOR: Record<string, string> = {
  Activa: "rgb(41,204,136)",
  Pendiente: "rgb(250,170,0)",
  Suspendida: "rgb(255,120,0)",
  Bloqueada: "rgb(227,23,138)",
};
export type Movement = { id: string; description: string; icon: string; amount: number; created_at: string };

type ModalKey = "send" | "intl" | "card" | "save" | "plans" | null;

const dayFmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
function whenLabel(iso: string) {
  const date = new Date(iso);
  const diff = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (diff <= 0) return "Hoy";
  if (diff === 1) return "Ayer";
  return dayFmt.format(date);
}

const ACTIONS: { key: Exclude<ModalKey, null | "plans">; icon: string; label: string }[] = [
  { key: "send", icon: "pagos", label: "Enviar dinero" },
  { key: "save", icon: "cuenta-de-ahorro", label: "Depositar" },
  { key: "intl", icon: "internacional", label: "Pago internacional" },
  { key: "card", icon: "hasta-5-tarjetas-fisicas-y-25-digitales", label: "Tarjetas" },
];

export function DashboardClient({
  user,
  movements,
  cards,
  deposit,
  isAdmin = false,
}: {
  user: DashUser;
  movements: Movement[];
  cards: Card[];
  deposit: Deposit;
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const [modal, setModal] = useState<ModalKey>(null);
  const [displayName, setDisplayName] = useState(user.name);
  const plan = findPlan(user.plan);
  const t = PLAN_THEMES[plan.theme];
  const firstName = displayName.split(" ")[0];

  const { income, expense } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    for (const m of movements) {
      if (m.amount > 0) inc += m.amount;
      else exp += -m.amount;
    }
    return { income: inc, expense: exp };
  }, [movements]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push(LINKS.home);
    router.refresh();
  }

  useEffect(() => {
    let stopped = false;
    async function heartbeat() {
      if (stopped || document.visibilityState !== "visible") return;
      await fetch("/api/presence", { method: "POST", cache: "no-store" }).catch(() => {});
    }
    void heartbeat();
    const interval = window.setInterval(heartbeat, 15000);
    document.addEventListener("visibilitychange", heartbeat);
    return () => {
      stopped = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", heartbeat);
    };
  }, []);

  const panel = { background: "var(--surface)", borderColor: "var(--border)" } as const;

  return (
    <div className="bunq-app">
      {/* Top bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-[26px]"
        style={{ borderColor: "var(--border)", background: "color-mix(in oklab, var(--bg) 72%, transparent)" }}
      >
        <div className="mx-auto flex max-w-[1120px] items-center justify-between px-4 py-4 md:px-6">
          <Link href={LINKS.home} aria-label="bunq">
            <Image src={`${ASSET}/images/bunq-logo.svg`} alt="bunq" width={82} height={24} unoptimized className="bunq-logo-img" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex h-10 items-center rounded-full border px-4 text-[15px] font-medium transition-colors hover:opacity-80"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                Administración
              </Link>
            )}
            <ThemeToggle />
            <SupportChat compact />
            <SettingsPanel name={displayName} email={user.email} plan={plan.name} onNameChange={setDisplayName} />
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 items-center rounded-full border px-4 text-[15px] font-medium transition-colors hover:opacity-80"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-4 py-8 md:px-6 md:py-10">
        {/* Greeting */}
        <div className="flex flex-col gap-1">
          <p className="text-[15px]" style={{ color: "var(--text-dim)" }}>
            Hola de nuevo,
          </p>
          <h1 className="text-[30px] leading-[36px] font-bold tracking-[-0.6px] md:text-[40px] md:leading-[46px]" style={{ color: "var(--text)" }}>
            {firstName}
          </h1>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          {/* Balance hero */}
          <section
            className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border p-6 md:p-8"
            style={{ borderColor: t.accent, background: `linear-gradient(150deg, ${t.dark} 0%, rgba(0,0,0,0.25) 100%)` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Image src={`${ASSET}/images/${t.gem}`} alt="" width={38} height={34} />
                <div className="flex flex-col">
                  <span className="text-[12px] uppercase tracking-[1px] text-white/70">Tu plan</span>
                  <span className="text-[19px] font-bold text-white">{plan.name}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span
                  className="rounded-full px-3 py-1 text-[12px] font-semibold text-white"
                  style={{ backgroundColor: STATUS_COLOR[user.status] ?? "rgb(120,120,128)" }}
                >
                  {user.status}
                </span>
                <button
                  type="button"
                  onClick={() => setModal("plans")}
                  className="rounded-full px-4 py-2 text-[13px] font-semibold text-white transition-transform hover:scale-[1.03]"
                  style={{ backgroundColor: t.cta }}
                >
                  Mejora tu plan
                </button>
              </div>
            </div>
            <div className="mt-8">
              <p className="text-[13px] text-white/70">Saldo disponible</p>
              <p className="mt-1 text-[42px] leading-[46px] font-bold tracking-[-1px] text-white md:text-[54px] md:leading-[58px]">
                {eurFmt.format(user.balance)}
              </p>
            </div>
          </section>

          {/* Mini stats */}
          <section className="grid grid-cols-2 gap-5 lg:grid-cols-1">
            <div className="rounded-[24px] border p-5" style={panel}>
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-full" style={{ background: "rgba(41,204,136,0.16)" }}>
                  <MaskIcon name="cuenta-de-ahorro" color="rgb(41,204,136)" size={16} />
                </span>
                <span className="text-[13px]" style={{ color: "var(--text-dim)" }}>
                  Ingresos
                </span>
              </div>
              <p className="mt-3 text-[24px] font-bold tabular-nums" style={{ color: "var(--text)" }}>
                {eurFmt.format(income)}
              </p>
            </div>
            <div className="rounded-[24px] border p-5" style={panel}>
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-full" style={{ background: "rgba(227,23,138,0.16)" }}>
                  <MaskIcon name="pagos" color="rgb(227,23,138)" size={16} />
                </span>
                <span className="text-[13px]" style={{ color: "var(--text-dim)" }}>
                  Gastos
                </span>
              </div>
              <p className="mt-3 text-[24px] font-bold tabular-nums" style={{ color: "var(--text)" }}>
                {eurFmt.format(expense)}
              </p>
            </div>
          </section>
        </div>

        {/* Quick actions */}
        <section className="mt-5 rounded-[28px] border p-6 md:p-7" style={panel}>
          <h2 className="text-[17px] font-semibold" style={{ color: "var(--text)" }}>
            Acciones rápidas
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ACTIONS.map((a) => (
              <button
                key={a.key}
                type="button"
                onClick={() => setModal(a.key)}
                className="group flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-transform hover:-translate-y-0.5"
                style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
              >
                <span className="grid size-11 place-items-center rounded-full" style={{ backgroundColor: t.base }}>
                  <MaskIcon name={a.icon} color={t.icon} size={20} />
                </span>
                <span className="text-[14px] font-medium" style={{ color: "var(--text)" }}>
                  {a.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          {/* Movements */}
          <section className="rounded-[28px] border p-6 md:p-7" style={panel}>
            <h2 className="text-[17px] font-semibold" style={{ color: "var(--text)" }}>
              Movimientos
            </h2>
            <ul className="mt-4 flex flex-col">
              {movements.length === 0 && (
                <li className="py-6 text-center text-[14px]" style={{ color: "var(--text-dim)" }}>
                  Aún no hay movimientos.
                </li>
              )}
              {movements.map((m) => (
                <li key={m.id} className="flex items-center gap-4 border-t py-3 first:border-t-0" style={{ borderColor: "var(--border)" }}>
                  <span className="grid size-10 place-items-center rounded-full" style={{ background: "var(--surface-2)" }}>
                    <MaskIcon name={m.icon} color="var(--text-muted)" size={18} />
                  </span>
                  <div className="flex flex-1 flex-col">
                    <span className="text-[15px] font-medium" style={{ color: "var(--text)" }}>
                      {m.description}
                    </span>
                    <span className="text-[13px]" style={{ color: "var(--text-dim)" }}>
                      {whenLabel(m.created_at)}
                    </span>
                  </div>
                  <span className="text-[15px] font-semibold tabular-nums" style={{ color: m.amount > 0 ? "rgb(41,204,136)" : "var(--text)" }}>
                    {m.amount > 0 ? "+" : ""}
                    {eurFmt.format(m.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Plan benefits */}
          <section className="rounded-[28px] border p-6 md:p-7" style={panel}>
            <h2 className="text-[17px] font-semibold" style={{ color: "var(--text)" }}>
              Incluido en {plan.name}
            </h2>
            <ul className="mt-4 flex flex-col gap-3.5">
              {plan.benefits.map((b) => (
                <li key={b.title} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-8 place-items-center rounded-full" style={{ backgroundColor: t.base }}>
                    <MaskIcon name={b.icon} color={t.icon} size={15} />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-medium" style={{ color: "var(--text)" }}>
                      {b.title}
                    </span>
                    {b.detail && (
                      <span className="text-[13px]" style={{ color: "var(--text-dim)" }}>
                        {b.detail}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setModal("plans")}
              className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full border text-[15px] font-medium transition-colors hover:opacity-80"
              style={{ borderColor: t.cta, color: t.cta }}
            >
              Ver todos los planes
            </button>
          </section>
        </div>
      </main>

      {/* Modals */}
      <SendMoneyModal open={modal === "send"} onClose={() => setModal(null)} />
      <InternationalModal open={modal === "intl"} onClose={() => setModal(null)} />
      <CardModal open={modal === "card"} onClose={() => setModal(null)} cards={cards} enabled={user.cardsEnabled} whatsapp={user.whatsapp} />
      <SaveModal open={modal === "save"} onClose={() => setModal(null)} reference={user.iban} account={deposit} whatsapp={user.whatsapp} userName={displayName} cryptoWalletUrl={user.cryptoWalletUrl} />
      <PlansModal open={modal === "plans"} onClose={() => setModal(null)} reference={user.iban} userName={displayName} currentPlan={user.plan} account={deposit} whatsapp={user.whatsapp} />
    </div>
  );
}
