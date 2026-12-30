import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ASSET, COMPARE_PRODUCTS, COMPARE_ROWS, LINKS, QA_ROWS, STATS, type QaRow } from "./data";
import { MaskIcon } from "./MaskIcon";
import { PillButton } from "./PillButton";
import { Reveal } from "./Reveal";

export function DisplayHeading({
  children,
  as: Tag = "h2",
  className,
  style,
}: {
  children: ReactNode;
  as?: "h1" | "h2";
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Tag
      className={cn(
        "text-[36px] leading-[37.8px] font-bold tracking-[-1.08px] text-balance text-white md:text-[64px] md:leading-[67.2px] md:tracking-[-1.92px]",
        className,
      )}
      style={style}
    >
      {children}
    </Tag>
  );
}

export function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-[20px] leading-[28px] tracking-[-0.3px] text-[rgb(229,229,234)] md:text-[24px] md:leading-[33.6px] md:tracking-[-0.36px]",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function SectionHeader({ title, lead, leadClassName }: { title: string; lead?: string; leadClassName?: string }) {
  return (
    <Reveal className="mx-auto flex max-w-[920px] flex-col items-center gap-4 text-center">
      <DisplayHeading>{title}</DisplayHeading>
      {lead && <Lead className={cn("max-w-[720px] text-pretty", leadClassName)}>{lead}</Lead>}
    </Reveal>
  );
}

/* ---------------------------------------------------------------- Hero */

