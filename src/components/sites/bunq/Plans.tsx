"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { ASSET, LINKS, PERSONAL_PLANS, type Plan, type PlanTheme } from "./data";
import { IconBubble } from "./IconBubble";
import { PillButton } from "./PillButton";
import { Reveal } from "./Reveal";
import { SectionHeader } from "./Sections";
import { PLAN_THEMES as THEMES } from "./planTheme";

const FILL: Record<PlanTheme, string> = {
  pink: "rgba(255, 0, 142, 0.3)",
  blue: "rgba(0, 106, 255, 0.32)",
  teal: "rgba(0, 255, 219, 0.3)",
  yellow: "rgba(255, 196, 0, 0.3)",
};

function PlanCard({ plan, wide }: { plan: Plan; wide: boolean }) {
  const t = THEMES[plan.theme];
  return (
    <article
      className={cn(
        "flex h-full w-[300px] shrink-0 snap-start flex-col justify-between rounded-[32px] border px-6 pt-8 pb-6 md:w-auto",
        wide ? "md:min-h-[681px]" : "md:min-h-[772px]",
      )}
      style={{ borderColor: t.accent, background: `linear-gradient(180deg, ${t.dark} 0%, rgba(0, 0, 0, 0) 100%)` }}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Image src={`${ASSET}/images/${t.gem}`} alt="" width={44} height={40} />
          <h3 className="text-[24px] leading-[28.8px] font-bold tracking-[-0.48px] text-white md:text-[32px] md:leading-[38.4px] md:tracking-[-0.64px]">
            {plan.name}
          </h3>
          <p className="text-[18px] leading-[23.4px] font-semibold tracking-[-0.27px] text-balance text-white md:text-[22px] md:leading-[28.6px] md:tracking-[-0.33px]">
            {plan.promise}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2">
          <p className="flex items-baseline gap-1">
            <span className="text-[32px] leading-[32px] font-bold tracking-[-0.96px] text-white md:text-[48px] md:leading-[48px] md:tracking-[-1.44px]">
              {plan.price}
            </span>
            <span className="text-[16px] leading-6 tracking-[-0.176px] text-[rgb(209,209,214)] md:text-[18px] md:leading-[27px] md:tracking-[-0.198px]">
              / mes
            </span>
            {plan.oldPrice && (
              <span className="text-[16px] leading-[22.4px] tracking-[-0.24px] text-[rgb(209,209,214)] line-through">
                {plan.oldPrice}
              </span>
            )}
          </p>
          {plan.badge && (
            <span
              className="rounded-full px-3 py-1 text-[12px] leading-[16.8px] text-white"
              style={{ backgroundColor: plan.theme === "teal" ? "rgb(10, 110, 92)" : "rgb(120, 86, 8)" }}
            >
              {plan.badge}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-4">
          {plan.intro && <p className="text-[14px] leading-[21px] tracking-[-0.084px] text-white">{plan.intro}</p>}
          <ul className="flex flex-col gap-4">
            {plan.benefits.map((b) => (
              <li key={b.title} className="flex items-center gap-3">
                <IconBubble icon={b.icon} color={t.icon} base={t.base} fill={FILL[plan.theme]} />
                <div className="flex flex-col">
                  <span className="text-[15px] leading-[19.5px] font-medium tracking-[-0.15px] text-white md:text-[16px] md:leading-[20.8px] md:tracking-[-0.16px]">
                    {b.title}
                  </span>
                  {b.detail && (
                    <span className="text-[14px] leading-[21px] tracking-[-0.084px] text-[rgb(209,209,214)]">{b.detail}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="pt-6">
        <a
          href={LINKS.signup}
          className="flex h-12 items-center justify-center rounded-full border text-[18px] leading-[21.6px] font-medium tracking-[-0.45px] transition-colors hover:bg-white/5 md:text-[20px] md:leading-6 md:tracking-[-0.5px]"
          style={{ borderColor: t.cta, color: t.cta }}
        >
          Elegir plan
        </a>
      </div>
    </article>
  );
}

export function Plans() {
  return (
    <section id="planes" className="relative isolate overflow-hidden pt-16 pb-16 md:pt-28 md:pb-28">
      <Image src={`${ASSET}/images/bg-plans.png`} alt="" fill sizes="100vw" className="-z-10 object-cover" />
      <div className="px-4 md:px-0">
        <SectionHeader
          title="Encuentra el plan de bunq perfecto para ti"
          lead="Elige la Cuenta Personal que se adapte a tu forma de gestionar el dinero."
          leadClassName="text-white"
        />
      </div>
      <Reveal className="mx-auto mt-12 max-w-[1110px]">
        <div className="bunq-scroller flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
          {PERSONAL_PLANS.map((p) => (
            <PlanCard key={p.name} plan={p} wide={false} />
          ))}
        </div>
      </Reveal>
      <div className="mt-12 flex justify-center px-4">
        <PillButton href="#comparar" variant="ghost" size="sm">
          Descubre la comparación completa
        </PillButton>
      </div>
    </section>
  );
}
