"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";

type Attachment = {
  name: string;
  type: string;
  size: number;
  data: string;
};

type SupportMessage = {
  id: string;
  senderRole: "client" | "admin";
  text: string;
  attachment: Attachment | null;
  createdAt: string;
};

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"]);

function formatTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
}

function downloadAttachment(attachment: Attachment) {
  const link = document.createElement("a");
  link.href = attachment.data;
  link.download = attachment.name;
  link.click();
}

export function SupportChat({
  userId,
  admin = false,
  clientName = "Cliente",
  compact = false,
}: {
  userId?: string;
  admin?: boolean;
  clientName?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [text, setText] = useState("");
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [attachmentMenu, setAttachmentMenu] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">("environment");
  const [cameraBusy, setCameraBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  async function loadMessages() {
    const url = admin && userId ? `/api/support?userId=${encodeURIComponent(userId)}` : "/api/support";
    try {
      const res = await fetch(url, { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as { messages?: SupportMessage[]; unreadCount?: number; error?: string };
      if (res.ok) {
        setMessages(data.messages ?? []);
        setUnreadCount(Number(data.unreadCount ?? 0));
      }
    } catch {
      // Conserva el historial recibido anteriormente si falla una consulta temporal.
    }
  }

  async function markRead() {
    await fetch("/api/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(admin && userId ? { userId } : {}),
    }).catch(() => {});
    setUnreadCount(0);
  }

  useEffect(() => {
    loadMessages();
    const interval = window.setInterval(loadMessages, 1500);
    return () => window.clearInterval(interval);
  }, [admin, userId]);

  useEffect(() => {
    if (open) markRead();
  }, [open, admin, userId]);

  function closeCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }

  async function startCamera(facing: "environment" | "user" = cameraFacing) {
    setError("");
    setCameraBusy(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Tu navegador no permite acceder a la cámara.");
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      await new Promise<void>((resolve) => window.setTimeout(resolve, 50));
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo abrir la cámara.");
      setCameraOpen(false);
      if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) {
        cameraRef.current?.click();
      }
    } finally {
      setCameraBusy(false);
    }
  }

  async function switchCamera() {
    const facing = cameraFacing === "environment" ? "user" : "environment";
    setCameraFacing(facing);
    await startCamera(facing);
  }

  async function capturePhoto() {
    const video = videoRef.current;
    if (!video?.videoWidth || !video.videoHeight) {
      setError("La cámara todavía está preparándose.");
      return;
    }
    const canvas = document.createElement("canvas");
    const maxWidth = 1600;
    const scale = Math.min(1, maxWidth / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) {
      setError("No se pudo procesar la foto.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
    if (!blob) {
      setError("No se pudo guardar la foto.");
      return;
    }
    if (blob.size > 5 * 1024 * 1024) {
      setError("La foto supera el límite de 5 MB.");
      return;
    }
    const file = new File([blob], `foto-${new Date().toISOString().replace(/[:.]/g, "-")}.jpg`, { type: "image/jpeg" });
    await onFile(file);
    closeCamera();
  }

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (open && logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [open, messages]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function onFile(file: File) {
    setError("");
    if (!file.size || file.size > 5 * 1024 * 1024) {
      setError("El archivo debe tener entre 1 byte y 5 MB.");
      return;
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Solo puedes adjuntar JPG, PNG, WebP, PDF o TXT.");
      return;
    }
    if (file.type === "text/plain") {
      const head = await file.slice(0, 512).text();
      if (head.includes("\0")) {
        setError("El archivo TXT no tiene un formato válido.");
        return;
      }
    }
    if (file.type === "application/pdf") {
      const head = await file.slice(0, 512).text();
      if (!head.startsWith("%PDF-")) {
        setError("El archivo PDF no tiene un formato válido.");
        return;
      }
    }
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ""));
      reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
      reader.readAsDataURL(file);
    }).catch(() => "");
    if (!data) {
      setError("No se pudo cargar el adjunto.");
      return;
    }
    setAttachment({ name: file.name, type: file.type, size: file.size, data });
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if ((!text.trim() && !attachment) || sending) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          attachment,
          ...(admin && userId ? { userId } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: SupportMessage; error?: string };
      if (!res.ok) throw new Error(data.error ?? "No se pudo enviar el mensaje.");
      if (data.message) setMessages((current) => [...current, data.message as SupportMessage]);
      setText("");
      setAttachment(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar el mensaje.");
    } finally {
      setSending(false);
    }
  }

  const buttonClass = compact
    ? "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold"
    : "group inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[14px] font-medium";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${buttonClass} relative ${admin ? "" : "motion-safe:shadow-[0_0_24px_rgba(41,204,136,.22)]"} ${admin ? "" : "border-emerald-500/40"}`}
        style={admin
          ? { borderColor: "var(--border)", color: "var(--text)", background: "transparent" }
          : { borderColor: "rgba(41,204,136,.55)", color: "#0d3d31", background: "linear-gradient(135deg,#95efd7,#d8fff3)" }}
        aria-label={admin ? `Abrir soporte con ${clientName}` : "Abrir soporte"}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
          <path d="M8 10h8M8 14h5" />
        </svg>
        {admin ? (
          <span>Soporte</span>
        ) : (
          <>
            <span className="hidden sm:inline">¿Necesitas ayuda?</span>
            <span className="sm:hidden">Soporte</span>
          </>
        )}
        {!admin && unreadCount === 0 && (
          <span className="hidden size-2 rounded-full bg-emerald-600 sm:block" aria-hidden="true" />
        )}
        {unreadCount > 0 && (
          <span
            role="status"
            aria-label={`${unreadCount} mensajes sin leer`}
            className="absolute -right-1.5 -top-1.5 grid min-h-5 min-w-5 place-items-center rounded-full border-2 px-1 text-[10px] font-bold text-white"
            style={{ background: "#e31c79", borderColor: "var(--bg)" }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && createPortal(
        <div
          className="fixed inset-0 z-[10000] flex items-end justify-center p-0 backdrop-blur-md sm:items-center sm:p-5"
          style={{ background: "rgba(5, 10, 14, 0.78)" }}
          onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Chat de soporte"
            className="flex h-[min(720px,92dvh)] w-full max-w-[520px] flex-col overflow-hidden rounded-t-[28px] border shadow-2xl sm:rounded-[28px]"
            style={{ background: "#f7faf9", borderColor: "#d8e3df", color: "#17211f" }}
          >
            <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "#d8e3df", background: "#ffffff" }}>
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full text-sm font-bold text-white" style={{ background: "linear-gradient(135deg,#16b99a,#087d68)" }}>
                  {admin ? clientName.charAt(0).toUpperCase() : "S"}
                </span>
                <div>
                  <h2 className="text-[17px] font-bold">{admin ? clientName : "Soporte"}</h2>
                  <p className="text-[12px]" style={{ color: "#64736f" }}>
                    {admin ? "Conversación con el cliente" : "Administrador"}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar soporte" className="grid size-10 place-items-center rounded-full border" style={{ borderColor: "var(--border)" }}>×</button>
            </div>

            <div ref={logRef} className="flex-1 overflow-y-auto p-4 sm:p-5" style={{ background: "#edf3f1" }}>
              {messages.length === 0 && (
                <div className="mx-auto mt-10 max-w-[340px] text-center">
                  <p className="text-[15px] font-semibold">¿En qué podemos ayudarte?</p>
                  <p className="mt-1 text-[13px]" style={{ color: "#64736f" }}>Envía un mensaje o adjunta una imagen, PDF o TXT.</p>
                </div>
              )}
              {messages.map((message) => {
                const mine = message.senderRole === (admin ? "admin" : "client");
                return (
                  <div key={message.id} className={`mb-3 flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className="max-w-[82%] rounded-[18px] px-4 py-3"
                      style={mine
                        ? { background: "#95efd7", color: "#092d26", borderBottomRightRadius: 4 }
                        : { background: "#ffffff", color: "#17211f", borderBottomLeftRadius: 4, boxShadow: "0 1px 4px rgba(23,33,31,.08)" }}
                    >
                      {message.attachment && (
                        <div className="mb-2">
                          {message.attachment.type.startsWith("image/") ? (
                            <img src={message.attachment.data} alt={message.attachment.name} className="max-h-48 max-w-full rounded-xl object-contain" />
                          ) : (
                            <div className="rounded-xl border px-3 py-2" style={{ borderColor: "var(--border)" }}>
                              <p className="break-words text-[13px] font-semibold">{message.attachment.name}</p>
                              <p className="text-[11px] opacity-70">{Math.ceil(message.attachment.size / 1024)} KB</p>
                            </div>
                          )}
                          <button type="button" onClick={() => downloadAttachment(message.attachment as Attachment)} className="mt-1 text-[12px] font-semibold underline">
                            Descargar
                          </button>
                        </div>
                      )}
                      {message.text && <p className="whitespace-pre-wrap break-words text-[14px]">{message.text}</p>}
                      <time className="mt-1 block text-right text-[10px] opacity-70">{formatTime(message.createdAt)}</time>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={send} className="border-t p-3 sm:p-4" style={{ borderColor: "#d8e3df", background: "#ffffff" }}>
              {attachment && (
                <div className="mb-2 flex items-center gap-2 rounded-2xl border p-2" style={{ borderColor: "#d8e3df", background: "#f5f8f7" }}>
                  {attachment.type.startsWith("image/") ? (
                    <img src={attachment.data} alt="" className="size-12 rounded-lg object-cover" />
                  ) : (
                    <span className="grid size-12 shrink-0 place-items-center rounded-lg text-[11px] font-bold" style={{ background: "var(--surface-2)" }}>DOC</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-[#17211f]">{attachment.name}</p>
                    <p className="text-[11px] text-[#64736f]">{Math.ceil(attachment.size / 1024)} KB</p>
                  </div>
                  <button type="button" onClick={() => setAttachment(null)} className="size-9 rounded-full border text-lg" style={{ borderColor: "var(--border)" }} aria-label="Quitar archivo">×</button>
                </div>
              )}
              {error && <p role="alert" className="mb-2 text-[12px] text-red-500">{error}</p>}
              <div className="flex items-end gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  hidden
                  accept="image/jpeg,image/png,image/webp,application/pdf,text/plain"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void onFile(file);
                  }}
                />
                <input
                  ref={cameraRef}
                  type="file"
                  hidden
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void onFile(file);
                  }}
                />
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAttachmentMenu((value) => !value)}
                    aria-label="Adjuntar archivo o tomar foto"
                    aria-expanded={attachmentMenu}
                    className="grid size-11 shrink-0 place-items-center rounded-full border bg-white text-[#17211f]"
                    style={{ borderColor: "#d8e3df" }}
                  >
                    +
                  </button>
                  {attachmentMenu && (
                    <div
                      className="absolute bottom-14 left-0 z-20 w-52 rounded-2xl border p-2 shadow-xl"
                      style={{ borderColor: "#d8e3df", background: "#ffffff" }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setAttachmentMenu(false);
                          fileRef.current?.click();
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-[#17211f] hover:bg-[#edf3f1]"
                      >
                        <span aria-hidden="true">📎</span> Archivo o galería
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAttachmentMenu(false);
                          void startCamera();
                        }}
                        disabled={cameraBusy}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-[#17211f] hover:bg-[#edf3f1] disabled:opacity-50"
                      >
                        <span aria-hidden="true">📷</span> {cameraBusy ? "Abriendo cámara…" : "Tomar una foto"}
                      </button>
                    </div>
                  )}
                </div>
                <textarea
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder="Escribe un mensaje..."
                  rows={1}
                  className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border px-4 py-3 text-[14px] outline-none"
                  style={{ background: "#f5f8f7", borderColor: "#d8e3df", color: "#17211f" }}
                />
                <button type="submit" disabled={sending || (!text.trim() && !attachment)} className="h-11 shrink-0 rounded-full px-4 text-[13px] font-bold disabled:opacity-50" style={{ background: "#95efd7", color: "#092d26" }}>
                  {sending ? "..." : "Enviar"}
                </button>
              </div>
            </form>
          </aside>
        </div>,
        document.body,
      )}
      {cameraOpen && createPortal(
        <div
          className="fixed inset-0 z-[10020] flex items-center justify-center bg-black/90 p-3 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Tomar una foto"
          onMouseDown={(event) => event.target === event.currentTarget && closeCamera()}
        >
          <div className="flex h-[min(760px,94dvh)] w-full max-w-[620px] flex-col overflow-hidden rounded-[28px] border border-white/15 bg-[#111817] shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 text-white">
              <div>
                <p className="text-[16px] font-bold">Tomar una foto</p>
                <p className="text-[12px] text-white/60">La imagen se añadirá al soporte</p>
              </div>
              <button type="button" onClick={closeCamera} aria-label="Cerrar cámara" className="grid size-10 place-items-center rounded-full border border-white/15 text-xl">×</button>
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden bg-black">
              <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-contain" />
              <div className="pointer-events-none absolute inset-4 rounded-[22px] border border-white/35" />
            </div>
            <div className="flex items-center justify-center gap-5 px-4 py-4">
              <button type="button" onClick={() => void switchCamera()} disabled={cameraBusy} className="grid size-12 place-items-center rounded-full border border-white/20 text-white disabled:opacity-50" aria-label="Cambiar cámara">↻</button>
              <button type="button" onClick={() => void capturePhoto()} className="grid size-16 place-items-center rounded-full border-[5px] border-white/90 bg-white/20" aria-label="Capturar foto">
                <span className="size-11 rounded-full bg-white" />
              </button>
              <button type="button" onClick={closeCamera} className="size-12 rounded-full border border-white/20 text-xs font-semibold text-white">Salir</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
