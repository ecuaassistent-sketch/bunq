"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import "@/components/sites/bunq/bunq.css";
import { AuthShell, Field } from "@/components/sites/bunq/AuthShell";
import { LINKS } from "@/components/sites/bunq/data";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(() => params.get("email") ?? "");
  const [password, setPassword] = useState(() => params.get("password") ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; admin?: boolean };
      if (res.ok) {
        router.push(data.admin ? "/admin" : LINKS.dashboard);
        router.refresh();
        return;
      }
      setError(data.error ?? "No se pudo iniciar sesión. Inténtalo de nuevo.");
    } catch {
      setError("No se pudo conectar. Inténtalo de nuevo.");
    }
    setBusy(false);
  }

  return (
    <AuthShell
      title="Inicia sesión"
      footer={
        <>
          ¿Aún no tienes cuenta?{" "}
          <Link href={LINKS.signup} className="font-medium text-white underline underline-offset-4">
            Crea una cuenta
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Field
          label="Correo electrónico"
          id="email"
          type="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          label="Contraseña"
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <p role="alert" className="rounded-xl border border-[rgb(227,23,138)]/40 bg-[rgb(227,23,138)]/10 px-4 py-2 text-[14px] leading-[20px] text-white">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="mt-2 flex h-12 items-center justify-center rounded-full bg-white px-6 text-[17px] font-semibold tracking-[-0.3px] text-black transition-colors hover:bg-[rgb(229,229,234)] disabled:opacity-60"
        >
          {busy ? "Entrando…" : "Iniciar sesión"}
        </button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
