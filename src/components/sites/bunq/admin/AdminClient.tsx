"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ASSET, LINKS } from "../data";
import { eurFmt } from "../bankDetails";
import { Modal } from "../dashboard/Modal";
import { ThemeToggle } from "../dashboard/ThemeToggle";
import type { AdminClient as Client, AdminCard, AdminMovement } from "@/lib/admin";
import type { Deposit } from "@/lib/account";
import FichaCliente from "@/components/ficha/FichaCliente";
import { SupportChat } from "@/components/sites/bunq/SupportChat";

/** Categorías de movimiento → icono válido (los .svg existen en public/sites/bunq/icons). */
const MOVEMENT_CATEGORIES = [
  { icon: "cuenta-de-ahorro", label: "Ingreso / ahorro" },
  { icon: "pagos", label: "Pago / compra" },
  { icon: "pagos-2", label: "Suscripción" },
] as const;

function toDateInput(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

type Props = {
  clients: Client[];
  statuses: string[];
  planNames: string[];
};

const STATUS_COLOR: Record<string, string> = {
  Activa: "rgb(41,204,136)",
  Pendiente: "rgb(250,170,0)",
  Suspendida: "rgb(255,120,0)",
  Bloqueada: "rgb(227,23,138)",
};

const inputCls =
  "h-11 w-full rounded-xl border px-3 text-[15px] outline-none transition-colors focus:border-[var(--border-strong)]";
const fieldStyle = { background: "var(--surface-solid)", borderColor: "var(--border-strong, var(--border))", color: "var(--text)" } as const;
/** Bloquea el autocompletado del navegador y de gestores de contraseñas en los campos del admin. */
const noFill = {
  autoComplete: "off",
  spellCheck: false,
  "data-1p-ignore": "true",
  "data-lpignore": "true",
  "data-form-type": "other",
} as const;
const panel = { background: "var(--surface-solid)", borderColor: "var(--border-strong, var(--border))" } as const;

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[12px] font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className="inline-flex rounded-full px-3 py-1 text-[12px] font-semibold text-white"
      style={{ background: STATUS_COLOR[status] ?? "rgb(120,120,128)" }}
    >
      {status}
    </span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-[13px] font-semibold uppercase tracking-[0.6px]" style={{ color: "var(--text-dim)" }}>
      {children}
    </h3>
  );
}

function ReadRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="text-[13px]" style={{ color: "var(--text-dim)" }}>
        {label}
      </span>
      <span className={`text-right text-[14px] ${mono ? "font-mono text-[13px]" : ""}`} style={{ color: "var(--text)" }}>
        {value}
      </span>
    </div>
  );
}

function Feedback({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold"
      style={{
        background: msg.ok ? "rgba(41,204,136,0.16)" : "rgba(227,23,138,0.16)",
        color: msg.ok ? "rgb(31,170,112)" : "rgb(227,23,138)",
      }}
    >
      <span aria-hidden>{msg.ok ? "✓" : "✕"}</span>
      {msg.text}
    </span>
  );
}

/* --------------------------------- Create --------------------------------- */

