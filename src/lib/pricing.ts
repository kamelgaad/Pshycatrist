/**
 * Session prices, one per market, in the currency's smallest unit.
 *
 * India is set by the company: INR 399 for chat, INR 699 for video. Everywhere
 * else, video is half the local average for a private psychiatrist follow-up,
 * and chat keeps India's chat-to-video ratio (4 to 7), both rounded down.
 * `average` and `basis` record where the figure came from (researched
 * 2026-12-27) so it can be challenged and refreshed. `confidence: "low"` means
 * the average rests on a proxy: check it before opening that market.
 */
export type Mode = "chat" | "video";
export type Market = {
  id: string;
  name: string;
  countries: readonly string[];
  currency: string;
  locale: string;
  minor: Record<Mode, number>;
  average: number | null;
  basis: string;
  confidence: "set" | "good" | "medium" | "low";
};

const EURO = ["DE", "FR", "IE", "NL", "ES", "IT", "AT", "BE", "PT", "FI", "LU", "GR"] as const;

export const MARKETS: readonly Market[] = [
  { id: "in", name: "India", countries: ["IN"], currency: "INR", locale: "en-IN", minor: { chat: 399_00, video: 699_00 }, average: null,
    basis: "Set by the company.", confidence: "set" },
  { id: "us", name: "United States", countries: ["US"], currency: "USD", locale: "en-US", minor: { chat: 70_00, video: 125_00 }, average: 250,
    basis: "Published self-pay follow-ups: median $250, mean $277; a 2025 study found $254.", confidence: "good" },
  { id: "gb", name: "United Kingdom", countries: ["GB"], currency: "GBP", locale: "en-GB", minor: { chat: 70_00, video: 125_00 }, average: 250,
    basis: "Published follow-up range £150 to £350, midpoint.", confidence: "good" },
  { id: "au", name: "Australia", countries: ["AU"], currency: "AUD", locale: "en-AU", minor: { chat: 105_00, video: 190_00 }, average: 380,
    basis: "Listed fee for a 45-minute consultation, Your Health in Mind (RANZCP).", confidence: "good" },
  { id: "ca", name: "Canada", countries: ["CA"], currency: "CAD", locale: "en-CA", minor: { chat: 115_00, video: 210_00 }, average: 425,
    basis: "Uninsured private ranges C$300-500 (ON) and C$300-600 (BC), mean of midpoints.", confidence: "medium" },
  { id: "sg", name: "Singapore", countries: ["SG"], currency: "SGD", locale: "en-SG", minor: { chat: 90_00, video: 165_00 }, average: 337,
    basis: "Guides at S$150-300 and one clinic at S$300-600, mean of midpoints.", confidence: "medium" },
  { id: "ae", name: "United Arab Emirates", countries: ["AE"], currency: "AED", locale: "en-AE", minor: { chat: 210_00, video: 375_00 }, average: 750,
    basis: "Dubai specialist range AED 300 to 1,200, midpoint.", confidence: "medium" },
  { id: "eu", name: "Eurozone", countries: EURO, currency: "EUR", locale: "en-IE", minor: { chat: 35_00, video: 65_00 }, average: 134,
    basis: "German self-pay psychotherapy median. No psychiatrist-specific figure found.", confidence: "low" },
];

export function marketFor(country: string | null | undefined): Market | null {
  const code = country?.toUpperCase();
  return MARKETS.find((m) => code && m.countries.includes(code)) ?? null;
}

export function formatPrice(amountMinor: number, currency: string, locale = "en") {
  const whole = amountMinor % 100 === 0;
  return new Intl.NumberFormat(locale, {
    style: "currency", currency, minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2,
  }).format(amountMinor / 100);
}
