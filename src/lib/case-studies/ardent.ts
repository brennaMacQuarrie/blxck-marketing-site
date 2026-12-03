/**
 * Ardent Roof Systems — case study data.
 *
 * No dollar figures on the public page: spend is expressed as a percentage
 * change only. Sources: the client's GA4 property (443341198), Google Ads
 * account and Meta ad account, pulled through the BLXCK ops warehouse on
 * 2026-12-03 (`node ops ga4 --client ardent-roofing …`, `node ops sync`).
 *
 * Complete months only: June 2024 – November 2026 (30 months). The page
 * leads with simple monthly averages over the whole engagement.
 */

import type { Trend } from "./optometrists";
export type { Trend };

export const months = [
  "Jun 24", "Jul 24", "Aug 24", "Sep 24", "Oct 24", "Nov 24", "Dec 24",
  "Jan 25", "Feb 25", "Mar 25", "Apr 25", "May 25", "Jun 25", "Jul 25", "Aug 25", "Sep 25", "Oct 25", "Nov 25", "Dec 25",
  "Jan 26", "Feb 26", "Mar 26", "Apr 26", "May 26", "Jun 26", "Jul 26", "Aug 26", "Sep 26", "Oct 26", "Nov 26",
];


/** GA4 total users per month, all channels. */
export const siteUsers = [
  132, 131, 842, 145, 156, 162, 257,
  721, 863, 846, 842, 841, 903, 1284, 1544, 608, 710, 730, 614,
  633, 874, 1282, 1200, 1459, 1263, 1055, 3574, 1146, 856, 831,
];

/** GA4 sessions per month, all channels. */
export const siteVisits = [
  218, 194, 1072, 197, 241, 199, 918,
  1087, 1166, 1192, 1163, 1158, 1188, 1763, 2446, 814, 907, 819, 651,
  728, 987, 1518, 1396, 1630, 1448, 1257, 4412, 1261, 1001, 953,
];

/** GA4 sessions per month from the Direct channel (typed the address, no search, no ad). */
export const directVisits = [
  85, 43, 264, 26, 37, 14, 37,
  159, 111, 182, 170, 186, 256, 377, 1094, 135, 317, 433, 314,
  228, 283, 303, 242, 262, 308, 313, 1974, 402, 364, 336,
];

/** GA4 key events per month: phone_call + form_submit + email_click (purchase events excluded). */
export const siteContacts = [
  22, 44, 83, 72, 108, 85, 27,
  32, 54, 83, 88, 66, 57, 98, 81, 26, 45, 22, 4,
  65, 43, 59, 68, 77, 72, 57, 35, 57, 53, 55,
];

/** Hero tiles: the big totals. The monthly averages sit in the next section, so nothing repeats. */
export const headline: {
  section: string;
  value: string;
  label: string;
  from?: string;
  to?: string;
  trend?: Trend;
}[] = [
  { section: "Enquiries", value: "1,738", label: "Calls, forms and emails from the new website. About two every day." },
  { section: "Growth", value: "5×", label: "The monthly website audience, from launch to 2026", from: "261 a month", to: "1,288 a month", trend: "up" },
  { section: "Google Ads", value: "1,200+", label: "Enquiries credited to Google Ads" },
  { section: "Meta Ads", value: "3.1M", label: "Times Ardent's ads were seen on Facebook and Instagram" },
];

/**
 * An average month. Every figure is a plain monthly average over the whole
 * measured period: total for the period divided by the number of months in it.
 * No year-over-year comparisons: BLXCK ran the account in both years and the
 * ad budget changed along the way, so 2025 vs 2026 is not a before/after.
 * Website figures: June 2024 – November 2026 (30 months; GA4 starts with the new site).
 * Meta figures: November 2024 – November 2026 (25 full months in the warehouse).
 * Google Ads: account lifetime, June 2024 – November 2026 (1,203 conversions, 30 months).
 * Keep each detail to one short line.
 */
export const averages: {
  channel: string;
  label: string;
  value: string;
  trend?: Trend;
  from?: string;
  to?: string;
  detail: string;
}[] = [
  { channel: "Website", label: "Calls, forms and emails", value: "58", detail: "About two every day." },
  { channel: "Website", label: "People visiting the website", value: "883", detail: "And about 1,300 a month in 2026." },
  { channel: "Website", label: "People who came straight to the site", value: "309", detail: "No search, no ad. They knew the name." },
  { channel: "Calgary", label: "Website visits from Calgary", value: "260", detail: "Ardent's second city." },
  { channel: "Meta Ads", label: "Clicks from Facebook and Instagram ads", value: "554", detail: "Nearly 14,000 clicks in all." },
  { channel: "Google Ads", label: "Enquiries from Google Ads", value: "40", detail: "More than 1,200 in all." },
];

/** Radio: what we made. No traffic claims; radio's effect can't be separated from the other activity. */
export const radio: { value: string; label: string; note: string; trend?: Trend }[] = [
  { value: "2", label: "Cities on air", note: "Edmonton and Calgary" },
  { value: "4", label: "Cuts of the jingle", note: "15- and 30-second spots, plus versions for the golf tournaments and the Free Roof Giveaway" },
  { value: "May 2026", label: "On air since", note: "Written and produced in-house by BLXCK" },
];

/** Hear the jingle. */
export const jingleUrl = "https://youtu.be/VtamRfEBqX4";

/** Brand story video. */
export const brandVideoUrl = "https://youtu.be/nM_kcDVCEg4";

/** Meta Ads, warehouse window October 2024 – November 2026. (Ads also ran June – October 2024; not counted here.) */
export const meta: { value: string; label: string; note: string; trend?: Trend }[] = [
  { value: "3.1M", label: "Times the ads were seen", note: "Facebook and Instagram" },
  { value: "13,900+", label: "Clicks through to the website", note: "On a small always-on budget" },
  { value: "125K", label: "Views in an average month", note: "Every month, all year round" },
];