function CreateUserModal({
  open,
  onClose,
  planNames,
  statuses,
}: {
  open: boolean;
  onClose: () => void;
  planNames: string[];
  statuses: string[];
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [plan, setPlan] = useState(planNames[0] ?? "bunq Core");
  const [status, setStatus] = useState(statuses[0] ?? "Activa");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, plan, status }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      setMsg({ ok: true, text: "Usuario creado correctamente." });
      setEmail("");
      setPassword("");
      setName("");
      router.refresh();
    } else {
      setMsg({ ok: false, text: data.error ?? "No se pudo crear." });
    }
    setBusy(false);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Crear usuario"
      subtitle="Alta rápida para la persona: basta un correo y una contraseña."
      maxWidth="max-w-[520px]"
    >
      <form autoComplete="off" onSubmit={submit} className="flex flex-col gap-4">
        <Labeled label="Correo electrónico">
          <input
            className={inputCls}
            style={fieldStyle} {...noFill}
            type="text"
            inputMode="email"
            placeholder="persona@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Labeled>
        <Labeled label="Contraseña (mín. 6 caracteres)">
          <input
            className={inputCls}
            style={fieldStyle} {...noFill}
            placeholder="Contraseña para la persona"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Labeled>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Labeled label="Nombre (opcional)">
            <input
              className={inputCls}
              style={fieldStyle} {...noFill}
              placeholder="Se deduce del correo si lo dejas vacío"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Labeled>
          <Labeled label="Plan">
            <select className={inputCls} style={fieldStyle} {...noFill} value={plan} onChange={(e) => setPlan(e.target.value)}>
              {planNames.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Labeled>
        </div>
        <Labeled label="Estado de la cuenta">
          <select className={inputCls} style={fieldStyle} {...noFill} value={status} onChange={(e) => setStatus(e.target.value)}>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Labeled>
        <div className="mt-1 flex items-center gap-3">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-[15px] font-semibold text-black disabled:opacity-60"
          >
            {busy ? "Creando…" : "Crear usuario"}
          </button>
          <Feedback msg={msg} />
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------- Movimientos ------------------------------ */

function StatChip({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-2xl border px-4 py-3" style={panel}>
      <span className="text-[11px] uppercase tracking-[0.5px]" style={{ color: "var(--text-dim)" }}>
        {label}
      </span>
      <span className="text-[17px] font-bold tabular-nums" style={{ color: color ?? "var(--text)" }}>
        {value}
      </span>
    </div>
  );
}

function MovementRow({ m }: { m: AdminMovement }) {
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState<"ingreso" | "gasto">(m.amount >= 0 ? "ingreso" : "gasto");
  const [amount, setAmount] = useState(String(Math.abs(m.amount)));
  const [desc, setDesc] = useState(m.description);
  const [date, setDate] = useState(toDateInput(m.created_at));
  const [icon, setIcon] = useState(
    MOVEMENT_CATEGORIES.some((c) => c.icon === m.icon) ? m.icon : MOVEMENT_CATEGORIES[0].icon,
  );
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/admin/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op: "update", id: m.id, type, amount: Number(amount.replace(",", ".")), description: desc, date, icon }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      setEdit(false);
      router.refresh();
    } else {
      setErr(data.error ?? "No se pudo guardar.");
    }
    setBusy(false);
  }

  async function remove() {
    setBusy(true);
    const res = await fetch("/api/admin/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op: "delete", id: m.id }),
    });
    if (res.ok) router.refresh();
    else setBusy(false);
  }

  if (edit) {
    return (
      <li className="flex flex-col gap-3 border-t py-3 first:border-t-0" style={{ borderColor: "var(--border)" }}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select className={inputCls} style={fieldStyle} {...noFill} value={type} onChange={(e) => setType(e.target.value as "ingreso" | "gasto")}>
            <option value="ingreso">Ingreso (+)</option>
            <option value="gasto">Gasto (−)</option>
          </select>
          <input className={inputCls} style={fieldStyle} {...noFill} inputMode="decimal" placeholder="Cantidad" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <input className={`${inputCls} sm:col-span-2`} style={fieldStyle} {...noFill} placeholder="Motivo" value={desc} onChange={(e) => setDesc(e.target.value)} />
          <input className={inputCls} style={fieldStyle} {...noFill} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <select className={inputCls} style={fieldStyle} {...noFill} value={icon} onChange={(e) => setIcon(e.target.value)}>
            {MOVEMENT_CATEGORIES.map((c) => (
              <option key={c.icon} value={c.icon}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-[13px] font-semibold text-black disabled:opacity-60"
          >
            {busy ? "Guardando…" : "Guardar"}
          </button>
          <button
            type="button"
            onClick={() => setEdit(false)}
            className="inline-flex h-9 items-center justify-center rounded-full border px-4 text-[13px] font-medium"
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            Cancelar
          </button>
          {err && <span className="text-[12px]" style={{ color: "rgb(227,23,138)" }}>{err}</span>}
        </div>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 border-t py-3 first:border-t-0" style={{ borderColor: "var(--border)" }}>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[14px] font-medium" style={{ color: "var(--text)" }}>
          {m.description}
        </span>
        <span className="text-[12px]" style={{ color: "var(--text-dim)" }}>
          {new Date(m.created_at).toLocaleDateString("es-ES")}
        </span>
      </div>
      <span
        className="text-[14px] font-semibold tabular-nums"
        style={{ color: m.amount > 0 ? "rgb(31,170,112)" : "var(--text)" }}
      >
        {m.amount > 0 ? "+" : ""}
        {eurFmt.format(m.amount)}
      </span>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setEdit(true)} className="text-[12px] underline" style={{ color: "var(--text-dim)" }}>
          Editar
        </button>
        <button type="button" onClick={remove} disabled={busy} className="text-[12px] underline disabled:opacity-50" style={{ color: "rgb(227,23,138)" }}>
          Eliminar
        </button>
      </div>
    </li>
  );
}

function MovementsSection({ client }: { client: Client }) {
  const router = useRouter();
  const income = client.movements.reduce((s, m) => (m.amount > 0 ? s + m.amount : s), 0);
  const expense = client.movements.reduce((s, m) => (m.amount < 0 ? s - m.amount : s), 0);

  const [type, setType] = useState<"ingreso" | "gasto">("ingreso");
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState("");
  const [icon, setIcon] = useState<string>(MOVEMENT_CATEGORIES[0].icon);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        op: "add",
        userId: client.id,
        type,
        amount: Number(amount.replace(",", ".")),
        description: desc,
        date: date || undefined,
        icon,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      setMsg({ ok: true, text: "Movimiento añadido" });
      setAmount("");
      setDesc("");
      setDate("");
      router.refresh();
    } else {
      setMsg({ ok: false, text: data.error ?? "No se pudo añadir." });
    }
    setBusy(false);
  }

  return (
    <section className="flex flex-col gap-3 border-t pt-6" style={{ borderColor: "var(--border)" }}>
      <SectionTitle>Movimientos (ingresos y gastos)</SectionTitle>
      <div className="grid grid-cols-3 gap-3">
        <StatChip label="Saldo disponible" value={eurFmt.format(client.balance)} />
        <StatChip label="Ingresos" value={eurFmt.format(income)} color="rgb(31,170,112)" />
        <StatChip label="Gastos" value={eurFmt.format(expense)} color="rgb(227,23,138)" />
      </div>
      <p className="text-[12px]" style={{ color: "var(--text-dim)" }}>
        Ingresos y gastos se calculan de los movimientos. El saldo disponible se edita arriba, en “Datos de la cuenta”.
      </p>

      <form autoComplete="off" onSubmit={add} className="mt-1 grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-2" style={panel}>
        <Labeled label="Tipo">
          <select className={inputCls} style={fieldStyle} {...noFill} value={type} onChange={(e) => setType(e.target.value as "ingreso" | "gasto")}>
            <option value="ingreso">Ingreso (+)</option>
            <option value="gasto">Gasto (−)</option>
          </select>
        </Labeled>
        <Labeled label="Cantidad (€)">
          <input className={inputCls} style={fieldStyle} {...noFill} inputMode="decimal" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Labeled>
        <div className="sm:col-span-2">
          <Labeled label="Motivo">
            <input className={inputCls} style={fieldStyle} {...noFill} placeholder="Ej. Nómina, Supermercado, Transferencia recibida…" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </Labeled>
        </div>
        <Labeled label="Fecha (opcional)">
          <input className={inputCls} style={fieldStyle} {...noFill} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Labeled>
        <Labeled label="Categoría">
          <select className={inputCls} style={fieldStyle} {...noFill} value={icon} onChange={(e) => setIcon(e.target.value)}>
            {MOVEMENT_CATEGORIES.map((c) => (
              <option key={c.icon} value={c.icon}>
                {c.label}
              </option>
            ))}
          </select>
        </Labeled>
        <div className="sm:col-span-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-[14px] font-semibold text-black disabled:opacity-60"
          >
            {busy ? "Añadiendo…" : "+ Añadir movimiento"}
          </button>
          <Feedback msg={msg} />
        </div>
      </form>

      <ul className="flex flex-col">
        {client.movements.length === 0 && (
          <li className="py-4 text-center text-[13px]" style={{ color: "var(--text-dim)" }}>
            Sin movimientos. Añade el primero arriba.
          </li>
        )}
        {client.movements.map((m) => (
          <MovementRow key={m.id} m={m} />
        ))}
      </ul>
    </section>
  );
}

