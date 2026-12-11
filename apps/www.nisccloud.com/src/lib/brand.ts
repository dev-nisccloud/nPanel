/**
 * Public brand and company identity. The legal entity and the commercial brand are kept apart so a
 * future trading name changes `BRAND.name` and the logo only. Product IDs, domains, email
 * addresses and backend contracts must not read from here.
 */

export const LEGAL_ENTITY = {
  name: "Nisc Cloud Limited",
  nameUpper: "NISC CLOUD LIMITED",
  registration: "PVT-ZQUX33PK",
  odpcRegistration: "160-3417-5D07",
  foundingDate: "2019",
  address: {
    street: "Applewood, Office 805, Ngong Road",
    locality: "Nairobi",
    country: "KE",
    display: "Applewood, Office 805, Ngong Road, Nairobi, Kenya",
  },
} as const;

export const BRAND = {
  name: "Nisc Cloud",
  platformName: "nPanel",
  origin: "https://nisccloud.com",
  logo: "/nisccloud-logo.svg",
  themeColor: "#38b6ff",
  description:
    "Nisc Cloud is a cloud hosting and business technology company providing cloud infrastructure, business email, intelligent marketing tools and AI-powered automation through its connected platform, nPanel.",
  descriptionAudience:
    "Built for businesses, enterprises, agencies and developers, Nisc Cloud gives customers the freedom to operate independently, automate their workflows and access managed services and specialized expertise on demand.",
  shortDescription:
    "Cloud hosting, business email, intelligent marketing tools and AI automation in one connected platform.",
  metaTitle: "Nisc Cloud | Cloud Hosting, Marketing Technology & AI",
  metaDescription:
    "Cloud hosting, business email, intelligent marketing tools and AI automation in one connected platform. Get started independently or access managed expertise.",
  audience: "Built for businesses, enterprises, agencies and developers.",
  contact: {
    salesEmail: "sales@nisccloud.com",
    supportEmail: "support@nisccloud.com",
    phone: "+254748777666",
    phoneDisplay: "+254 748 777 666",
  },
  social: {
    facebook: "https://www.facebook.com/nisccloud",
    instagram: "https://www.instagram.com/nisccloud",
    linkedin: "https://www.linkedin.com/company/nisccloud",
    x: "https://www.twitter.com/nisccloud",
    xHandle: "@nisccloud",
  },
} as const;

/** Copyright line for footers. Uses the legal entity, not the trading brand. */
export function copyrightLine(year = new Date().getFullYear()): string {
  return `© ${year} ${LEGAL_ENTITY.name}. All rights reserved.`;
}

/** Organization JSON-LD shared by index.html and route metadata. */
export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${BRAND.origin}/#organization`,
    name: BRAND.name,
    legalName: LEGAL_ENTITY.name,
    description: BRAND.description,
    url: BRAND.origin,
    foundingDate: LEGAL_ENTITY.foundingDate,
    logo: `${BRAND.origin}${BRAND.logo}`,
    email: BRAND.contact.salesEmail,
    telephone: BRAND.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: LEGAL_ENTITY.address.street,
      addressLocality: LEGAL_ENTITY.address.locality,
      addressCountry: LEGAL_ENTITY.address.country,
    },
    areaServed: { "@type": "Country", name: "Kenya" },
    knowsAbout: [
      "Cloud hosting",
      "Cloud infrastructure",
      "Domain registration",
      "Business email",
      "Marketing technology",
      "SEO and AI search optimization",
      "Email marketing automation",
      "AI automation",
    ],
    sameAs: [BRAND.social.facebook, BRAND.social.instagram, BRAND.social.linkedin, BRAND.social.x],
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${BRAND.origin}/#website`,
    name: BRAND.name,
    url: BRAND.origin,
    description: BRAND.shortDescription,
    publisher: { "@id": `${BRAND.origin}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${BRAND.origin}/hosting/domains?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}
