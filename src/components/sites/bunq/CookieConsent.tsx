"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { MaskIcon } from "./MaskIcon";

const KEY = "bunq-clone-consent";
const EVENT = "bunq-consent-change";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

const getSnapshot = () => window.localStorage.getItem(KEY);
const getServerSnapshot = () => "server";

function save(value: string | null) {
  if (value === null) window.localStorage.removeItem(KEY);
  else window.localStorage.setItem(KEY, value);
  window.dispatchEvent(new Event(EVENT));
}

/** Cookie consent dialog shown on first visit (stored locally in the clone). */
export function CookieConsent() {
  const consent = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [visible, setVisible] = useState(false);
  const open = consent === null;

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => setVisible(true), 400);
    return () => {
      window.clearTimeout(id);
      setVisible(false);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      className={cn(
        "bunq-glass fixed inset-x-3 bottom-3 backdrop-blur-[26px] z-[9] max-h-[calc(100svh-24px)] overflow-y-auto rounded-3xl border border-white/10 p-6 transition-[opacity,transform] duration-300 md:right-3 md:left-auto md:w-[480px] md:p-8",
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
      )}
      style={{ background: "rgba(40, 40, 44, 0.86)" }}
    >
      <h2 id="cookie-title" className="text-[26px] leading-[32.5px] font-semibold tracking-[-0.52px] text-white">
        Elige tus cookies
      </h2>
      <div className="mt-4 flex flex-col gap-4 text-[16px] leading-6 tracking-[-0.176px] text-[rgb(229,229,234)]">
        <p>
          Usamos cookies para que este sitio web funcione sin problemas, mejorar tu experiencia y mostrarte anuncios
          personalizados. Si aceptas todas las cookies, podemos compartir información sobre tus visitas con nuestros socios
          de publicidad y análisis y crear un perfil personal sobre ti.
        </p>
        <p>
          Tú tienes el control. Ajusta tus preferencias de consentimiento en cualquier momento en la parte inferior de la
          página.
        </p>
        <p>
          Para más información, consulta nuestra
          <br />
          <a href="#" className="underline">
            Política de Cookies
          </a>
        </p>
      </div>
      <div className="mt-6 flex flex-col gap-3 text-[15px] leading-5 font-medium">
        <button type="button" onClick={() => save("all")} className="h-11 rounded-full bg-white text-black">
          Aceptar todas
        </button>
        <button
          type="button"
          onClick={() => save("essential")}
          className="h-11 rounded-full border border-white/10 bg-white/10 text-white"
        >
          Rechazar no esenciales
        </button>
        <button
          type="button"
          onClick={() => save("custom")}
          className="h-11 rounded-full border border-white text-white"
        >
          Más información y gestionar el consentimiento
        </button>
      </div>
    </div>
  );
}

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => save(null)}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white/10 px-4 text-[16px] leading-[19.2px] font-medium tracking-[-0.4px] text-white"
    >
      <MaskIcon name="configuracion-de-cookies" color="#fff" size={20} />
      Configuración de cookies
    </button>
  );
}
