import { serviceGroups, slugify } from "@/lib/content";
import { baseUrl, caseStudySeo, serviceSeo } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamic = "force-static";

const link = (name: string, path: string, note: string) => `- [${name}](${baseUrl}${path}): ${note}`;

/**
 * /llms.txt: a plain summary of the site for AI assistants (llmstxt.org).
 * Built from the site's own content so it can't drift. Like the sitemap, it
 * leaves out the plan builder, medical marketing and leads pages.
 */
export function GET() {
  const services = serviceGroups.flatMap((g) => [
    `## Services: ${g.title}`,
    "",
    ...g.items.map((s) => {
      const slug = slugify(s.name);
      return link(s.name, `/services/${slug}`, serviceSeo[slug]?.description ?? s.detail);
    }),
    "",
  ]);

  const body = [
    `# ${site.name}`,
    "",
    "> Full-service marketing agency in Edmonton, Alberta: strategy, branding, advertising, social media, video, photography, jingles, web design and SEO. Works with businesses in Edmonton, Calgary and across Canada.",
    "",
    `- Phone: ${site.contact.phoneDisplay}`,
    `- Email: ${site.contact.email}`,
    `- Address: ${site.contact.address}`,
    `- Instagram: ${site.social.instagram}`,
    `- LinkedIn: ${site.social.linkedin}`,
    "",
    "## Main pages",
    "",
    link("Home", "", "Overview of the agency, its services and its work."),
    link("Services", "/services", "Every service in one place."),
    link("Our work", "/our-work", "Case studies and portfolio."),
    link("Portfolio", "/portfolio", "Branding, websites, video, photography, social and ad work."),
    link("Contact", "/contact", "Send a message or call to start a project or ask for an estimate."),
    "",
    ...services,
    "## Case studies",
    "",
    link(caseStudySeo.ardent.title, "/ardent-case-study", caseStudySeo.ardent.description),
    link(caseStudySeo.optometrists.title, "/optometrists-case-study", caseStudySeo.optometrists.description),
    "",
    "## Optional",
    "",
    link("Privacy policy", "/privacy-policy", "How the site collects and uses information."),
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