export function Hero() {
  return (
    <section className="relative isolate h-svh min-h-[640px] overflow-hidden" aria-labelledby="hero-title">
      <Image
        src={`${ASSET}/images/hero.png`}
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover object-[60%_center] md:object-center"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0)_45%,rgba(0,0,0,0.85)_80%,rgb(0,0,0)_100%)] md:bg-[linear-gradient(90deg,rgb(0,0,0)_0%,rgba(0,0,0,0.9)_22%,rgba(0,0,0,0.48)_45%,rgba(0,0,0,0.05)_70%,rgba(0,0,0,0)_75%)]" />
      <div className="mx-auto flex h-full max-w-[1110px] items-end px-6 pb-10 md:items-center md:px-0 md:pt-[132px] md:pb-0">
        <div className="bunq-hero-in flex max-w-[523px] flex-col">
          <DisplayHeading as="h1" className="tracking-[-1.08px]">
            <span id="hero-title">Tu cuenta bunq en los Países Bajos</span>
          </DisplayHeading>
          <p className="mt-4 text-[20px] leading-[28px] tracking-[-0.3px] text-[rgb(229,229,234)] md:text-[24px] md:leading-[33.6px] md:tracking-[-0.36px]">
            Consigue un IBAN neerlandés de un banco de la UE con licencia, directamente desde la web. Cancela cuando
            quieras, sin coste.
          </p>
          <PillButton href={LINKS.signup} size="lg" className="mt-6 w-full md:mt-8 md:w-fit">
            Abre tu cuenta
          </PillButton>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Stats */

export function Stats() {
  return (
    <section className="px-6 pt-16 pb-4 md:px-0 md:pt-28 md:pb-4">
      <SectionHeader
        title="Gestiona tu dinero con tranquilidad"
        lead="Banca clara y sin complicaciones, para que puedas centrarte en lo que de verdad importa."
      />
      <div className="mx-auto mt-10 grid max-w-[1110px] gap-6 md:mt-16 md:grid-cols-3 md:items-start">
        {STATS.map((s, i) => (
          <Reveal key={s.value} delay={i * 80}>
            <div
              className="relative overflow-hidden rounded-3xl border bg-black p-6 text-center"
              style={{
                borderColor: `rgba(${s.color}, 0.85)`,
                boxShadow: `rgba(${s.color}, 0.45) 0px 0px 16px -1px, rgba(${s.color}, 0.45) 0px 0px 6px -3px`,
              }}
            >
              <div
                aria-hidden
                className="absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundColor: `rgb(${s.color})`,
                  maskImage: "linear-gradient(135deg, #000 0%, transparent 100%)",
                }}
              />
              <p
                className="relative text-[32px] leading-[32px] font-bold tracking-[-0.96px] md:text-[48px] md:leading-[48px] md:tracking-[-1.44px]"
                style={{ color: `rgb(${s.color})` }}
              >
                {s.value}
              </p>
              <h3 className="relative mt-4 text-[18px] leading-[23.4px] font-semibold tracking-[-0.27px] text-white md:text-[22px] md:leading-[28.6px] md:tracking-[-0.33px]">
                {s.title}
              </h3>
              <p className="relative mt-2 text-[16px] leading-[24px] tracking-[-0.176px] text-pretty text-[rgb(229,229,234)] md:text-[18px] md:leading-[27px] md:tracking-[-0.198px]">
                {s.text}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mx-auto mt-16 flex max-w-[1008px] md:mt-[62px] gap-[3px] px-3 text-[12px] leading-[17.4px] tracking-[-0.18px] text-[rgb(174,174,178)] md:px-0">
        <span>*</span>
        <span>
          Tus depósitos están protegidos por el{" "}
          <a href={LINKS.dgs} target="_blank" rel="noopener noreferrer" className="text-[rgb(209,209,214)] underline">
            Sistema de Garantía de Depósitos de los Países Bajos (DGS)
          </a>
          , que cubre depósitos elegibles de hasta 100.000 € por depositante (excluyendo inversiones en acciones y
          criptomonedas).
        </span>
      </p>
    </section>
  );
}

/* ---------------------------------------------------------------- Q&A rows */

function QaRowView({ row, index }: { row: QaRow; index: number }) {
  const imageLeft = row.imageSide === "left";
  return (
    <div
      className={cn(
        "mx-auto grid max-w-[1110px] items-center gap-8 py-12 md:gap-16 md:py-32",
        imageLeft ? "md:grid-cols-[445px_601px]" : "md:grid-cols-[601px_445px]",
      )}
    >
      <Reveal className={cn("order-2", imageLeft ? "md:order-1" : "md:order-2")}>
        <div className="relative aspect-square w-full overflow-hidden rounded-[40px] md:w-[445px]">
          <Image
            src={`${ASSET}/images/${row.image}`}
            alt=""
            fill
            sizes="(min-width: 768px) 445px, 100vw"
            className="object-cover"
            loading={index < 2 ? "eager" : "lazy"}
          />
        </div>
      </Reveal>
      <Reveal className={cn("order-1 flex flex-col", imageLeft ? "md:order-2" : "md:order-1")} delay={80}>
        <DisplayHeading>{row.title}</DisplayHeading>
        <Lead className="mt-4 max-w-[720px] text-balance">{row.text}</Lead>
        {row.cta && (
          <PillButton href={row.cta.href} variant="ghost" size="sm" className="mt-8 w-full md:w-fit">
            {row.cta.label}
          </PillButton>
        )}
      </Reveal>
    </div>
  );
}

export function QaRows() {
  return (
    <section className="px-6 md:px-0" id="main-content">
      {QA_ROWS.map((row, i) => (
        <QaRowView key={row.title} row={row} index={i} />
      ))}
    </section>
  );
}

/* ---------------------------------------------------------------- Comparison */

function FeatureLabel({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      {label}
      <MaskIcon name="info-dot" color="rgb(142, 142, 147)" size={16} />
    </span>
  );
}

export function CompareTable() {
  return (
    <section id="comparar" className="relative isolate overflow-hidden px-4 pt-16 pb-16 md:mt-4 md:px-0 md:pt-28 md:pb-16">
      <Image
        src={`${ASSET}/images/bg-compare.png`}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <SectionHeader
        title="Compara bunq con otros bancos europeos"
        lead="Encuentra la cuenta que mejor se adapta a tu forma de gestionar tu dinero, desde IBAN locales a la privacidad, las licencias y las funciones para tu día a día."
      />

      {/* Desktop table */}
      <Reveal className="mx-auto mt-24 hidden max-w-[1110px] overflow-hidden rounded-3xl shadow-[rgba(0,0,0,0.14)_0px_2px_4px_0px,rgba(0,0,0,0.22)_0px_8px_24px_0px] md:block">
        <table className="w-full table-fixed border-collapse text-[18px] leading-[23.4px] font-medium tracking-[-0.18px] text-white">
          <caption className="sr-only">Comparativa de productos</caption>
          <colgroup>
            <col className="w-[330px]" />
            {COMPARE_PRODUCTS.map((p, i) => (
              <col key={p} className={i === COMPARE_PRODUCTS.length - 1 ? "w-[168px]" : "w-[153px]"} />
            ))}
          </colgroup>
          <thead>
            <tr className="h-[92px] bg-white/10 backdrop-blur-[12px]">
              <th scope="col" className="pl-8 text-left font-medium">
                Función
              </th>
              {COMPARE_PRODUCTS.map((p) => (
                <th key={p} scope="col" className="px-4 text-center font-medium last:pr-[31px]">
                  {p === "bunq" ? (
                    <Image src={`${ASSET}/images/bunq-logo.svg`} alt="bunq" width={75} height={30} className="mx-auto" />
                  ) : (
                    p
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map((row, ri) => (
              <tr key={row.feature} className={ri % 2 === 0 ? "bg-black/60 backdrop-blur-[24px]" : "bg-transparent"}>
                <th scope="row" className="pl-8 text-left font-medium">
                  <FeatureLabel label={row.feature} />
                </th>
                {row.values.map((v, i) => (
                  <td key={i} className="px-4 py-6 text-center text-balance last:pr-[31px]">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

      {/* Mobile stacked cards */}
      <div className="mt-10 flex flex-col gap-4 md:hidden">
        {COMPARE_ROWS.map((row) => (
          <Reveal key={row.feature} className="overflow-hidden rounded-3xl bg-black/55 backdrop-blur-[24px]">
            <div className="px-6 pt-5 pb-2 text-[16px] leading-[20.8px] font-medium tracking-[-0.16px] text-white">
              <FeatureLabel label={row.feature} />
            </div>
            <dl>
              {row.values.map((v, i) => (
                <div key={i} className="flex items-center justify-between gap-6 px-6 py-3 text-[15px] leading-[19.5px] text-white">
                  <dt className="font-medium">{COMPARE_PRODUCTS[i]}</dt>
                  <dd className="max-w-[60%] text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
