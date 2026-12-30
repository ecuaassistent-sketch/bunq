"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { FAQ } from "./data";
import { MaskIcon } from "./MaskIcon";
import { Reveal } from "./Reveal";
import { DisplayHeading } from "./Sections";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="px-4 pt-16 pb-14 md:px-0 md:pt-28 md:pb-8">
      <Reveal className="mx-auto max-w-[920px] text-center">
        <DisplayHeading>Preguntas sobre bunq en los Países Bajos</DisplayHeading>
      </Reveal>
      <ul className="mx-auto mt-10 flex max-w-[720px] flex-col gap-3 md:mt-16">
        {FAQ.map((item, i) => {
          const isOpen = open === i;
          const panelId = `faq-panel-${i}`;
          return (
            <li key={item.q} className="rounded-[20px] border border-white/20 bg-black">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-[90px] w-full items-center justify-between gap-8 px-6 py-[23px] text-left text-[16px] leading-[21.6px] font-semibold tracking-[-0.24px] text-white md:text-[18px] md:leading-[24.3px] md:tracking-[-0.27px]"
                >
                  {item.q}
                  <span className="grid size-6 shrink-0 place-items-center rounded-full border border-white">
                    <MaskIcon name={isOpen ? "minus" : "plus"} color="#fff" size={16} />
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                className={cn(
                  "grid transition-[grid-template-rows] duration-300 ease-out",
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                )}
              >
                <div className="overflow-hidden">
                  <div className="-mt-2 flex flex-col gap-4 px-6 pb-6 text-[15px] md:pb-9 leading-[22.5px] tracking-[-0.165px] text-[rgb(229,229,234)] md:text-[16px] md:leading-6 md:tracking-[-0.176px]">
                    {item.a.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                    {item.link && (
                      <a
                        href={item.link.href}
                        className="mt-2 inline-flex w-fit items-center gap-1 text-[16px] leading-[19.2px] font-medium tracking-[-0.4px] text-white hover:underline"
                        tabIndex={isOpen ? 0 : -1}
                      >
                        {item.link.label}
                        <MaskIcon name="arrow-right" color="#fff" size={20} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
