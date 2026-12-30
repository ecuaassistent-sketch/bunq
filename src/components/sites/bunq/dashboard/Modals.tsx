"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ASSET, PERSONAL_PLANS } from "../data";
import { eurFmt, waLink } from "../bankDetails";
import { MaskIcon } from "../MaskIcon";
import { PLAN_THEMES } from "../planTheme";
import type { Card, Deposit } from "@/lib/account";
import { Modal, ModalField } from "./Modal";

type Props = { open: boolean; onClose: () => void };

const MIN_TOPUP = 270;

function primaryBtn(extra = "") {
  return `inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-6 text-[16px] font-semibold tracking-[-0.3px] text-black transition-colors hover:bg-[rgb(229,229,234)] disabled:opacity-60 ${extra}`;
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  }
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div className="flex min-w-0 flex-col">
        <span className="text-[12px]" style={{ color: "var(--text-dim)" }}>
          {label}
        </span>
        <span className="truncate text-[15px] font-medium" style={{ color: "var(--text)" }}>
          {value}
        </span>
      </div>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors hover:opacity-80"
        style={{ borderColor: "var(--border)", color: "var(--text)" }}
      >
        {copied ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}

function DepositDetails({ account, reference }: { account: Deposit; reference: string }) {
  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex items-start gap-3 rounded-2xl border px-4 py-3"
        style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
      >
        <MaskIcon name="internacional" color="rgb(22,224,196)" size={20} className="mt-0.5" />
        <p className="text-[13px] leading-[18px]" style={{ color: "var(--text-muted)" }}>
          Haz una transferencia SEPA a esta cuenta de {account.country}. Incluye tu IBAN como
          concepto para que el ingreso llegue a tu cuenta.
        </p>
      </div>
      <CopyRow label="Beneficiario" value={account.beneficiary} />
      <CopyRow label="IBAN" value={account.iban} />
      <CopyRow label="BIC / SWIFT" value={account.bic} />
      <CopyRow label="Banco" value={account.bank} />
      <CopyRow label="Concepto (tu IBAN)" value={reference} />
    </div>
  );
}

function Feedback({ error, success }: { error?: string | null; success?: string | null }) {
  if (error) {
    return (
      <p
        role="alert"
        className="rounded-xl border px-4 py-2 text-[14px] leading-[20px]"
        style={{ borderColor: "rgba(227,23,138,0.5)", background: "rgba(227,23,138,0.12)", color: "var(--text)" }}
      >
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p
        className="rounded-xl border px-4 py-2 text-[14px] leading-[20px]"
        style={{ borderColor: "rgba(41,204,136,0.5)", background: "rgba(41,204,136,0.12)", color: "var(--text)" }}
      >
        {success}
      </p>
    );
  }
  return null;
}

