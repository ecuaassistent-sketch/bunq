"use client";

import { useEffect, useState, type FormEvent } from "react";

type Props = {
  name: string;
  email: string;
  plan: string;
  onNameChange: (name: string) => void;
};

export function SettingsPanel({ name, email, plan, onNameChange }: Props) {
  const [open, setOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [newName, setNewName] = useState(name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function close() {
    if (busy) return;
    setOpen(false);
    setEditingName(false);
    setChangingPassword(false);
    setMessage("");
    setError("");
  }

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, busy]);

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/account/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar el nombre.");

      onNameChange(data.name);
      setNewName(data.name);
      setEditingName(false);
      setMessage("Tu nombre se ha actualizado correctamente.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ha ocurrido un error.");
    } finally {
      setBusy(false);
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo cambiar la contraseña.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setChangingPassword(false);
      setMessage("Tu contraseña se ha cambiado correctamente.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ha ocurrido un error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir configuración"
        title="Configuración"
        className="grid size-10 place-items-center rounded-full border transition hover:opacity-70"
        style={{ borderColor: "var(--border)", color: "var(--text)" }}
      >
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.09-.02a1.7 1.7 0 0 0-1.76.53l-.06.07h-3.4l-.03-.09a1.7 1.7 0 0 0-1.42-1.16l-.1-.01-1.7-2.94.06-.07A1.7 1.7 0 0 0 9.2 14.5l-.08-.05v-3.4l.08-.04a1.7 1.7 0 0 0 .34-1.88l-.06-.07 1.7-2.94.09.02a1.7 1.7 0 0 0 1.76-.53l.06-.07h3.4l.03.09a1.7 1.7 0 0 0 1.42 1.16l.1.01 1.7 2.94-.06.07A1.7 1.7 0 0 0 19.8 11.5l.08.05v3.4z" transform="translate(-2 -2) scale(1.17)" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Configuración de cuenta"
            className="flex max-h-[min(90dvh,760px)] w-full max-w-[520px] flex-col overflow-y-auto rounded-3xl border p-4 shadow-2xl sm:p-6"
            style={{
              background: "var(--surface-solid)",
              borderColor: "var(--border)",
              color: "var(--text)",
              animation: "bunqSettingsIn 220ms ease-out",
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-[1.5px]" style={{ color: "var(--text-dim)" }}>Tu espacio</p>
                <h2 className="mt-1 text-[24px] font-bold">Configuración</h2>
              </div>
              <button type="button" onClick={close} disabled={busy} aria-label="Cerrar configuración" className="grid size-10 place-items-center rounded-full border hover:opacity-70" style={{ borderColor: "var(--border)" }}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m18 6-12 12M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="mt-8 rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
              <div className="flex items-center gap-3">
                <div className="grid size-14 shrink-0 place-items-center rounded-full text-xl font-bold text-white" style={{ background: "linear-gradient(135deg,#16b99a,#087d68)" }}>
                  {name.trim().charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-semibold">{name}</p>
                  <p className="truncate text-[13px]" style={{ color: "var(--text-dim)" }}>{email}</p>
                  <span className="mt-1 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: "rgba(22,185,154,.14)", color: "#16b99a" }}>{plan}</span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-[1.4px]" style={{ color: "var(--text-dim)" }}>Mi cuenta</h3>

              <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">Nombre de usuario</p>
                    <p className="mt-1 text-[13px]" style={{ color: "var(--text-dim)" }}>Actualiza el nombre de tu perfil</p>
                  </div>
                  <button type="button" onClick={() => { setEditingName(!editingName); setChangingPassword(false); setError(""); setMessage(""); setNewName(name); }} className="text-[13px] font-semibold" style={{ color: "#16b99a" }}>
                    {editingName ? "Cancelar" : "Editar"}
                  </button>
                </div>
                {editingName && (
                  <form onSubmit={saveName} className="mt-4 flex flex-col gap-3">
                    <input value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={60} required minLength={2} placeholder="Tu nombre" className="h-11 rounded-xl border px-3 text-[14px] outline-none" style={{ background: "var(--surface-2)", borderColor: "var(--border)", color: "var(--text)" }} />
                    <button disabled={busy} className="h-11 rounded-full font-semibold text-white disabled:opacity-50" style={{ background: "#079c80" }}>{busy ? "Guardando..." : "Guardar nombre"}</button>
                  </form>
                )}
              </div>

              <div className="mt-3 rounded-2xl border p-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">Cambiar contraseña</p>
                    <p className="mt-1 text-[13px]" style={{ color: "var(--text-dim)" }}>Protege el acceso a tu cuenta</p>
                  </div>
                  <button type="button" onClick={() => { setChangingPassword(!changingPassword); setEditingName(false); setError(""); setMessage(""); }} className="text-[13px] font-semibold" style={{ color: "#16b99a" }}>
                    {changingPassword ? "Cancelar" : "Cambiar"}
                  </button>
                </div>
                {changingPassword && (
                  <form onSubmit={savePassword} className="mt-4 flex flex-col gap-3">
                    <input type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required placeholder="Contraseña actual" className="h-11 rounded-xl border px-3 text-[14px] outline-none" style={{ background: "var(--surface-2)", borderColor: "var(--border)", color: "var(--text)" }} />
                    <input type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} placeholder="Nueva contraseña (mín. 8)" className="h-11 rounded-xl border px-3 text-[14px] outline-none" style={{ background: "var(--surface-2)", borderColor: "var(--border)", color: "var(--text)" }} />
                    <input type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} placeholder="Repite la nueva contraseña" className="h-11 rounded-xl border px-3 text-[14px] outline-none" style={{ background: "var(--surface-2)", borderColor: "var(--border)", color: "var(--text)" }} />
                    <button disabled={busy} className="h-11 rounded-full font-semibold text-white disabled:opacity-50" style={{ background: "#079c80" }}>{busy ? "Actualizando..." : "Actualizar contraseña"}</button>
                  </form>
                )}
              </div>
            </div>

            {error && <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-[13px] text-red-500">{error}</p>}
            {message && <p role="status" className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-[13px] text-emerald-600">{message}</p>}

            <div className="mt-auto pt-8">
              <button type="button" onClick={close} disabled={busy} className="h-12 w-full rounded-full border text-[14px] font-semibold transition hover:opacity-70 disabled:opacity-50" style={{ borderColor: "var(--border)" }}>
                Cerrar configuración
              </button>
            </div>
          </aside>
          <style jsx>{`
            @keyframes bunqSettingsIn {
              from { transform: translateX(24px); opacity: .7; }
              to { transform: translateX(0); opacity: 1; }
            }
            @media (prefers-reduced-motion: reduce) {
              aside { animation: none !important; }
            }
          `}</style>
        </div>
      )}
    </>
  );
}
