/**
 * Ardent Roof Systems — case study data.
 *
 * No dollar figures on the public page: spend is expressed as a percentage
 * change only. Sources: the client's GA4 property (443341198), Google Ads
 * account and Meta ad account, pulled through the BLXCK ops warehouse on
 * 2026-12-03 (`node ops ga4 --client ardent-roofing …`, `node ops sync`).
 *
 * Complete months only: June 2024 – November 2026 (30 months). The page
 * leads with simple monthly averages. "2026" means January – November 2026;
 * "2025" means the full calendar year.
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

/** Hero tiles: one plain monthly average per tile. */
export const headline: {
  section: string;
  value: string;
  label: string;
  from?: string;
  to?: string;
  trend?: Trend;
}[] = [
  { section: "Enquiries", value: "58", label: "Calls, forms and emails from the website in an average month" },
  { section: "Website", value: "1,288", label: "Website visitors in an average month of 2026", from: "261 a month at launch", to: "1,288 a month", trend: "up" },
  { section: "Meta Ads", value: "715", label: "Clicks from Facebook and Instagram ads in an average month of 2026", from: "421 a month", to: "715 a month", trend: "up" },
  { section: "Since launch", value: "1,738", label: "Calls, forms and emails from the website in 30 months" },
];

/**
 * An average month. Every figure is a plain monthly average:
 * total for the period divided by the number of months in it.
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
  { channel: "Website", label: "Calls, forms and emails from the website", value: "58", detail: "1,738 enquiries over 30 months, June 2024 to November 2026. It has held steady: 63 a month in 2024, 55 in 2025 and 58 in 2026." },
  { channel: "Website", label: "People visiting the website", value: "1,288", trend: "up", from: "876", to: "1,288", detail: "January to November 2026, against an average of 876 a month in 2025 and 261 in the site's first six months." },
  { channel: "Website", label: "Visitors who typed the address in", value: "456", trend: "up", from: "311", to: "456", detail: "Direct visits: no search and no ad link, just the name remembered. 2026 against 2025." },
  { channel: "Calgary", label: "Website visits from Calgary", value: "388", trend: "up", from: "262", to: "388", detail: "January to November 2026 against the same months of 2025, as the brand grew in its second city." },
  { channel: "Meta Ads", label: "Clicks to the website from Facebook and Instagram", value: "715", trend: "up", from: "421", to: "715", detail: "2026 against 2025, on about the same monthly budget. Each click now costs 43% less." },
  { channel: "Google Ads", label: "Enquiries from Google Ads", value: "36", detail: "Calls, forms and emails credited to Google Ads in 2026, on a budget 38% smaller than 2025. Each one costs 27% less than the year before." },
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

/** Meta Ads, October 2024 – November 2026. */
export const meta: { value: string; label: string; note: string; trend?: Trend }[] = [
  { value: "3.1M", label: "Times Ardent's ads were shown", note: "Facebook and Instagram, October 2024 to November 2026" },
  { value: "13,900+", label: "Clicks through to the website", note: "October 2024 to November 2026, on a small always-on budget" },
  { value: "43%", label: "Less paid for each click", note: "2026 against 2025, on about the same monthly budget", trend: "down" },
];
