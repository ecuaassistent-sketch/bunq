import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ASSET, BLOG_POSTS, FOOTER_COLUMNS, LEGAL_LINKS, LINKS, SOCIALS } from "./data";
import { PillButton } from "./PillButton";
import { Reveal } from "./Reveal";
import { DisplayHeading, Lead } from "./Sections";

/* ---------------------------------------------------------------- Risk indicator */

export function RiskIndicator() {
  return (
    <section className="bg-white px-6 py-8 md:px-8 md:pt-28 md:pb-8" id="section-risk-indicator-spain">
      <div className="mx-auto max-w-[1110px] overflow-hidden rounded-3xl border border-[rgb(229,229,234)] bg-white text-black">
        <h2 className="border-b border-[rgb(229,229,234)] p-8 text-[22px] leading-[27.5px] font-semibold tracking-[-0.44px] md:p-8 md:text-[26px] md:leading-[32.5px] md:tracking-[-0.52px]">
          Indicador de riesgo de esta cuenta
        </h2>
        <div className="grid md:min-h-[182px] md:grid-cols-2">
          <div className="flex flex-col gap-2 border-b border-[rgb(229,229,234)] p-8 md:border-r md:border-b-0">
            <p className="text-[36px] leading-[37.8px] font-bold tracking-[-1.08px] md:text-[64px] md:leading-[67.2px] md:tracking-[-1.92px]">
              <span className="text-[rgb(72,72,74)]">1</span>/ 6
            </p>
            <p className="text-[12px] leading-[17.4px] tracking-[-0.18px]">
              Este número indica el riesgo del producto, donde 1/6 indica un menor riesgo y 6/6 indica un mayor riesgo.
            </p>
          </div>
          <div className="p-8">
            <p className="text-[12px] leading-[17.4px] tracking-[-0.18px]">
              bunq B.V. es miembro del Sistema de Garantía de Depósitos de los Países Bajos. El importe máximo garantizado
              es de 100.000 € por usuario.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- CTA */

export function StartCta() {
  return (
    <section className="relative isolate overflow-hidden px-4 py-16 md:px-0 md:pt-28 md:pb-0">
      <Image src={`${ASSET}/images/bg-cta.png`} alt="" fill sizes="100vw" className="-z-10 object-cover" />
      <Reveal className="mx-auto flex max-w-[720px] flex-col items-center gap-4 text-center">
        <DisplayHeading>Empieza a bancar con bunq en los Países Bajos</DisplayHeading>
        <Lead className="text-pretty text-white">
          Abre tu cuenta bunq en minutos desde la web y gestiona tu dinero en neerlandés, inglés o en más de 33 idiomas
          más.
        </Lead>
        <PillButton href={LINKS.signup} size="sm" className="mt-4 w-full md:w-fit">
          Empezar
        </PillButton>
      </Reveal>
      <div className="hidden h-8 md:block" />
    </section>
  );
}

/* ---------------------------------------------------------------- Blog */

export function Blog() {
  return (
    <section className="pt-16 pb-16 md:pt-28 md:pb-0">
      <Reveal className="mx-auto max-w-[920px] px-4 text-center md:px-0">
        <DisplayHeading>Sigue explorando</DisplayHeading>
      </Reveal>
      <div className="bunq-scroller mx-auto mt-10 flex max-w-[1110px] snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 md:mt-16 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
        {BLOG_POSTS.map((post, i) => (
          <Reveal key={post.href} delay={i * 80} className="w-[300px] shrink-0 snap-start md:w-auto">
            <a
              href={post.href}
              className="group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-black md:h-[490px]"
              style={{
                ["--clamp" as string]: post.clamp,
                borderColor: `rgba(${post.color}, 0.9)`,
                boxShadow: `rgba(${post.glow}, 0.7) 0px 0px 16px -1px, rgba(${post.glow}, 0.7) 0px 0px 6px -3px`,
              }}
            >
              <div className="relative h-[240px] shrink-0 overflow-hidden rounded-3xl">
                <Image
                  src={`${ASSET}/images/${post.image}`}
                  alt={post.alt}
                  fill
                  sizes="(min-width: 768px) 354px, 300px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  className="absolute top-4 right-3 rounded-full px-[10px] py-1 text-[14px] leading-[19.6px] tracking-[-0.084px] text-white"
                  style={{ backgroundColor: post.tagBg }}
                >
                  {post.tag}
                </span>
              </div>
              <div className="flex min-h-0 flex-1 flex-col gap-2 p-6">
                <h3 className="text-[18px] leading-[23.4px] font-semibold tracking-[-0.27px] text-balance text-white md:text-[22px] md:leading-[28.6px] md:tracking-[-0.33px]">
                  {post.title}
                </h3>
                <p className="text-[14px] leading-[19.6px] tracking-[-0.084px] text-[rgb(229,229,234)]">{post.time}</p>
                <p className="line-clamp-4 text-[16px] md:[-webkit-line-clamp:var(--clamp)] leading-6 tracking-[-0.176px] text-[rgb(229,229,234)] md:text-[18px] md:leading-[27px] md:tracking-[-0.198px]">
                  {post.text}
                </p>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
      <div className="mt-12 flex justify-center px-4 md:mt-16">
        <PillButton href={LINKS.blog} variant="ghost" size="sm" className="w-full md:w-fit">
          Explorar el blog
        </PillButton>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Disclaimers */

export function Disclaimers() {
  const cls = "text-[16px] leading-6 tracking-[-0.176px] text-[rgb(229,229,234)] md:text-[18px] md:leading-[27px] md:tracking-[-0.198px]";
  return (
    <section className="mx-auto max-w-[720px] px-4 pt-16 pb-16 md:px-0 md:pt-[144px] md:pb-[144px]">
      <p className={`flex gap-1 ${cls}`}>
        <span>*</span>
        <span>
          Los detalles de la comparación pueden cambiar con el tiempo. Consulta las últimas condiciones, comisiones y
          requisitos de elegibilidad antes de elegir una cuenta.
        </span>
      </p>
      <div className="mt-12 flex flex-col gap-4 md:mt-[144px]">
        <p className={cls}>
          Comparación basada en información pública disponible a mayo de 2026. Las funciones pueden cambiar; los bancos
          pasaportados pueden usar la protección de depósitos de su país de origen.
        </p>
        <p className={cls}>
          **Se cobra una comisión del 0,99% por orden. Con bunq Pro es un 20% menos (0,79% por orden) y con bunq Elite un
          50% menos (0,49% por orden). Esto no constituye asesoramiento de inversión. Invertir en bolsa implica riesgo de
          pérdida. Servicio prestado por Ginmon Vermögensverwaltung GmbH.
        </p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Footer */

export function Footer({ onCookies }: { onCookies?: ReactNode }) {
  return (
    <footer className="bg-[rgb(28,28,30)] px-4 pt-8 pb-10 md:px-20 md:pt-16 md:pb-[72px]">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-8 md:flex-row md:items-center md:justify-between md:pb-16">
          <p className="text-[22px] leading-[27.5px] font-semibold tracking-[-0.44px] text-white md:text-[26px] md:leading-[32.5px] md:tracking-[-0.52px]">
            Crea tu cuenta y empieza a gestionar tu dinero en minutos.
          </p>
          <div className="flex items-center gap-3">
            <Link
              href={LINKS.login}
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/10 px-6 text-[16px] font-medium tracking-[-0.3px] text-white transition-colors hover:bg-white/20"
            >
              Iniciar sesión
            </Link>
            <Link
              href={LINKS.signup}
              className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-[16px] font-medium tracking-[-0.3px] text-black transition-colors hover:bg-[rgb(229,229,234)]"
            >
              Crear cuenta
            </Link>
          </div>
        </div>

        <div className="grid gap-8 border-b border-white/10 pt-8 pb-8 md:grid-cols-4 md:gap-12 md:pt-14 md:pb-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-3 md:gap-4">
              <h2 className="text-[18px] leading-[23.4px] font-semibold tracking-[-0.27px] text-white md:text-[22px] md:leading-[28.6px] md:tracking-[-0.33px]">
                {col.title}
              </h2>
              <ul className="flex flex-col gap-4">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className="text-[15px] leading-[22.5px] tracking-[-0.165px] text-[rgb(229,229,234)] transition-colors hover:text-white md:text-[16px] md:leading-6 md:tracking-[-0.176px]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-6 pt-8 md:flex-row md:items-center md:justify-between md:pt-14">
          <div className="flex flex-col gap-2 md:flex-row md:gap-2">
            <button
              type="button"
              aria-label="Selecciona país e idioma: Español / Spain"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white/10 px-4 text-[16px] leading-[19.2px] font-medium tracking-[-0.4px] text-white"
            >
              <Image src={`${ASSET}/images/flag-es.svg`} alt="" width={14} height={14} className="rounded-full" unoptimized />
              Español / España
            </button>
            {onCookies}
          </div>
          <ul className="flex items-center justify-center gap-7">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                  <Image src={`${ASSET}/images/${s.icon}`} alt={s.label} width={24} height={24} unoptimized />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 md:mt-8 md:justify-start">
          {LEGAL_LINKS.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                className="text-[15px] leading-[22.5px] tracking-[-0.165px] text-[rgb(209,209,214)] hover:text-white md:text-[16px] md:leading-6 md:tracking-[-0.176px]"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col items-center gap-4 text-center text-[12px] leading-[17.4px] md:mt-8 tracking-[-0.18px] text-[rgb(174,174,178)] md:flex-row md:justify-between md:text-left">
          <p>© 2026 bunq</p>
          <p>
            bunq B.V., que opera como bunq, cuenta con licencia del banco central de los Países Bajos (DNB) en los Países
            Bajos.
          </p>
        </div>
      </div>
    </footer>
  );
}
