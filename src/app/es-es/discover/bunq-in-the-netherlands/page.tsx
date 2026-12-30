import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth-server";
import { CookieConsent, CookieSettingsButton } from "@/components/sites/bunq/CookieConsent";
import { Faq } from "@/components/sites/bunq/Faq";
import { Header } from "@/components/sites/bunq/Header";
import { Blog, Disclaimers, Footer, RiskIndicator, StartCta } from "@/components/sites/bunq/LowerSections";
import { Plans } from "@/components/sites/bunq/Plans";
import { CompareTable, Hero, QaRows, Stats } from "@/components/sites/bunq/Sections";
import "@/components/sites/bunq/bunq.css";

export const metadata: Metadata = {
  title: "Cuenta bancaria en los Países Bajos | bunq",
  description:
    "Consigue un IBAN neerlandés de un banco de la UE con licencia directamente desde la web. Cancela cuando quieras, sin coste.",
};

export default async function BunqInTheNetherlandsPage() {
  const user = await getCurrentUser();
  return (
    <div className="bunq-page">
      <a
        href="#main-content"
        className="fixed top-2 left-2 z-[20] -translate-y-24 rounded-lg bg-white px-3 py-2 font-semibold text-black focus:translate-y-0"
      >
        Ir al contenido principal
      </a>
      <Header authed={Boolean(user)} />
      <div aria-hidden style={{ height: "var(--bunq-banner-h, 80px)" }} />
      <main>
        <Hero />
        <Stats />
        <Plans />
        <QaRows />
        <CompareTable />
        <Faq />
        <RiskIndicator />
        <StartCta />
        <Blog />
        <Disclaimers />
      </main>
      <Footer onCookies={<CookieSettingsButton />} />
      <CookieConsent />
    </div>
  );
}
