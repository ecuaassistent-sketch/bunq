import { BUSINESS_PLANS, PERSONAL_PLANS, type Plan, type PlanTheme } from "./data";

export type PlanThemeTokens = {
  dark: string;
  accent: string;
  icon: string;
  base: string;
  cta: string;
  gem: string;
};

export const PLAN_THEMES: Record<PlanTheme, PlanThemeTokens> = {
  pink: { dark: "rgb(77, 0, 14)", accent: "rgb(227, 23, 138)", icon: "rgb(227, 23, 138)", base: "rgb(80, 0, 40)", cta: "rgb(227, 23, 138)", gem: "gem-pink.png" },
  blue: { dark: "rgb(0, 34, 82)", accent: "rgb(0, 136, 255)", icon: "rgb(0, 136, 255)", base: "rgb(0, 40, 90)", cta: "rgb(0, 136, 255)", gem: "gem-blue.png" },
  teal: { dark: "rgb(6, 56, 49)", accent: "rgb(22, 224, 196)", icon: "rgb(22, 224, 196)", base: "rgb(0, 70, 60)", cta: "rgb(41, 204, 136)", gem: "gem-teal.png" },
  yellow: { dark: "rgb(77, 61, 0)", accent: "rgb(250, 170, 0)", icon: "rgb(250, 200, 0)", base: "rgb(90, 70, 0)", cta: "rgb(250, 170, 0)", gem: "gem-yellow.png" },
};

export const ALL_PLANS: Plan[] = [...PERSONAL_PLANS, ...BUSINESS_PLANS];

export function findPlan(name: string | null | undefined): Plan {
  const match = name ? ALL_PLANS.find((p) => p.name === name) : undefined;
  return match ?? PERSONAL_PLANS.find((p) => p.name === "bunq Core") ?? PERSONAL_PLANS[0];
}
