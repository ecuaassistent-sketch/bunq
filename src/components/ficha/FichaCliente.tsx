"use client";

import { useId, useRef, useState } from "react";

type FichaClienteProps = {
  nombre?: string;
  correo?: string;
  identificador?: string;
  estado?: string;
  contrasena?: string | null;
  ultimoCambio?: string;
};

export default function FichaCliente({
  nombre = "Usuario de prueba",
  correo = "usuario@example.org",
  identificador = "PRUEBA-001",
  estado = "Activo",
  contrasena = "••••••••",
  ultimoCambio = "12 abr 2026",
}: FichaClienteProps) {
  const panel = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [mostrarContrasena, setMostrarContrasena] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => panel.current?.showModal()}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition"
        style={{ borderColor: "var(--border,#d4d4d8)", color: "var(--text,#fff)", background: "var(--surface,#242429)" }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 11v6M12 7v2" />
        </svg>
        Ver información
      </button>

      <dialog
        ref={panel}
        aria-labelledby={titleId}
        onClose={() => setMostrarContrasena(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) panel.current?.close();
        }}
        className="fixed inset-0 m-auto w-[92vw] max-w-md overflow-y-auto rounded-3xl border p-0 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
        style={{
          maxHeight: "calc(100dvh - 32px)",
          background: "var(--bg,#141418)",
          color: "var(--text,#fff)",
          borderColor: "var(--border,#444)",
        }}
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-xl font-bold">Ficha del cliente</h2>
            <button
              type="button"
              aria-label="Cerrar ventana"
              onClick={() => panel.current?.close()}
              className="grid size-11 shrink-0 place-items-center rounded-full text-2xl hover:bg-white/10"
            >
              ×
            </button>
          </div>

          <div className="mt-5 flex items-center gap-4 rounded-2xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="grid size-14 shrink-0 place-items-center rounded-full bg-teal-700 text-xl font-bold text-white">
              {nombre.trim().charAt(0).toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{nombre}</p>
              <p className="truncate text-sm" style={{ color: "var(--text-muted)" }}>{correo}</p>
            </div>
          </div>

          <dl className="my-5 grid gap-4 rounded-2xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            {[
              ["Nombre", nombre],
              ["Correo electrónico", correo],
              ["Identificador", identificador],
              ["Estado", estado],
              ["Alta / último registro", ultimoCambio],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-2 text-sm">
                <dt style={{ color: "var(--text-muted)" }}>{label}</dt>
                <dd className="max-w-full break-all font-semibold">{value}</dd>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <dt style={{ color: "var(--text-muted)" }}>Contraseña</dt>
              <dd className="flex min-w-0 items-center gap-2 font-semibold">
                <span className="break-all">
                  {contrasena
                    ? mostrarContrasena
                      ? contrasena
                      : "•".repeat(Math.min(contrasena.length, 12))
                    : "Sin contraseña registrada"}
                </span>
                {contrasena && (
                  <button
                    type="button"
                    aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
                    aria-pressed={mostrarContrasena}
                    onClick={() => setMostrarContrasena((visible) => !visible)}
                    className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-white/10"
                  >
                    {mostrarContrasena ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 4.2A11.2 11.2 0 0112 4c5.5 0 9 4.5 10 8a11.8 11.8 0 01-2.1 3.8M6.6 6.6C4.4 8 3 10 2 12c1 3.5 4.5 8 10 8a10.7 10.7 0 005.4-1.5" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M2 12s3.5-8 10-8 10 8 10 8-3.5 8-10 8S2 12 2 12z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                )}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => panel.current?.close()}
            className="min-h-11 w-full rounded-full bg-teal-700 font-semibold text-white transition hover:bg-teal-600"
          >
            Cerrar
          </button>
        </div>
      </dialog>
    </>
  );
}
