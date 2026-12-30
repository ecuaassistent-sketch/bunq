"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import "@/components/sites/bunq/bunq.css";
import { AuthShell, Field } from "@/components/sites/bunq/AuthShell";
import { LINKS } from "@/components/sites/bunq/data";
import { parseEmailOrSpanishDni } from "@/lib/spanish-id";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseEmailOrSpanishDni(identifier);
    if (parsed.kind === "invalid") {
      setError(parsed.error);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, identifier, password }),
      });
      if (res.ok) {
        router.push(LINKS.dashboard);
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "No se pudo crear la cuenta. Inténtalo de nuevo.");
    } catch {
      setError("No se pudo conectar. Inténtalo de nuevo.");
    }
    setBusy(false);
  }

  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Abre tu cuenta bunq en minutos, directamente desde la web."
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href={LINKS.login} className="font-medium text-white underline underline-offset-4">
            Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Field
          label="Nombre"
          id="name"
          type="text"
          autoComplete="name"
          placeholder="Tu nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Field
          label="Correo electrónico o DNI"
          id="identifier"
          type="text"
          autoComplete="username"
          placeholder="tu@correo.com o 12345678Z"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          onBlur={() => {
            if (!identifier.trim()) return;
            const check = parseEmailOrSpanishDni(identifier);
            setError(check.kind === "invalid" ? check.error : null);
          }}
          required
        />
        <Field
          label="Contraseña"
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder="Al menos 6 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[rgb(227,23,138)]/40 bg-[rgb(227,23,138)]/10 px-4 py-2 text-[14px] leading-[20px] text-white"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="mt-2 flex h-12 items-center justify-center rounded-full bg-white px-6 text-[17px] font-semibold tracking-[-0.3px] text-black transition-colors hover:bg-[rgb(229,229,234)] disabled:opacity-60"
        >
          {busy ? "Creando tu cuenta…" : "Crear cuenta"}
        </button>
      </form>
    </AuthShell>
  );
}
