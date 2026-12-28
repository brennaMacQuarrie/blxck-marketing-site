/** GST/HST by where the order ships. Safe to use in the browser. PST and QST are not collected. */
export const provinces = {
  AB: { name: "Alberta", rate: 5 },
  BC: { name: "British Columbia", rate: 5 },
  MB: { name: "Manitoba", rate: 5 },
  NB: { name: "New Brunswick", rate: 15 },
  NL: { name: "Newfoundland and Labrador", rate: 15 },
  NS: { name: "Nova Scotia", rate: 14 },
  NT: { name: "Northwest Territories", rate: 5 },
  NU: { name: "Nunavut", rate: 5 },
  ON: { name: "Ontario", rate: 13 },
  PE: { name: "Prince Edward Island", rate: 15 },
  QC: { name: "Quebec", rate: 5 },
  SK: { name: "Saskatchewan", rate: 5 },
  YT: { name: "Yukon", rate: 5 },
} as const;

export type Province = keyof typeof provinces;

export const isProvince = (p: string): p is Province => Object.hasOwn(provinces, p);

/** Shipping is taxed too. */
export function taxOn(cents: number, province: Province) {
  const { rate } = provinces[province];
  return { label: `${rate === 5 ? "GST" : "HST"} (${rate}%)`, cents: Math.round((cents * rate) / 100) };
}

const postalStart: Record<Province, string> = {
  AB: "T", BC: "V", MB: "R", NB: "E", NL: "A", NS: "B", NT: "X", NU: "X", ON: "KLMNP", PE: "C", QC: "GHJ", SK: "S", YT: "Y",
};

/** "t5j2r7" → "T5J 2R7", or null if it isn't a postal code in that province. */
export function postalCode(raw: string, province: Province) {
  const p = raw.toUpperCase().replace(/[\s-]/g, "");
  return /^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(p) && postalStart[province].includes(p[0]) ? `${p.slice(0, 3)} ${p.slice(3)}` : null;
}