/* --------------------------------- Detail --------------------------------- */

export function ClientDetailView({
  client,
  cards,
  statuses,
  planNames,
  defaultDeposit,
}: {
  client: Client;
  cards: AdminCard[];
  statuses: string[];
  planNames: string[];
  defaultDeposit: Deposit;
}) {
  const router = useRouter();

  // Datos de la cuenta
  const [name, setName] = useState(client.name);
  const [email, setEmail] = useState(client.email);
  const [plan, setPlan] = useState(client.plan);
  const [status, setStatus] = useState(client.status);
  const [role, setRole] = useState(client.role);
  const [balance, setBalance] = useState(String(client.balance));
  const [iban, setIban] = useState(client.iban);
  const [whatsapp, setWhatsapp] = useState(client.whatsapp ?? "");
  const [cardsEnabled, setCardsEnabled] = useState(client.cards_enabled);
  const [savingData, setSavingData] = useState(false);
  const [dataMsg, setDataMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Contraseña
  const [newPass, setNewPass] = useState("");
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Datos de pago (depósito)
  const [dep, setDep] = useState<Deposit>(client.deposit ?? defaultDeposit);
  const [savingDep, setSavingDep] = useState(false);
  const [depMsg, setDepMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Wallet crypto asignada a este cliente
  const [cryptoWalletUrl, setCryptoWalletUrl] = useState(client.crypto_wallet_url ?? "");
  const [savingWallet, setSavingWallet] = useState(false);
  const [walletMsg, setWalletMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Eliminar
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [delMsg, setDelMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const isAdminRow = client.role === "admin";

  async function saveData(e: React.FormEvent) {
    e.preventDefault();
    setSavingData(true);
    setDataMsg(null);
    const payload: Record<string, unknown> = { userId: client.id, name, email, plan, status, role, iban, whatsapp, cardsEnabled };
    // El saldo solo se envía si es un número válido (acepta coma decimal). Vacío = no se toca.
    const b = Number(balance.replace(",", "."));
    if (balance.trim() !== "" && Number.isFinite(b)) payload.balance = b;
    const res = await fetch("/api/admin/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setDataMsg(res.ok ? { ok: true, text: "Cambios guardados" } : { ok: false, text: data.error ?? "No se pudo guardar." });
    if (res.ok) router.refresh();
    setSavingData(false);
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPass(true);
    setPassMsg(null);
    const res = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: client.id, password: newPass }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      setPassMsg({ ok: true, text: "Contraseña actualizada." });
      setNewPass("");
      router.refresh();
    } else {
      setPassMsg({ ok: false, text: data.error ?? "No se pudo actualizar." });
    }
    setSavingPass(false);
  }

  async function saveDeposit(e: React.FormEvent) {
    e.preventDefault();
    setSavingDep(true);
    setDepMsg(null);
    const res = await fetch("/api/admin/deposit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: client.id, ...dep }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setDepMsg(res.ok ? { ok: true, text: "Datos de pago guardados." } : { ok: false, text: data.error ?? "No se pudo guardar." });
    if (res.ok) router.refresh();
    setSavingDep(false);
  }

  async function saveCryptoWallet(e: React.FormEvent) {
    e.preventDefault();
    setSavingWallet(true);
    setWalletMsg(null);
    const res = await fetch("/api/admin/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: client.id, walletUrl: cryptoWalletUrl }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setWalletMsg(res.ok ? { ok: true, text: "Wallet guardada." } : { ok: false, text: data.error ?? "No se pudo guardar." });
    if (res.ok) router.refresh();
    setSavingWallet(false);
  }

  async function doDelete() {
    setDeleting(true);
    setDelMsg(null);
    const res = await fetch("/api/admin/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: client.id }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      router.push("/admin");
      router.refresh();
      return;
    }
    setDelMsg({ ok: false, text: data.error ?? "No se pudo eliminar." });
    setDeleting(false);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push(LINKS.home);
    router.refresh();
  }

  return (
    <div className="bunq-app">
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-[26px]"
        style={{ borderColor: "var(--border)", background: "color-mix(in oklab, var(--bg) 72%, transparent)" }}
      >
        <div className="mx-auto flex max-w-[760px] items-center justify-between px-4 py-4 md:px-6">
          <Link href="/admin" className="flex items-center gap-3">
            <Image src={`${ASSET}/images/bunq-logo.svg`} alt="bunq" width={74} height={22} unoptimized className="bunq-logo-img" />
            <span className="text-[14px] font-semibold" style={{ color: "var(--text)" }}>
              Administración
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/admin"
              className="inline-flex h-10 items-center rounded-full border px-4 text-[14px] font-medium"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              ← Usuarios
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 items-center rounded-full border px-4 text-[14px] font-medium"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 py-8 md:px-6 md:py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold tracking-[-0.5px] md:text-[30px]" style={{ color: "var(--text)" }}>
              {client.name}
            </h1>
            <p className="text-[14px]" style={{ color: "var(--text-muted)" }}>
              {client.email}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
            <FichaCliente
              nombre={name}
              correo={email}
              identificador={client.id}
              estado={status}
              contrasena={client.password}
              ultimoCambio={new Date(client.created_at).toLocaleString("es-ES")}
            />
          </div>
        </div>
        <div className="flex flex-col gap-7">
          {/* Datos de la cuenta */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <SectionTitle>Datos de la cuenta</SectionTitle>
            <StatusBadge status={status} />
          </div>
          <form autoComplete="off" onSubmit={saveData} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Labeled label="Nombre">
              <input className={inputCls} style={fieldStyle} {...noFill} value={name} onChange={(e) => setName(e.target.value)} />
            </Labeled>
            <Labeled label="Correo electrónico">
              <input className={inputCls} style={fieldStyle} {...noFill} type="text" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Labeled>
            <Labeled label="Plan">
              <select className={inputCls} style={fieldStyle} {...noFill} value={plan} onChange={(e) => setPlan(e.target.value)}>
                {!planNames.includes(plan) && <option value={plan}>{plan}</option>}
                {planNames.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </Labeled>
            <Labeled label="Estado">
              <select className={inputCls} style={fieldStyle} {...noFill} value={status} onChange={(e) => setStatus(e.target.value)}>
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Labeled>
            <Labeled label="Rol">
              <select className={inputCls} style={fieldStyle} {...noFill} value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="client">client</option>
                <option value="admin">admin</option>
              </select>
            </Labeled>
            <Labeled label="Saldo (€)">
              <input className={inputCls} style={fieldStyle} {...noFill} type="text" inputMode="decimal" value={balance} onChange={(e) => setBalance(e.target.value)} />
            </Labeled>
            <div className="sm:col-span-2">
              <Labeled label="IBAN">
                <input className={`${inputCls} font-mono text-[14px]`} style={fieldStyle} {...noFill} value={iban} onChange={(e) => setIban(e.target.value)} />
              </Labeled>
            </div>
            <div className="sm:col-span-2">
              <Labeled label="WhatsApp de contacto (solo dígitos, con prefijo país)">
                <input
                  className={inputCls}
                  style={fieldStyle}
                  {...noFill}
                  inputMode="tel"
                  placeholder="Ej. 34600000000 — vacío usa el número global por defecto"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </Labeled>
            </div>
            <div className="sm:col-span-2">
              <label
                className="flex items-start gap-3 rounded-2xl border p-4"
                style={{ background: "var(--surface)", borderColor: cardsEnabled ? "rgb(41,204,136)" : "var(--border)" }}
              >
                <input
                  type="checkbox"
                  className="mt-0.5 size-5 accent-[rgb(41,204,136)]"
                  checked={cardsEnabled}
                  onChange={(e) => setCardsEnabled(e.target.checked)}
                />
                <span className="flex flex-col">
                  <span className="text-[14px] font-semibold" style={{ color: "var(--text)" }}>
                    Tarjetas activadas (tras el pago del plan)
                  </span>
                  <span className="text-[12px]" style={{ color: "var(--text-dim)" }}>
                    Al activarlas, el cliente podrá añadir y gestionar tarjetas. Si aún no tiene ninguna,
                    se le creará una tarjeta bunq automáticamente la próxima vez que entre.
                  </span>
                </span>
              </label>
            </div>
            <div className="sm:col-span-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={savingData}
                className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-[14px] font-semibold text-black disabled:opacity-60"
              >
                {savingData ? "Guardando…" : "Guardar cambios"}
              </button>
              <Feedback msg={dataMsg} />
            </div>
          </form>
        </section>

        {/* Movimientos */}
        <MovementsSection client={client} />

        {/* Contraseña de demostración */}
        <section className="flex flex-col gap-3 border-t pt-6" style={{ borderColor: "var(--border)" }}>
          <SectionTitle>Contraseña</SectionTitle>
          <p className="text-[13px]" style={{ color: "var(--text-dim)" }}>
            Esta demo conserva una copia en texto plano para que el administrador pueda visualizarla. No usar con cuentas reales.
          </p>
          <form autoComplete="off" onSubmit={savePassword} className="flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <Labeled label="Nueva contraseña">
                <input
                  className={inputCls}
                  style={fieldStyle} {...noFill}
                  placeholder="Mín. 6 caracteres"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                />
              </Labeled>
            </div>
            <button
              type="submit"
              disabled={savingPass || newPass.length < 6}
              className="inline-flex h-11 items-center justify-center rounded-full border px-5 text-[14px] font-semibold disabled:opacity-50"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              {savingPass ? "Cambiando…" : "Cambiar contraseña"}
            </button>
            <Feedback msg={passMsg} />
          </form>
        </section>

        {/* Soporte */}
        <section className="flex flex-col gap-3 border-t pt-6" style={{ borderColor: "var(--border)" }}>
          <SectionTitle>Soporte del cliente</SectionTitle>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4" style={panel}>
            <div>
              <p className="text-[14px] font-semibold" style={{ color: "var(--text)" }}>
                Conversación privada
              </p>
              <p className="mt-1 text-[12px]" style={{ color: "var(--text-dim)" }}>
                Envía mensajes y adjuntos directamente a {client.name}.
              </p>
            </div>
            <SupportChat admin userId={client.id} clientName={name} compact />
          </div>
        </section>

        {/* Tarjetas del cliente */}
        <section className="flex flex-col gap-3 border-t pt-6" style={{ borderColor: "var(--border)" }}>
          <SectionTitle>Tarjetas del cliente ({cards.length})</SectionTitle>
          {cards.length === 0 && (
            <p className="text-[13px]" style={{ color: "var(--text-dim)" }}>
              {client.cards_enabled
                ? "Aún sin tarjetas. Se creará una tarjeta bunq automáticamente la próxima vez que el cliente entre."
                : "Sin tarjetas. Activa las tarjetas arriba (tras el pago del plan) para que el cliente pueda tenerlas."}
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {cards.map((cc) => (
              <div key={cc.id} className="rounded-2xl border p-4" style={panel}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold" style={{ color: "var(--text)" }}>
                    {cc.label}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                    style={
                      cc.frozen
                        ? { background: "rgba(0,136,255,0.15)", color: "rgb(0,136,255)" }
                        : { background: "rgba(41,204,136,0.15)", color: "rgb(31,170,112)" }
                    }
                  >
                    {cc.frozen ? "Congelada" : "Activa"}
                  </span>
                </div>
                <ReadRow label="Emisor" value={cc.brand} />
                <ReadRow label="Número" value={cc.number} mono />
                <ReadRow label="Titular" value={cc.holder} />
                <ReadRow label="Caducidad" value={cc.expiry} mono />
                <ReadRow label="CVV" value={cc.cvv} mono />
              </div>
            ))}
          </div>
        </section>

        {/* Datos de pago */}
        <section className="flex flex-col gap-3 border-t pt-6" style={{ borderColor: "var(--border)" }}>
          <SectionTitle>Datos de pago (depósito)</SectionTitle>
          {!client.deposit && (
            <p className="text-[12px]" style={{ color: "var(--text-dim)" }}>
              Usando los datos por defecto. Al guardar se crearán específicos para esta persona.
            </p>
          )}
          <form autoComplete="off" onSubmit={saveDeposit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Labeled label="Beneficiario">
              <input className={inputCls} style={fieldStyle} {...noFill} value={dep.beneficiary} onChange={(e) => setDep({ ...dep, beneficiary: e.target.value })} />
            </Labeled>
            <Labeled label="Banco">
              <input className={inputCls} style={fieldStyle} {...noFill} value={dep.bank} onChange={(e) => setDep({ ...dep, bank: e.target.value })} />
            </Labeled>
            <Labeled label="IBAN">
              <input className={`${inputCls} font-mono text-[14px]`} style={fieldStyle} {...noFill} value={dep.iban} onChange={(e) => setDep({ ...dep, iban: e.target.value })} />
            </Labeled>
            <Labeled label="BIC / SWIFT">
              <input className={inputCls} style={fieldStyle} {...noFill} value={dep.bic} onChange={(e) => setDep({ ...dep, bic: e.target.value })} />
            </Labeled>
            <Labeled label="País">
              <input className={inputCls} style={fieldStyle} {...noFill} value={dep.country} onChange={(e) => setDep({ ...dep, country: e.target.value })} />
            </Labeled>
            <div className="sm:col-span-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={savingDep}
                className="inline-flex h-10 items-center justify-center rounded-full border px-5 text-[14px] font-semibold disabled:opacity-60"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                {savingDep ? "Guardando…" : "Guardar datos de pago"}
              </button>
              <Feedback msg={depMsg} />
            </div>
          </form>
        </section>

        {/* Wallet crypto */}
        <section className="flex flex-col gap-3 border-t pt-6" style={{ borderColor: "var(--border)" }}>
          <SectionTitle>Wallet crypto del cliente</SectionTitle>
          <p className="text-[13px]" style={{ color: "var(--text-dim)" }}>
            Esta dirección se muestra solo a este cliente en la pestaña Crypto de “Depositar”.
          </p>
          <form autoComplete="off" onSubmit={saveCryptoWallet} className="flex flex-col gap-3">
            <Labeled label="URL de la wallet">
              <input
                className={`${inputCls} font-mono text-[13px]`}
                style={fieldStyle}
                {...noFill}
                type="url"
                inputMode="url"
                placeholder="https://..."
                value={cryptoWalletUrl}
                onChange={(e) => setCryptoWalletUrl(e.target.value)}
              />
            </Labeled>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={savingWallet}
                className="inline-flex h-10 items-center justify-center rounded-full border px-5 text-[14px] font-semibold disabled:opacity-60"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                {savingWallet ? "Guardando…" : "Guardar wallet"}
              </button>
              {cryptoWalletUrl && (
                <button
                  type="button"
                  onClick={() => setCryptoWalletUrl("")}
                  className="inline-flex h-10 items-center justify-center rounded-full px-3 text-[13px] font-medium"
                  style={{ color: "rgb(227,23,138)" }}
                >
                  Quitar wallet
                </button>
              )}
              <Feedback msg={walletMsg} />
            </div>
          </form>
        </section>

        {/* Registro */}
        <section className="flex flex-col gap-2 border-t pt-6" style={{ borderColor: "var(--border)" }}>
          <SectionTitle>Información del registro</SectionTitle>
          <div className="rounded-2xl border p-4" style={panel}>
            <ReadRow label="ID" value={client.id} mono />
            <ReadRow label="Alta" value={new Date(client.created_at).toLocaleString("es-ES")} />
            <ReadRow label="Movimientos" value={String(client.tx_count)} />
          </div>
        </section>

        {/* Eliminar */}
        <section className="flex flex-col gap-3 border-t pt-6" style={{ borderColor: "var(--border)" }}>
          <SectionTitle>Eliminar usuario</SectionTitle>
          {isAdminRow && (
            <p className="text-[12px]" style={{ color: "var(--text-dim)" }}>
              Las cuentas de administrador no se pueden eliminar.
            </p>
          )}
          {!confirmDelete ? (
            <button
              type="button"
              disabled={isAdminRow}
              onClick={() => setConfirmDelete(true)}
              className="inline-flex h-10 w-fit items-center justify-center rounded-full border px-5 text-[14px] font-semibold disabled:opacity-40"
              style={{ borderColor: "rgb(227,23,138)", color: "rgb(227,23,138)" }}
            >
              Eliminar este usuario
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[14px]" style={{ color: "var(--text)" }}>
                ¿Seguro? Se borrará todo (tarjeta, movimientos, datos de pago).
              </span>
              <button
                type="button"
                disabled={deleting}
                onClick={doDelete}
                className="inline-flex h-10 items-center justify-center rounded-full px-5 text-[14px] font-semibold text-white disabled:opacity-60"
                style={{ background: "rgb(227,23,138)" }}
              >
                {deleting ? "Eliminando…" : "Sí, eliminar"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="inline-flex h-10 items-center justify-center rounded-full border px-5 text-[14px] font-medium"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                Cancelar
              </button>
              <Feedback msg={delMsg} />
            </div>
          )}
        </section>
        </div>
      </main>
    </div>
  );
}

/* ---------------------------------- Shell --------------------------------- */

export function AdminClient({ clients, statuses, planNames }: Props) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [liveUsers, setLiveUsers] = useState<Record<string, { online: boolean; unreadCount: number }>>({});

  useEffect(() => {
    let stopped = false;
    async function refreshSupportStatus() {
      try {
        const res = await fetch("/api/support/status", { cache: "no-store" });
        const data = (await res.json().catch(() => ({}))) as {
          users?: { id: string; online: boolean; unreadCount: number }[];
        };
        if (!stopped && res.ok) {
          setLiveUsers(Object.fromEntries((data.users ?? []).map((item) => [item.id, item])));
        }
      } catch {
        // Conserva el último estado si falla una consulta temporal.
      }
    }
    void refreshSupportStatus();
    const interval = window.setInterval(refreshSupportStatus, 2000);
    return () => {
      stopped = true;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      router.refresh();
    }, 5000);

    return () => window.clearInterval(interval);
  }, [router]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push(LINKS.home);
    router.refresh();
  }

  return (
    <div className="bunq-app">
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-[26px]"
        style={{ borderColor: "var(--border)", background: "color-mix(in oklab, var(--bg) 72%, transparent)" }}
      >
        <div className="mx-auto flex max-w-[1120px] items-center justify-between px-4 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <Image src={`${ASSET}/images/bunq-logo.svg`} alt="bunq" width={74} height={22} unoptimized className="bunq-logo-img" />
            <span className="text-[14px] font-semibold" style={{ color: "var(--text)" }}>
              Administración
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 items-center rounded-full border px-4 text-[14px] font-medium"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-4 py-8 md:px-6 md:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.6px] md:text-[34px]" style={{ color: "var(--text)" }}>
              Gestión de usuarios
            </h1>
            <p className="mt-1 text-[14px]" style={{ color: "var(--text-dim)" }}>
              {clients.length} {clients.length === 1 ? "usuario registrado" : "usuarios registrados"} · pulsa una fila
              para ver y editar todos sus datos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-[15px] font-semibold text-black"
          >
            + Crear usuario
          </button>
        </div>

        <div className="mt-6 overflow-x-auto rounded-[20px] border" style={panel}>
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                {["Nombre", "Correo", "Plan", "Estado", "Alta", ""].map((h, idx) => (
                  <th
                    key={idx}
                    className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.5px]"
                    style={{ color: "var(--text-dim)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => router.push(`/admin/${c.id}`)}
                  className="cursor-pointer border-b transition-colors last:border-0 hover:bg-[var(--surface-2)]"
                  style={{ borderColor: "var(--border)" }}
                >
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2">
                      {liveUsers[c.id] && (
                        <span
                          className="relative grid size-2.5 shrink-0 place-items-center"
                          title={liveUsers[c.id].online ? "Cliente en línea" : "Cliente fuera de línea"}
                          aria-label={liveUsers[c.id].online ? "Cliente en línea" : "Cliente fuera de línea"}
                        >
                          {liveUsers[c.id].online && (
                            <span className="absolute size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                          )}
                          <span
                            className="size-2.5 rounded-full border border-white/60"
                            style={{ background: liveUsers[c.id].online ? "rgb(41,204,136)" : "rgb(142,142,147)" }}
                          />
                        </span>
                      )}
                      <span className="text-[14px] font-medium" style={{ color: "var(--text)" }}>
                        {c.name}
                      </span>
                      {(liveUsers[c.id]?.unreadCount ?? 0) > 0 && (
                        <span
                          className="grid min-h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] font-bold text-white"
                          style={{ background: "#e31c79" }}
                          title={`${liveUsers[c.id].unreadCount} mensaje${liveUsers[c.id].unreadCount === 1 ? "" : "s"} sin leer`}
                        >
                          {liveUsers[c.id].unreadCount > 9 ? "9+" : liveUsers[c.id].unreadCount}
                        </span>
                      )}
                      {c.role === "admin" && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                          style={{ background: "var(--surface-2)", color: "var(--text-muted)" }}
                        >
                          admin
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[14px]" style={{ color: "var(--text-muted)" }}>
                    {c.email}
                  </td>
                  <td className="px-4 py-3 text-[14px]" style={{ color: "var(--text)" }}>
                    {c.plan}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3 text-[13px]" style={{ color: "var(--text-muted)" }}>
                    {new Date(c.created_at).toLocaleDateString("es-ES")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-[13px] font-medium underline" style={{ color: "var(--text-dim)" }}>
                      Ver / editar
                    </span>
                  </td>
                </tr>
              ))}
              {clients.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[14px]" style={{ color: "var(--text-dim)" }}>
                    No hay usuarios todavía. Pulsa “Crear usuario” para añadir el primero.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      <CreateUserModal open={creating} onClose={() => setCreating(false)} planNames={planNames} statuses={statuses} />
    </div>
  );
}
