import { useState } from "react";
import { motion } from "motion/react";
import {
  Search,
  ChevronRight,
  BookOpen,
  Server,
  Mail,
  Globe,
  Shield,
  Zap,
  HelpCircle,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { Input } from "@/components/ui/input.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { cn } from "@/lib/utils.ts";
import Navbar from "@/pages/_components/Navbar.tsx";
import Footer from "@/pages/_components/Footer.tsx";

// ─── Types ────────────────────────────────────────────────────────────────────

type Article = {
  title: string;
  summary: string;
  content: string;
  tags: string[];
};

type Category = {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  articles: Article[];
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const categories: Category[] = [
  {
    id: "hosting",
    label: "Web Hosting",
    icon: <Server size={18} />,
    color: "oklch(0.60 0.22 235)",
    articles: [
      {
        title: "How to create a new business email account",
        summary:
          "Step-by-step guide to creating business email addresses in your hosting control panel.",
        content: `Log in to nPanel at npanel.nisccloud.com. Choose your organisation, open Emails or your hosting service, and select Mail to manage mailboxes. Follow the account setup prompts, then use the Nisc Mail client or configure your preferred IMAP email client. Contact support if you need help with migration or configuration.`,
        tags: ["email", "npanel", "setup"],
      },
      {
        title: "How to point your domain to Nisc Cloud hosting",
        summary:
          "Update your domain's nameservers to connect it to your hosting account.",
        content: `Log into the registrar where you purchased your domain. Find DNS or Nameserver settings. Replace the existing nameservers with the Nisc Cloud nameservers shown for your hosting service in nPanel. If you cannot find them, contact support and we will confirm them for your account. Save the changes. DNS propagation takes 24 to 48 hours globally, though most visitors see the change within 2 to 4 hours. You can test propagation at dnschecker.org.`,
        tags: ["domain", "dns", "nameservers"],
      },
      {
        title: "How to install WordPress on your hosting account",
        summary:
          "One-click WordPress installation from your hosting control panel.",
        content: `Log in to nPanel and open your hosting service, then launch the hosting control panel. Open the WordPress installer (WordPress Toolkit on plans that include it) and choose Install. Fill in your domain, site name, admin username, and password. Select your preferred language and click Install. WordPress will be live on your domain within 2 to 3 minutes. Your admin panel is accessible at yourdomain.com/wp-admin.`,
        tags: ["wordpress", "install", "npanel"],
      },
      {
        title: "How to upload files via File Manager",
        summary:
          "Upload HTML files, images, and assets directly through File Manager.",
        content: `Log in to nPanel, open your hosting service, launch the hosting control panel and open File Manager. Open your domain's document root folder, httpdocs on standard hosting plans. Click Upload in the top menu. Drag and drop your files or click Select File to browse. Files upload immediately. For websites, ensure your main file is named index.html or index.php. For WordPress sites, use File Manager only for uploads and themes - avoid editing core files.`,
        tags: ["file manager", "upload", "npanel"],
      },
    ],
  },
  {
    id: "domains",
    label: "Domains",
    icon: <Globe size={18} />,
    color: "oklch(0.55 0.18 195)",
    articles: [
      {
        title: "How to register a .co.ke domain name",
        summary: "Register a Kenyan domain name for your business.",
        content: `Visit nisccloud.com/hosting/domains and use the domain search bar to check availability for your preferred .co.ke name. Add it to your cart. Complete the checkout and provide your contact details (WHOIS information). Registration is processed automatically after payment and you will receive a confirmation email. You can then point it to any hosting account or set up DNS records from your domain dashboard.`,
        tags: ["domain", "registration", ".co.ke"],
      },
      {
        title: "How to set up DNS records for your domain",
        summary:
          "A and CNAME records explained - point your domain to any service.",
        content: `Log in to nPanel and open your domain's DNS settings. To point your domain to a hosting server, add an A Record with the name @ and the value set to your server's IP address. To point www to your main domain, add a CNAME Record with name www pointing to yourdomain.com. For email, you will need MX records. If your email is hosted with Nisc Cloud, use the records shown in nPanel. Changes take up to 24 hours to propagate.`,
        tags: ["dns", "a record", "cname", "mx"],
      },
      {
        title: "How to enable Auto-Renewal for your domain",
        summary:
          "Never let your domain expire accidentally - enable auto-renewal today.",
        content: `Log in to nPanel, open the domain and turn on auto-renewal, then check that your payment details are up to date. Whether or not auto-renewal is on, we send renewal reminders at 60, 30 and 7 days before expiry. For generic domains such as .com, .net and .org we also send a notice within five days after expiry, as ICANN requires. After expiry the website and email using the domain stop working. Many domains can still be renewed for a limited time after expiry, but the period and any restore fee depend on the registry. .ke domains follow KeNIC's rules.`,
        tags: ["auto-renewal", "domain", "expiry"],
      },
    ],
  },
  {
    id: "email",
    label: "Business Email",
    icon: <Mail size={18} />,
    color: "oklch(0.42 0.10 240)",
    articles: [
      {
        title: "How to set up your business email in Outlook",
        summary:
          "Configure your Nisc Cloud email in Microsoft Outlook using IMAP.",
        content: `Open Outlook and go to File > Add Account. Enter your full email address (e.g. info@yourbusiness.com) and click Connect. Select IMAP. Enter the incoming (IMAP) server shown in your mailbox settings in nPanel, Port: 993, SSL/TLS. Enter the outgoing (SMTP) server shown in nPanel, Port: 587, STARTTLS. Enter your email password. Click Connect. Your emails will sync within a few minutes. Contact support if you cannot find your server details.`,
        tags: ["outlook", "imap", "setup", "email"],
      },
      {
        title: "How to set up email on your iPhone or Android",
        summary:
          "Add your business email to your mobile phone.",
        content: `On iPhone: Go to Settings > Mail > Accounts > Add Account > Other. Tap Add Mail Account. Enter your name, email address, password, and a description. Select IMAP. For the incoming server, use the IMAP server shown in your mailbox settings in nPanel (port 993, SSL/TLS). For the outgoing server, use the SMTP server shown in nPanel (port 587, STARTTLS). Tap Save. On Android: Open Gmail > Settings > Add account > Other. Follow the same IMAP settings above. Your emails will appear in your phone's mail app within minutes.`,
        tags: ["mobile", "iphone", "android", "email setup"],
      },
      {
        title: "Why are my emails going to spam?",
        summary:
          "Troubleshoot email deliverability issues and fix common spam problems.",
        content: `The most common reasons emails go to spam: (1) Missing DKIM, SPF, or DMARC records - contact support and we will help you set them up. (2) Sending bulk or promotional emails from your business email account - use a dedicated email marketing service instead. (3) Your email content contains spam trigger words like "FREE!!!" or "CLICK HERE NOW". (4) Your recipient's mailbox is full. (5) Low sender reputation - avoid sending to invalid email addresses. Contact our support team and we will check your email authentication settings.`,
        tags: ["spam", "deliverability", "dkim", "spf"],
      },
    ],
  },
  {
    id: "ssl",
    label: "SSL Certificates",
    icon: <Shield size={18} />,
    color: "oklch(0.50 0.14 225)",
    articles: [
      {
        title: "How to install an SSL certificate on your hosting",
        summary:
          "Step-by-step SSL installation for your Nisc Cloud hosting account.",
        content: `Free Let's Encrypt certificate: log in to nPanel, open your hosting service and launch the hosting control panel. Open your domain, choose SSL/TLS Certificates and install a free Let's Encrypt certificate for the domain and its www address. Paid certificates: once your certificate is issued, open SSL/TLS Certificates in the hosting control panel and upload the certificate, private key and CA bundle, then select it for your domain. Turn on the redirect from HTTP to HTTPS once the certificate is active. Contact our team if you would like installation support on compatible Nisc Cloud hosting.`,
        tags: ["ssl", "installation", "npanel", "https"],
      },
      {
        title: "What is the difference between HTTP and HTTPS?",
        summary: "Why your website needs HTTPS and what happens without it.",
        content: `HTTP is the standard for transferring data between browsers and websites. HTTPS adds TLS encryption, so the connection between a visitor and your website cannot easily be read or altered in transit. Without HTTPS, browsers such as Chrome label your site "Not secure", and many payment providers and browser features require it. HTTPS protects the connection only: it does not prove a business is legitimate, remove malware warnings or guarantee search rankings. A Domain Validation (DV) certificate confirms control of the domain; Organisation Validation (OV) and Extended Validation (EV) certificates add checks on the organisation behind it.`,
        tags: ["http", "https", "security", "google"],
      },
    ],
  },
  {
    id: "vps",
    label: "VPS Servers",
    icon: <Zap size={18} />,
    color: "oklch(0.35 0.06 240)",
    articles: [
      {
        title: "How to connect to your VPS via SSH",
        summary:
          "Access your VPS server using SSH from Windows, Mac, or Linux.",
        content: `Once your server is provisioned, its IP address and login details are shown in nPanel. On Mac or Linux: open Terminal and type ssh root@YOUR_IP_ADDRESS. On Windows: use the built-in OpenSSH client in PowerShell with the same command, or an SSH client such as PuTTY (host: your IP address, port 22, connection type SSH). If you added an SSH key, connect with that key. For security, we strongly recommend key-based login and disabling password authentication after your first login.`,
        tags: ["ssh", "vps", "access", "terminal"],
      },
      {
        title: "How to install LAMP stack on Ubuntu VPS",
        summary:
          "Install Apache, MySQL, and PHP on your Ubuntu VPS in under 10 minutes.",
        content: `After connecting via SSH, run these commands in order: sudo apt update && sudo apt upgrade -y (update packages). sudo apt install apache2 -y (install Apache web server). sudo apt install mysql-server -y (install MySQL). sudo mysql_secure_installation (secure your MySQL installation). sudo apt install php libapache2-mod-php php-mysql -y (install PHP). sudo systemctl restart apache2 (restart Apache). Your LAMP stack is now running. Test it by visiting your server IP in a browser - you should see the Apache default page. Upload your website files to /var/www/html/.`,
        tags: ["lamp", "apache", "mysql", "php", "ubuntu"],
      },
    ],
  },
  {
    id: "billing",
    label: "Billing and Payments",
    icon: <BookOpen size={18} />,
    color: "oklch(0.60 0.22 30)",
    articles: [
      {
        title: "How to pay for your hosting with M-Pesa",
        summary: "Complete your payment using M-Pesa STK Push or Paybill.",
        content: `We accept M-Pesa in two ways. STK Push (recommended): during checkout, select M-Pesa, enter your phone number and click Pay. You will receive a payment prompt on your phone; enter your M-Pesa PIN to complete payment. Paybill: the Paybill business number and account number for your payment are printed on your invoice in nPanel. Use the amount shown on the invoice. Payments are matched to your invoice once M-Pesa confirms them, and you will receive a confirmation email.`,
        tags: ["m-pesa", "payment", "billing"],
      },
      {
        title: "How to download your invoice",
        summary:
          "Access and download your invoices from your client dashboard.",
        content: `Log in to nPanel and open Billing, then Invoices. Find the invoice you need and click View or Download PDF. Invoices are available as soon as they are issued. If you need an official tax invoice or a statement, contact support@nisccloud.com.`,
        tags: ["invoice", "billing", "download"],
      },
    ],
  },
];

// ─── ArticleExpander ──────────────────────────────────────────────────────────

function ArticleCard({
  article,
  accentColor,
}: {
  article: Article;
  accentColor: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/30 transition-colors">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="group w-full flex items-start justify-between px-5 py-4 text-left gap-3 cursor-pointer"
      >
        <div className="flex-1 min-w-0">
          <h3 className="type-h3 text-foreground mb-0.5 transition-colors group-hover:text-primary">
            {article.title}
          </h3>
          <div className="text-xs text-muted-foreground leading-relaxed">
            {article.summary}
          </div>
        </div>
        <ChevronDown
          size={16}
          className={cn(
            "shrink-0 text-muted-foreground mt-0.5 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      <div hidden={!open} className="px-5 pb-5 border-t border-border/50">
          <div className="pt-4 text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
            {article.content}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-4">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                style={{ background: `${accentColor}15`, color: accentColor }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function HelpCentrePage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filtered = categories
    .map((cat) => ({
      ...cat,
      articles: cat.articles.filter(
        (a) =>
          !search ||
          a.title.toLowerCase().includes(search.toLowerCase()) ||
          a.summary.toLowerCase().includes(search.toLowerCase()) ||
          a.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())),
      ),
    }))
    .filter((cat) => {
      if (activeCategory && cat.id !== activeCategory) return false;
      if (search) return cat.articles.length > 0;
      return true;
    });

  const totalArticles = categories.reduce(
    (sum, c) => sum + c.articles.length,
    0,
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main id="main-content">

      {/* Hero */}
      <section className="pt-28 pb-16 px-4 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.92 0.06 235 / 0.20) 0%, transparent 70%)",
          }}
        />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-5">
              Help Centre
            </span>
            <h1 className="type-h1 mb-4 text-balance">
              How can we help you?
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              Guides, tutorials, and answers for every Nisc Cloud service.{" "}
              {totalArticles} articles across {categories.length} categories.
            </p>

            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles... e.g. 'install WordPress' or 'M-Pesa'"
                className="pl-12 h-13 text-base rounded-2xl border-border/60 focus:border-primary/50 bg-card shadow-sm"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category filter tabs */}
      <section className="border-y border-border/50 bg-muted/20 sticky top-16 z-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex gap-1 overflow-x-auto py-3 scrollbar-hide">
            <button
              onClick={() => setActiveCategory(null)}
              className={cn(
                "shrink-0 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer",
                !activeCategory
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted",
              )}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() =>
                  setActiveCategory(activeCategory === cat.id ? null : cat.id)
                }
                className={cn(
                  "shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer",
                  activeCategory === cat.id
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
                )}
              >
                {cat.icon}
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Articles */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <HelpCircle
              size={40}
              className="mx-auto text-muted-foreground/50 mb-4"
            />
            <h3 className="type-h3 mb-2">No articles found</h3>
            <p className="text-muted-foreground text-sm">
              Try a different search term or browse all categories.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {filtered.map((cat, ci) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: ci * 0.06 }}
              >
                {/* Category header */}
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${cat.color}18`, color: cat.color }}
                  >
                    {cat.icon}
                  </div>
                  <div>
                    <h2 className="type-h3">{cat.label}</h2>
                    <p className="text-xs text-muted-foreground">
                      {cat.articles.length}{" "}
                      {cat.articles.length === 1 ? "article" : "articles"}
                    </p>
                  </div>
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {cat.articles.length}
                  </Badge>
                </div>

                {/* Articles grid */}
                <div className="grid md:grid-cols-2 gap-3">
                  {cat.articles.map((article) => (
                    <ArticleCard
                      key={article.title}
                      article={article}
                      accentColor={cat.color}
                    />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Support CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 rounded-3xl border border-border p-8 text-center relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.60 0.22 235 / 0.08) 0%, oklch(0.55 0.18 195 / 0.05) 100%)",
          }}
        >
          <HelpCircle size={32} className="mx-auto text-primary mb-3" />
          <h3 className="type-h3 mb-2">
            Can't find what you're looking for?
          </h3>
          <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
            Reach our support team via WhatsApp, email or an nPanel support request, Monday to Friday,
            08:00–17:00 East Africa Time. Critical incidents are handled outside these hours where your plan includes it.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="https://wa.me/254748777666?text=Hi%20Nisc%20Cloud%2C%20I%20need%20help%20with..."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] text-white font-semibold px-6 py-2.5 rounded-2xl text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <ChevronRight size={15} />
              Chat on WhatsApp
            </a>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-2.5 rounded-2xl text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <ExternalLink size={15} />
              Open a Support Ticket
            </a>
          </div>
        </motion.div>
      </section>

      </main>
      <Footer />
    </div>
  );
}