/* ---------------------------------------------------------------- Enviar dinero */
export function SendMoneyModal({ open, onClose }: Props) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [iban, setIban] = useState("");
  const [amount, setAmount] = useState("");
  const [concept, setConcept] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function reset() {
    setName("");
    setIban("");
    setAmount("");
    setConcept("");
    setError(null);
    setSuccess(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/money/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: `Envío a ${name || "beneficiario"}`,
        icon: "pagos",
        amount: Number(amount),
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; balance?: number };
    if (res.ok) {
      setSuccess(`Transferencia enviada. Nuevo saldo: ${eurFmt.format(data.balance ?? 0)}`);
      router.refresh();
      setTimeout(() => {
        reset();
        onClose();
      }, 1400);
    } else {
      setError(data.error ?? "No se pudo enviar.");
    }
    setBusy(false);
  }

  return (
    <Modal open={open} onClose={onClose} title="Enviar dinero" subtitle="Transferencia SEPA instantánea, sin comisiones.">
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <ModalField label="Beneficiario" id="sm-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre y apellidos" required />
        <ModalField label="IBAN de destino" id="sm-iban" value={iban} onChange={(e) => setIban(e.target.value)} placeholder="NL.. / ES.." required />
        <ModalField label="Importe (€)" id="sm-amount" type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" required />
        <ModalField label="Concepto" id="sm-concept" value={concept} onChange={(e) => setConcept(e.target.value)} placeholder="Opcional" />
        <Feedback error={error} success={success} />
        <button type="submit" disabled={busy} className={primaryBtn("mt-1")}>
          {busy ? "Enviando…" : "Enviar"}
        </button>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------------- Pago internacional */
const COUNTRIES = [
  { c: "Estados Unidos", cur: "USD" },
  { c: "Reino Unido", cur: "GBP" },
  { c: "Suiza", cur: "CHF" },
  { c: "México", cur: "MXN" },
  { c: "Japón", cur: "JPY" },
];

export function InternationalModal({ open, onClose }: Props) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [country, setCountry] = useState(COUNTRIES[0].c);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const currency = COUNTRIES.find((x) => x.c === country)?.cur ?? "USD";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/money/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: `Pago internacional · ${country}`,
        icon: "internacional",
        amount: Number(amount),
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; balance?: number };
    if (res.ok) {
      setSuccess(`Pago enviado a ${country}. Nuevo saldo: ${eurFmt.format(data.balance ?? 0)}`);
      router.refresh();
      setTimeout(() => {
        setName("");
        setAmount("");
        setSuccess(null);
        onClose();
      }, 1400);
    } else {
      setError(data.error ?? "No se pudo enviar.");
    }
    setBusy(false);
  }

  return (
    <Modal open={open} onClose={onClose} title="Pago internacional" subtitle="Envía dinero al extranjero con el tipo de cambio real (ZeroFX).">
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <ModalField label="Beneficiario" id="in-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre del destinatario" required />
        <label htmlFor="in-country" className="flex flex-col gap-2">
          <span className="text-[13px] font-medium" style={{ color: "var(--text-muted)" }}>País de destino</span>
          <select
            id="in-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="h-12 rounded-2xl border px-4 text-[16px] outline-none"
            style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          >
            {COUNTRIES.map((x) => (
              <option key={x.c} value={x.c}>
                {x.c} ({x.cur})
              </option>
            ))}
          </select>
        </label>
        <ModalField label="Importe a enviar (€)" id="in-amount" type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" required />
        <div className="flex items-center gap-2 rounded-xl border px-4 py-2 text-[13px]" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
          <MaskIcon name="internacional" color="rgb(0,136,255)" size={16} />
          Cambio a {currency} con ZeroFX · sin comisiones ocultas
        </div>
        <Feedback error={error} success={success} />
        <button type="submit" disabled={busy} className={primaryBtn("mt-1")}>
          {busy ? "Enviando…" : "Enviar al extranjero"}
        </button>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------------- Tarjetas */
function maskedNumber(n: string) {
  const groups = n.match(/.{1,4}/g) ?? [n];
  return groups.map((g, i) => (i < groups.length - 1 ? "••••" : g)).join(" ");
}
function groupedNumber(n: string) {
  return (n.match(/.{1,4}/g) ?? [n]).join(" ");
}

function secondaryBtn(extra = "") {
  return `inline-flex h-10 items-center justify-center rounded-full border px-4 text-[14px] font-medium transition-colors hover:opacity-80 disabled:opacity-50 ${extra}`;
}

export function CardModal({
  open,
  onClose,
  cards,
  enabled,
  whatsapp,
}: Props & { cards: Card[]; enabled: boolean; whatsapp: string | null }) {
  const router = useRouter();
  const [selId, setSelId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState("");
  const [holder, setHolder] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = cards.find((c) => c.id === selId) ?? cards[0] ?? null;

  function select(id: string) {
    setSelId(id);
    setRevealed(false);
    setEditing(false);
    setError(null);
  }

  async function post(body: Record<string, unknown>) {
    const res = await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; card?: Card };
    return { ok: res.ok, data };
  }

  async function addCard() {
    setBusy(true);
    setError(null);
    const { ok, data } = await post({ op: "add", label: `Tarjeta ${cards.length + 1}` });
    if (ok) {
      if (data.card?.id) setSelId(data.card.id);
      setRevealed(false);
      setEditing(false);
      router.refresh();
    } else {
      setError(data.error ?? "No se pudo añadir la tarjeta.");
    }
    setBusy(false);
  }

  function startEdit() {
    if (!selected) return;
    setLabel(selected.label);
    setHolder(selected.holder);
    setEditing(true);
    setError(null);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    setError(null);
    const { ok, data } = await post({ op: "update", id: selected.id, label, holder });
    if (ok) {
      setEditing(false);
      router.refresh();
    } else {
      setError(data.error ?? "No se pudo guardar.");
    }
    setBusy(false);
  }

  async function toggleFreeze() {
    if (!selected) return;
    setBusy(true);
    setError(null);
    const { ok, data } = await post({ op: "update", id: selected.id, frozen: !selected.frozen });
    if (ok) router.refresh();
    else setError(data.error ?? "No se pudo actualizar.");
    setBusy(false);
  }

  async function removeCard() {
    if (!selected) return;
    setBusy(true);
    setError(null);
    const { ok, data } = await post({ op: "delete", id: selected.id });
    if (ok) {
      setSelId(null);
      setRevealed(false);
      setEditing(false);
      router.refresh();
    } else {
      setError(data.error ?? "No se pudo eliminar.");
    }
    setBusy(false);
  }

  if (!enabled) {
    const msg =
      "Hola, quiero activar mis tarjetas bunq. ¿Me ayudáis con el siguiente paso?";
    return (
      <Modal open={open} onClose={onClose} title="Tus tarjetas" subtitle="Activa tu plan para empezar a usar tarjetas." maxWidth="max-w-[480px]">
        <div className="flex flex-col items-center gap-5 py-4 text-center">
          <div className="grid size-16 place-items-center rounded-full" style={{ background: "var(--surface-2)" }}>
            <MaskIcon name="hasta-5-tarjetas-fisicas-y-25-digitales" color="var(--text-muted)" size={30} />
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-[16px] font-semibold" style={{ color: "var(--text)" }}>
              Tus tarjetas aún no están activas
            </p>
            <p className="text-[14px] leading-[20px]" style={{ color: "var(--text-muted)" }}>
              Cuando contrates y pagues tu plan, activaremos tus tarjetas y aparecerá tu primera
              tarjeta bunq lista para usar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.open(waLink(whatsapp, msg), "_blank", "noopener,noreferrer")}
            className={primaryBtn()}
          >
            Activar por WhatsApp
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} title="Tus tarjetas" subtitle="Añade y gestiona tus tarjetas virtuales." maxWidth="max-w-[560px]">
      <div className="flex flex-col gap-5">
        {/* Selector de tarjetas */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {cards.map((c) => {
            const active = c.id === selected?.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => select(c.id)}
                className="shrink-0 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors"
                style={{
                  borderColor: active ? "var(--text)" : "var(--border)",
                  background: active ? "var(--surface-2)" : "transparent",
                  color: "var(--text)",
                }}
              >
                {c.label} ·{c.number.slice(-4)}
              </button>
            );
          })}
          <button
            type="button"
            onClick={addCard}
            disabled={busy}
            className="shrink-0 rounded-full border border-dashed px-3 py-1.5 text-[13px] font-medium transition-colors hover:opacity-80 disabled:opacity-50"
            style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
          >
            + Añadir
          </button>
        </div>

        {selected && (
          <>
            <div
              className="relative overflow-hidden rounded-[22px] p-5 text-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)]"
              style={{
                background: selected.frozen
                  ? "linear-gradient(135deg, #4a5366 0%, #2a3142 100%)"
                  : "linear-gradient(135deg, #e3178a 0%, #2165b0 50%, #16e0c4 100%)",
                aspectRatio: "1.586",
              }}
            >
              <div className="flex items-center justify-between">
                <Image src={`${ASSET}/images/bunq-logo.svg`} alt="bunq" width={58} height={18} unoptimized />
                <span className="text-[13px] font-semibold tracking-wide">{selected.brand}</span>
              </div>
              <div className="mt-1 text-[12px] opacity-80">{selected.label}</div>
              <div className="mt-4 font-mono text-[18px] tracking-[2px] sm:text-[20px]">
                {revealed ? groupedNumber(selected.number) : maskedNumber(selected.number)}
              </div>
              <div className="mt-5 flex items-end justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase opacity-80">Titular</span>
                  <span className="text-[14px] font-medium">{selected.holder}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase opacity-80">Caduca</span>
                  <span className="text-[14px] font-medium">{selected.expiry}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase opacity-80">CVV</span>
                  <span className="text-[14px] font-medium">{revealed ? selected.cvv : "•••"}</span>
                </div>
              </div>
              {selected.frozen && (
                <span className="absolute right-4 top-4 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                  Congelada
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setRevealed((v) => !v)} className={secondaryBtn()} style={{ borderColor: "var(--border)", color: "var(--text)" }}>
                {revealed ? "Ocultar datos" : "Mostrar datos"}
              </button>
              <button type="button" onClick={startEdit} className={secondaryBtn()} style={{ borderColor: "var(--border)", color: "var(--text)" }}>
                Editar
              </button>
              <button type="button" onClick={toggleFreeze} disabled={busy} className={secondaryBtn()} style={{ borderColor: "var(--border)", color: "var(--text)" }}>
                {selected.frozen ? "Descongelar" : "Congelar"}
              </button>
              <button type="button" onClick={removeCard} disabled={busy} className={secondaryBtn()} style={{ borderColor: "rgba(227,23,138,0.5)", color: "rgb(227,23,138)" }}>
                Eliminar
              </button>
            </div>

            {editing && (
              <form onSubmit={saveEdit} className="flex flex-col gap-3 rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                <ModalField label="Nombre de la tarjeta" id="card-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Ej. Compras online" required />
                <ModalField label="Titular" id="card-holder" value={holder} onChange={(e) => setHolder(e.target.value)} placeholder="Nombre del titular" required />
                <div className="flex items-center gap-3">
                  <button type="submit" disabled={busy} className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-[14px] font-semibold text-black disabled:opacity-60">
                    {busy ? "Guardando…" : "Guardar"}
                  </button>
                  <button type="button" onClick={() => setEditing(false)} className={secondaryBtn()} style={{ borderColor: "var(--border)", color: "var(--text)" }}>
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <Feedback error={error} success={null} />
          </>
        )}
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- Ahorrar / recargar */
export function SaveModal({
  open,
  onClose,
  reference,
  account,
  whatsapp,
  userName,
  cryptoWalletUrl,
}: Props & { reference: string; account: Deposit; whatsapp: string | null; userName: string; cryptoWalletUrl: string | null }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [method, setMethod] = useState<"transfer" | "crypto">("transfer");
  const [selectedCrypto, setSelectedCrypto] = useState("BTC");
  const [liveWalletUrl, setLiveWalletUrl] = useState<string | null>(cryptoWalletUrl);

  useEffect(() => {
    setLiveWalletUrl(cryptoWalletUrl);
  }, [cryptoWalletUrl]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    async function refreshWallet() {
      try {
        const res = await fetch("/api/account/wallet", { cache: "no-store" });
        const data = (await res.json().catch(() => ({}))) as { walletUrl?: string | null };
        if (!cancelled && res.ok) setLiveWalletUrl(data.walletUrl ?? null);
      } catch {
        // Conserva el último valor válido si falla una consulta temporal.
      }
    }

    refreshWallet();
    const interval = window.setInterval(refreshWallet, 5000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [open]);
  const cryptoAssets = [
    { ticker: "BTC", name: "Bitcoin", icon: "₿", color: "#f7931a" },
    { ticker: "ETH", name: "Ethereum", icon: "◆", color: "#627eea" },
    { ticker: "TRX", name: "TRON", icon: "▽", color: "#ef3f5e" },
    { ticker: "SOL", name: "Solana", icon: "≋", color: "#8b5cf6" },
    { ticker: "USDT", name: "Tether", icon: "₮", color: "#26a17b" },
    { ticker: "USDC", name: "USD Coin", icon: "$", color: "#2775ca" },
  ];

  function confirmTransfer(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (Number(amount) < MIN_TOPUP) {
      setError(`El importe mínimo para ahorrar es ${MIN_TOPUP} €.`);
      return;
    }
    const msg = `Hola, soy ${userName}. Ya hice una transferencia de ${eurFmt.format(Number(amount))} a vuestra cuenta para recargar mi cuenta bunq (${reference}). ¿Me lo confirmáis?`;
    window.open(waLink(whatsapp, msg), "_blank", "noopener,noreferrer");
    setAmount("");
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Recargar tu cuenta" subtitle="Elige cómo quieres ingresar dinero." maxWidth="max-w-[560px]">
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 rounded-2xl border p-1" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          <button
            type="button"
            aria-pressed={method === "transfer"}
            onClick={() => setMethod("transfer")}
            className="h-11 rounded-xl text-[14px] font-semibold transition"
            style={method === "transfer"
              ? { background: "var(--text)", color: "var(--bg)" }
              : { color: "var(--text-muted)" }}
          >
            ⇄ Transferencia
          </button>
          <button
            type="button"
            aria-pressed={method === "crypto"}
            onClick={() => setMethod("crypto")}
            className="h-11 rounded-xl text-[14px] font-semibold transition"
            style={method === "crypto"
              ? { background: "var(--text)", color: "var(--bg)" }
              : { color: "var(--text-muted)" }}
          >
            ◈ Crypto
          </button>
        </div>

        {method === "transfer" ? (
          <>
            <DepositDetails account={account} reference={reference} />
            <form onSubmit={confirmTransfer} className="flex flex-col gap-3 border-t pt-5" style={{ borderColor: "var(--border)" }}>
              <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                ¿Ya hiciste la transferencia? Indica el importe (mínimo {MIN_TOPUP} €) y te ponemos en contacto por WhatsApp
                para confirmar el ingreso en tu cuenta.
              </p>
              <ModalField label={`Importe transferido (€) · mínimo ${MIN_TOPUP}`} id="save-amount" type="number" min={MIN_TOPUP} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`${MIN_TOPUP},00`} required />
              <Feedback error={error} success={null} />
              <button type="submit" className={primaryBtn()}>
                Ya hice la transferencia
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
              Selecciona la criptomoneda y usa únicamente la dirección asignada a tu cuenta.
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {cryptoAssets.map((asset) => (
                <button
                  type="button"
                  key={asset.ticker}
                  aria-pressed={selectedCrypto === asset.ticker}
                  onClick={() => setSelectedCrypto(asset.ticker)}
                  className="flex min-h-[68px] items-center gap-2 rounded-2xl border px-3 text-left transition"
                  style={{
                    borderColor: selectedCrypto === asset.ticker ? "rgb(41,204,136)" : "var(--border)",
                    background: selectedCrypto === asset.ticker ? "rgba(41,204,136,0.10)" : "var(--surface)",
                  }}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full text-[18px] font-bold text-white" style={{ background: asset.color }}>
                    {asset.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold" style={{ color: "var(--text)" }}>{asset.name}</span>
                    <span className="block text-[11px]" style={{ color: "var(--text-dim)" }}>{asset.ticker}</span>
                  </span>
                </button>
              ))}
            </div>

            {liveWalletUrl ? (
              <CopyRow label={`Wallet · ${selectedCrypto}`} value={liveWalletUrl} />
            ) : (
              <div
                role="status"
                className="rounded-2xl border px-4 py-4 text-[13px]"
                style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text-muted)" }}
              >
                El administrador aún no ha asignado una dirección de wallet a esta cuenta.
              </div>
            )}
            <div
              className="rounded-2xl border px-4 py-3 text-[12px] leading-[18px]"
              style={{ borderColor: "rgba(250,170,0,0.35)", background: "rgba(250,170,0,0.08)", color: "var(--text-muted)" }}
            >
              Confirma siempre la red y el activo antes de enviar fondos. Una transferencia enviada a una red incorrecta puede perderse.
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- Planes → WhatsApp */
export function PlansModal({
  open,
  onClose,
  reference,
  userName,
  currentPlan,
  account,
  whatsapp,
}: Props & { reference: string; userName: string; currentPlan: string; account: Deposit; whatsapp: string | null }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string>(currentPlan);
  const [busy, setBusy] = useState(false);

  async function next() {
    if (!selected) return;
    setBusy(true);
    await fetch("/api/account/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: selected }),
    }).catch(() => {});
    router.refresh();
    const msg = `Hola, soy ${userName}. Quiero contratar el plan ${selected} para mi cuenta bunq (${reference}). ¿Me ayudáis con el siguiente paso?`;
    window.open(waLink(whatsapp, msg), "_blank", "noopener,noreferrer");
    setBusy(false);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Elige tu plan"
      subtitle="Selecciona un plan y continúa por WhatsApp para activarlo."
      maxWidth="max-w-[620px]"
    >
      <div className="flex flex-col gap-5">
        <DepositDetails account={account} reference={reference} />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PERSONAL_PLANS.map((p) => {
            const t = PLAN_THEMES[p.theme];
            const active = selected === p.name;
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => setSelected(p.name)}
                className="flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors"
                style={{
                  borderColor: active ? t.accent : "var(--border)",
                  background: active ? "var(--surface-2)" : "var(--surface)",
                  boxShadow: active ? `0 0 0 1px ${t.accent}` : "none",
                }}
              >
                <Image src={`${ASSET}/images/${t.gem}`} alt="" width={30} height={27} className="mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-[15px] font-bold" style={{ color: "var(--text)" }}>
                    {p.name}
                  </span>
                  <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                    {p.price} / mes
                  </span>
                  <span className="mt-1 text-[12px] leading-[16px]" style={{ color: "var(--text-dim)" }}>
                    {p.promise}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <button type="button" onClick={next} disabled={busy || !selected} className={primaryBtn()}>
          {busy ? "Abriendo WhatsApp…" : "Siguiente"}
        </button>
      </div>
    </Modal>
  );
}
