"use client";

import { createPortal } from "react-dom";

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
        className="group grid size-10 shrink-0 place-items-center rounded-full border transition-colors duration-300 hover:bg-teal-500/15"
        style={{ borderColor: "var(--border)", color: "var(--text)" }}
      >
        <svg
          viewBox="0 0 24 24"
          width="21"
          height="21"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-45 group-hover:text-teal-500"
        >
          <path d="M19.53,9.98 21.88,10.44 21.88,13.56 19.53,14.02 18.75,15.90 20.09,17.88 17.88,20.09 15.90,18.75 14.02,19.53 13.56,21.88 10.44,21.88 9.98,19.53 8.10,18.75 6.12,20.09 3.91,17.88 5.25,15.90 4.47,14.02 2.12,13.56 2.12,10.44 4.47,9.98 5.25,8.10 3.91,6.12 6.12,3.91 8.10,5.25 9.98,4.47 10.44,2.12 13.56,2.12 14.02,4.47 15.90,5.25 17.88,3.91 20.09,6.12 18.75,8.10Z" />
          <circle cx="12" cy="12" r="3.4" />
        </svg>
      </button>

      {open && createPortal(
        <div
          className="fixed inset-0 z-[9999] grid place-items-center p-4 backdrop-blur-md sm:p-6"
          style={{ background: "rgba(5, 10, 14, 0.78)" }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Configuración de cuenta"
            className="flex w-full max-w-[460px] flex-col overflow-y-auto overscroll-contain rounded-3xl border p-5 shadow-2xl sm:p-7"
            style={{
              background: "var(--surface-solid)",
              borderColor: "var(--border)",
              color: "var(--text)",
              animation: "bunqSettingsIn 240ms ease-out",
              maxHeight: "calc(100dvh - 48px)",
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(128,128,128,.35) transparent",
              boxShadow: "0 25px 90px rgba(0,0,0,.4)",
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

            <div className="mt-5 rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--surface-solid)" }}>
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

            <div className="mt-5">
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

            <div className="mt-auto pt-5">
              <button type="button" onClick={close} disabled={busy} className="h-12 w-full rounded-full border text-[14px] font-semibold transition hover:opacity-70 disabled:opacity-50" style={{ borderColor: "var(--border)" }}>
                Cerrar configuración
              </button>
            </div>
          </aside>
          <style jsx>{`
            @keyframes bunqSettingsIn {
              from { transform: translateY(12px) scale(.96); opacity: 0; }
              to { transform: translateY(0) scale(1); opacity: 1; }
            }
            @media (prefers-reduced-motion: reduce) {
              aside { animation: none !important; }
            }
          `}</style>
        </div>,
        document.body
      )}
    </>
  );
}
