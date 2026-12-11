import ServicePageShell from "@/pages/_components/ServicePageShell.tsx";
import { SSL_PLANS, SERVICE_PACKAGE_NOTES } from "@/lib/service-packages.ts";
import { Lock, Shield, Globe, Award, Zap, Eye, CheckCircle, Server } from "lucide-react";
import type { ShowcaseBlock } from "@/pages/_components/ServiceShowcaseSection.tsx";

// ─── Hero Illustration ────────────────────────────────────────────────────────

function SslIllustration() {
  return (
    <div className="space-y-3 select-none">
      {/* Browser address bar mockup */}
      <div className="bg-white dark:bg-card rounded-2xl border border-border/40 shadow-lg overflow-hidden">
        <div className="bg-muted/70 px-4 py-2.5 flex items-center gap-2 border-b border-border/30">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
          </div>
          <div className="flex-1 mx-3 bg-white dark:bg-background border border-border/40 rounded-lg px-3 py-1 flex items-center gap-2">
            <Lock size={11} className="text-green-500 shrink-0" />
            <span className="font-mono text-green-600 font-semibold text-[11px]">https://</span>
            <span className="font-mono text-muted-foreground text-[11px]">yourbusiness.com</span>
          </div>
        </div>
        <div className="p-4 space-y-2.5">
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3 text-xs">
            <div className="font-bold text-green-700 dark:text-green-300 mb-1.5 flex items-center gap-1.5">
              <CheckCircle size={13} /> Connection encrypted
            </div>
            <div className="text-green-600 dark:text-green-400 space-y-0.5">
              <div>Issued for: yourbusiness.com</div>
              <div>Certificate valid</div>
            </div>
          </div>
        </div>
      </div>

      {/* Certificate types */}
      <div className="bg-card rounded-2xl border border-border/40 shadow-md p-4">
        <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Validation levels</div>
        <div className="space-y-2">
          {[
            { type: "DV", use: "Confirms you control the domain" },
            { type: "OV", use: "Adds checks on your organisation" },
            { type: "EV", use: "The most thorough organisation checks" },
          ].map(({ type, use }) => (
            <div key={type} className="flex items-center gap-3 text-xs p-2.5 rounded-xl bg-muted/40 border border-border/30">
              <span className="bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">{type}</span>
              <span className="text-muted-foreground">{use}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Showcase blocks ──────────────────────────────────────────────────────────

const showcaseBlocks: ShowcaseBlock[] = [
  {
    tag: "SSL in Action",
    headline: "Encrypted connections for every visitor",
    body: "A certificate lets browsers connect to your site over HTTPS, so the information visitors send cannot easily be read or altered in transit. Without one, browsers label the site “Not secure”.",
    bullets: [
      "HTTPS once the certificate is installed and active",
      "Avoids the browser “Not secure” label",
      "Encryption strength depends on your server and the visitor’s browser",
    ],
    mockupRight: true,
    visual: "trust",
  },
  {
    tag: "Payment Ready",
    headline: "SSL is required for secure online payments",
    body: "Any site that collects payment or personal data needs HTTPS with a valid SSL certificate. We help you install it correctly so checkout and forms stay protected.",
    bullets: [
      "Required for secure payment and form flows",
      "Encryption in transit is one of the PCI DSS requirements for payment pages",
      "Installation support for compatible hosting",
    ],
    mockupRight: false,
    visual: "security",
  },
];

export default function SslPage() {
  return (
    <ServicePageShell
      badge="SSL Certificates"
      headline={<>Encrypt connections <span className="text-primary">to your website.</span></>}
      subtext="Choose a certificate for your domain and validation requirements, with installation support for compatible hosting."
      serviceType="hosting"
      checkoutServiceType="ssl_certificate"
      checkoutProductName="SSL Certificate"
      heroIllustration={<SslIllustration />}
      heroTrustBadge={{ line1: "DV, OV and EV", line2: "Installation support" }}
      trustStats={[
        { value: "Sectigo", label: "Certificate Authority" },
        { value: "DV · OV · EV", label: "Validation Levels" },
        { value: "Included", label: "Installation Support" },
        { value: "Wildcard", label: "And Multi-Domain Options" },
      ]}
      features={[
        {
          icon: <Lock size={20} />,
          title: "Encryption in transit",
          desc: "HTTPS encrypts the connection between your visitors' browsers and your server. The protocol and cipher used depend on your server configuration and the visitor's browser.",
        },
        {
          icon: <Shield size={20} />,
          title: "No “Not secure” label",
          desc: "Browsers mark pages served over plain HTTP as “Not secure”. An active certificate lets them load over HTTPS instead. It does not remove malware or phishing warnings, which depend on what the site contains.",
        },
        {
          icon: <Globe size={20} />,
          title: "Domain or organisation validation",
          desc: "Domain Validation (DV) confirms you control the domain. Organisation Validation (OV) and Extended Validation (EV) add checks on the organisation that owns it.",
        },
        {
          icon: <Award size={20} />,
          title: "Issued by Sectigo",
          desc: "Our SSL certificates are issued by Sectigo, a globally recognised certificate authority. Compatible with nearly all browsers and mobile devices.",
        },
        {
          icon: <Zap size={20} />,
          title: "Guided validation",
          desc: "DV certificates issue once domain control is confirmed. For OV and EV certificates, we guide you through the organisation checks step by step.",
        },
        {
          icon: <Eye size={20} />,
          title: "Extended validation (EV)",
          desc: "EV is the most thorough validation level. Your verified organisation details appear in the certificate information. Modern browsers show the same padlock for DV, OV and EV.",
        },
        {
          icon: <CheckCircle size={20} />,
          title: "Wildcard and multi-domain support",
          desc: "A Wildcard certificate covers your domain and its first-level subdomains. Multi-Domain (SAN) certificates cover several domains under a single certificate.",
        },
        {
          icon: <Server size={20} />,
          title: "Installation support",
          desc: "On compatible hosting, our team can install the certificate, turn on HTTPS redirects and help resolve mixed-content warnings.",
        },
      ]}
      plans={SSL_PLANS}
      addons={[
        { id: "ssl-addon-wildcard", label: "Wildcard Upgrade (unlimited subdomains)", price: 2000, period: "yr" },
        { id: "ssl-addon-san", label: "Multi-Domain SAN (up to 5 domains)", price: 2500, period: "yr" },
      ]}
      process={[
        { num: "01", title: "Choose certificate type", desc: "Select DV to validate domain control, or OV or EV when you also need your organisation verified in the certificate details." },
        { num: "02", title: "Domain verification", desc: "For DV certificates, verify domain ownership via email or DNS record. For OV/EV, we guide you through business document submission." },
        { num: "03", title: "Certificate issued", desc: "The certificate authority issues the certificate once validation is complete. OV and EV take longer because they include organisation checks." },
        { num: "04", title: "Install and test", desc: "On compatible hosting, our team can install the certificate, turn on HTTPS redirects and check for mixed-content warnings." },
      ]}
      whyPoints={[
        { title: "HTTPS is no longer optional", visual: "security", desc: "Browsers mark plain HTTP pages as ‘Not secure’, and many payment providers and browser features require HTTPS." },
        { title: "Protects your customers' data", visual: "ownership", desc: "SSL encrypts credit card numbers, personal details, and login credentials in transit. A practical obligation for any website that collects user data." },
        { title: "Builds checkout confidence", visual: "payment", desc: "Forms and checkout pages served over HTTPS protect the details visitors enter while they are in transit." },
        { title: "Installation support included", visual: "support", desc: "Our team can help install the certificate, enforce HTTPS and resolve mixed-content warnings within the agreed hosting setup." },
        { title: "Expiry reminders, never go unsecured", visual: "automation", desc: "We remind you before your certificate expires so you can renew it in time." },
        { title: "Works across common hosting setups", visual: "integrate", desc: "Sectigo certificates support common web-server and cloud configurations. We confirm compatibility with your environment before installation." },
      ]}
      faqs={[
        { q: "What is the difference between DV, OV, and EV certificates?", a: "DV (Domain Validated) confirms you control the domain. OV (Organisation Validated) also verifies your organisation's details. EV (Extended Validation) applies the most thorough organisation checks. All three encrypt the connection in the same way; they differ in what is verified about the owner." },
        { q: "My hosting already includes a free SSL. Why would I buy one?", a: "A free Let's Encrypt certificate is domain-validated and suits many sites. Buy a certificate when you need organisation validation (OV or EV), a warranty from the certificate authority, or a longer certificate-management arrangement." },
        { q: "Will you install the SSL on my server?", a: "We provide installation support on compatible hosting, including HTTPS redirects and mixed-content checks. For other platforms, we confirm what is possible before you buy." },
        { q: "What is a Wildcard SSL certificate?", a: "A Wildcard SSL (available as an add-on) secures your main domain and its first-level subdomains. For example, *.yourbusiness.com covers shop.yourbusiness.com and mail.yourbusiness.com, but not a.shop.yourbusiness.com." },
        { q: "Is SSL required for accepting online payments?", a: "Yes. Sites that collect payment or personal information need HTTPS with a valid SSL certificate. It is a basic requirement for secure checkout and forms." },
        { q: "What happens if my SSL expires?", a: "An expired certificate causes browsers to show a full-page security warning. We remind you before expiry so you can renew in time." },
      ]}
      pricingNote={SERVICE_PACKAGE_NOTES.SSL}
      ctaHeadline="Encrypt connections to your website"
      ctaSubtext="Choose the validation level you need, with installation support for compatible hosting."
      showcaseBlocks={showcaseBlocks}
    />
  );
}
