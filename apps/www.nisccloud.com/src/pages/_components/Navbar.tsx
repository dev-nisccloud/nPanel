import { useState, useRef, useEffect, type MouseEvent } from "react";
import ProductsMegaMenu, {
  ProductTag,
  productFamilies,
  productSections,
} from "./ProductsMegaMenu.tsx";
import { motion, AnimatePresence } from "motion/react";
import {
  Activity,
  ArrowLeftRight,
  AtSign,
  BarChart2,
  BookOpen,
  Building2,
  ChevronDown,
  Code2,
  FileText,
  LifeBuoy,
  Mail,
  Megaphone,
  Menu,
  MonitorSmartphone,
  Moon,
  PenTool,
  Rocket,
  Server,
  Shield,
  ShoppingCart,
  Sun,
  Target,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { FlowButton } from "@/components/ui/flow-button.tsx";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  NavbarAuthDesktop,
  NavbarAuthMobile,
  useNavbarAuth,
} from "./NavbarAuth.tsx";
import { useTheme } from "next-themes";
function resolvePublicUrl(configured: unknown, fallback: string) {
  if (typeof configured === "string" && configured.trim()) {
    return configured.trim().replace(/\/$/, "");
  }
  return fallback;
}

const NPANEL_URL = resolvePublicUrl(
  import.meta.env.VITE_NPANEL_APP_URL,
  "https://npanel.nisccloud.com",
);
const NPANEL_SIGNUP_URL = resolvePublicUrl(
  import.meta.env.VITE_NPANEL_SIGNUP_URL,
  `${NPANEL_URL}/auth/register`,
);

const DOCS_URL = resolvePublicUrl(
  import.meta.env.VITE_DOCS_URL,
  "https://docs.nisccloud.com",
);

type SubItem = {
  label: string;
  desc: string;
  href: string;
  icon: React.ComponentType<{ size?: number }>;
};

type NavItem = {
  label: string;
  href: string;
  /** Flat dropdown links. */
  children?: SubItem[];
  /** Labelled dropdown columns; used instead of `children` when set. */
  groups?: { label: string; items: SubItem[] }[];
  /** Footer line inside the dropdown. */
  footer?: { text: string; cta: string; href: string };
  /** When true, navigates with a full page load (external apps). */
  external?: boolean;
};

const dropdownItems = (item: NavItem): SubItem[] => item.groups?.flatMap((g) => g.items) ?? item.children ?? [];

const displayNavItems: NavItem[] = [
  { label: "Products", href: "/products", children: [] },
  {
    label: "Solutions",
    href: "/solutions",
    groups: [
      {
        label: "By requirement",
        items: [
          { label: "Managed Cloud", desc: "We run maintenance, updates and recovery", href: "/security/website-maintenance", icon: Server },
          { label: "Managed Business Email", desc: "Migration, setup and email administration", href: "/hosting/hybrid-email", icon: Mail },
          { label: "Managed SEO & AI Search", desc: "Our specialists execute your search plan", href: "/services/seo-ai-search#managed", icon: BarChart2 },
          { label: "Managed Advertising & Media Buying", desc: "Google, Meta and TikTok campaigns run for you", href: "/services/paid-ads", icon: Megaphone },
          { label: "Managed Social Media", desc: "Content, publishing and community", href: "/services/social-media", icon: PenTool },
          { label: "Managed Email Marketing", desc: "Campaigns planned and sent by our team", href: "/services/email-marketing#managed", icon: AtSign },
          { label: "Brand Strategy & Identity", desc: "Positioning, logos and brand kits", href: "/services/brand-identity", icon: Target },
          { label: "Website & Ecommerce Development", desc: "Websites and stores built to convert", href: "/services/website-design", icon: MonitorSmartphone },
          { label: "Custom Software & Applications", desc: "Web apps, mobile apps and internal tools", href: "/services/software", icon: Code2 },
          { label: "Website Migration", desc: "A planned move of your site and email", href: "/hosting/transfer", icon: ArrowLeftRight },
          { label: "Enterprise Implementation", desc: "Integrations, rollout and contracts", href: "/contact?solution=enterprise", icon: Shield },
        ],
      },
      {
        label: "By customer",
        items: [
          { label: "Businesses", desc: "Get online, reach customers and automate", href: "/pricing", icon: Rocket },
          { label: "Enterprises", desc: "Scale, controls and implementation options", href: "/contact?solution=enterprise", icon: Building2 },
          { label: "Agencies", desc: "Host and manage every client from one account", href: "/hosting/agency", icon: Users },
          { label: "Developers", desc: "Cloud instances, SSH and an email MCP", href: "/hosting/vps", icon: Code2 },
          { label: "Ecommerce businesses", desc: "Stores, payments and growth tools", href: "/services/ecommerce", icon: ShoppingCart },
        ],
      },
    ],
    footer: { text: "Use any product yourself, or let our experts run it.", cta: "Explore Managed Options", href: "/services" },
  },
  { label: "Platform", href: "/platform" },
  { label: "Pricing", href: "/pricing" },
  {
    label: "Resources",
    href: "/resources",
    children: [
      { label: "Blog", desc: "Guides for running and growing online", href: "/blog", icon: BookOpen },
      { label: "Customer work", desc: "Projects we have delivered", href: "/work", icon: Users },
      { label: "Help centre", desc: "Answers for your products and account", href: "/help", icon: LifeBuoy },
      { label: "Documentation", desc: "Technical guides for nPanel", href: DOCS_URL, icon: FileText },
      { label: "Compare", desc: "How Nisc Cloud compares", href: "/compare", icon: ArrowLeftRight },
      { label: "Status", desc: "Service status and incidents", href: "/status", icon: Activity },
    ],
    footer: { text: "Already a customer?", cta: "Open nPanel", href: NPANEL_URL },
  },
];

function DropdownLink({ child, onClose }: { child: SubItem; onClose: () => void }) {
  const className = "flex items-start gap-3 p-2.5 rounded-xl hover:bg-muted/60 transition-colors text-left group";
  const body = (
    <>
      <span className="mt-0.5 text-primary shrink-0">
        <child.icon size={16} />
      </span>
      <span>
        <span className="block text-sm font-medium text-foreground group-hover:text-primary transition-colors leading-snug">
          {child.label}
        </span>
        <span className="block text-xs text-muted-foreground mt-0.5 leading-snug">{child.desc}</span>
      </span>
    </>
  );
  if (/^https?:/.test(child.href)) {
    return (
      <a href={child.href} onClick={onClose} className={className}>
        {body}
      </a>
    );
  }
  return (
    <Link to={child.href} onClick={onClose} className={className}>
      {body}
    </Link>
  );
}

function MegaDropdown({
  item,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  item: NavItem;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  if (!dropdownItems(item).length) return null;
  const footer = item.footer ?? { text: "Not sure? We'll help you choose.", cta: "Talk to us", href: "/contact" };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={`glass-surface-strong absolute left-1/2 top-full z-50 mt-1 -translate-x-1/2 overflow-hidden rounded-2xl ${item.groups ? "w-[640px]" : "w-[580px]"}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {item.groups ? (
        <div className="space-y-3 p-4">
          {item.groups.map((group, index) => (
            <div key={group.label} className={index > 0 ? "border-t border-border pt-3" : undefined}>
              <p className="px-2.5 pb-1 text-xs font-semibold text-muted-foreground">{group.label}</p>
              <div className="grid grid-cols-2 gap-1">
                {group.items.map((child) => (
                  <DropdownLink key={child.href + child.label} child={child} onClose={onClose} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 grid grid-cols-2 gap-1">
          {dropdownItems(item).map((child) => (
            <DropdownLink key={child.href + child.label} child={child} onClose={onClose} />
          ))}
        </div>
      )}
      <div className="border-t border-border bg-muted/30 px-5 py-3 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{footer.text}</span>
        <Button asChild size="sm" variant="ghost" className="text-xs h-7">
          {/^https?:/.test(footer.href) ? (
            <a href={footer.href} onClick={onClose}>
              {footer.cta}
            </a>
          ) : (
            <Link to={footer.href} onClick={onClose}>
              {footer.cta}
            </Link>
          )}
        </Button>
      </div>
    </motion.div>
  );
}

const PRODUCTS_NAV_HREF = displayNavItems.find((item) => item.label === "Products")?.href ?? null;

/** Index of the product family that owns this path, so the mobile menu opens where the visitor is. */
function familyIndexForPath(pathname: string): number | null {
  const index = productFamilies.findIndex((family) =>
    family.href === pathname ||
    productSections(family).some((section) =>
      section.items.some((service) => service.href.split(/[?#]/)[0] === pathname),
    ),
  );
  return index >= 0 ? index : null;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [mobileFamily, setMobileFamily] = useState<number | null>(0);
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef<HTMLDivElement>(null);
  const menuScrollRef = useRef<HTMLDivElement>(null);
  const menuSectionRefs = useRef(new Map<string, HTMLElement>());

  /** Bring a just-opened menu section to the top; the section above may have collapsed. */
  const scrollMenuTo = (key: string, afterMs = 0) => {
    window.setTimeout(() => {
      requestAnimationFrame(() => {
        const container = menuScrollRef.current;
        const el = menuSectionRefs.current.get(key);
        if (!container || !el) return;
        const top =
          el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - 8;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        container.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
      });
    }, afterMs);
  };
  const menuSectionRef = (key: string) => (el: HTMLElement | null) => {
    if (el) menuSectionRefs.current.set(key, el);
    else menuSectionRefs.current.delete(key);
  };
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const auth = useNavbarAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [atTop, setAtTop] = useState(true);
  const [inHero, setInHero] = useState(true);
  const hasDarkHero = location.pathname === "/" || location.pathname === "/careers";
  const overHero = hasDarkHero && inHero && !open && !activeDropdown;

  useEffect(() => {
    if (!hasDarkHero) return;
    const update = () => {
      setAtTop(window.scrollY < 24);
      const hero = document.getElementById("hero");
      setInHero(!hero || hero.getBoundingClientRect().bottom > 64);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [hasDarkHero]);

  useEffect(() => {
    setOpen(false);
    setActiveDropdown(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setActiveDropdown(null);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  useEffect(() => {
    if (!open) return;
    const family = familyIndexForPath(location.pathname);
    if (family != null && PRODUCTS_NAV_HREF) {
      setMobileExpanded(PRODUCTS_NAV_HREF);
      setMobileFamily(family);
      scrollMenuTo(`family-${family}`, 50);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const openDropdown = (href: string) => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    setActiveDropdown(href);
  };

  const scheduleClose = () => {
    closeTimeout.current = setTimeout(() => setActiveDropdown(null), 240);
  };

  const cancelClose = () => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
  };

  const handleLogoClick = (event: MouseEvent) => {
    if (location.pathname === "/") {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCreateAccount = () => {
    window.location.assign(NPANEL_SIGNUP_URL);
  };
  const showCreateAccount = auth.status !== "signed-in";

  const handleNavItemClick = (item: NavItem) => {
    if (item.external) {
      window.location.assign(item.href);
      return;
    }
    if (item.label === "Products" || dropdownItems(item).length) {
      cancelClose();
      setActiveDropdown(activeDropdown === item.href ? null : item.href);
      return;
    }
    navigate(item.href);
    setActiveDropdown(null);
  };

  const navFocus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <nav
      aria-label="Main navigation"
      ref={navRef}
      className={`nav-bar fixed left-0 right-0 top-0 z-50 border-x-0 border-t-0 ${overHero ? `nav-over-hero${atTop ? "" : " is-scrolled"}` : "glass-surface"}`}
    >
      {activeDropdown && !open && (
        <button
          aria-label="Close navigation"
          onClick={() => setActiveDropdown(null)}
          className="fixed inset-0 top-16 -z-10 hidden h-screen bg-foreground/10 xl:block"
        />
      )}
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-8">
        {/* Logo */}
        <Link
          to="/"
          aria-label="Nisc Cloud home"
          className={`flex items-center gap-2.5 shrink-0 rounded-lg transition-opacity hover:opacity-85 ${navFocus}`}
          onClick={handleLogoClick}
        >
          <img
            src="/nisccloud-logo.svg"
            alt="Nisc Cloud"
            className="nav-logo h-9 w-auto max-w-[180px] object-contain"
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden xl:flex flex-1 items-center justify-center gap-1">
          {displayNavItems.map((item) => {
            const hasDropdown = item.label === "Products" || dropdownItems(item).length > 0;
            const isCurrentPage =
              location.pathname === item.href ||
              (item.href !== "/" && location.pathname.startsWith(item.href));
            return (
              <div
                key={item.href}
                className="relative"
                onMouseLeave={() => {
                  if (hasDropdown) scheduleClose();
                }}
              >
                {hasDropdown ? (
                  <button
                    type="button"
                    aria-expanded={activeDropdown === item.href}
                    onClick={() => handleNavItemClick(item)}
                    onMouseEnter={() => {
                      cancelClose();
                      openDropdown(item.href);
                    }}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer font-normal ${navFocus} ${
                      activeDropdown === item.href
                        ? "text-primary bg-primary/5"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-200 ${activeDropdown === item.href ? "rotate-180" : ""}`}
                    />
                  </button>
                ) : (
                  <Link
                    to={item.href}
                    reloadDocument={item.external}
                    aria-current={isCurrentPage && !item.external ? "page" : undefined}
                    onClick={() => setActiveDropdown(null)}
                    onMouseEnter={() => {
                      cancelClose();
                      setActiveDropdown(null);
                    }}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors font-normal ${navFocus} ${
                      isCurrentPage && !item.external
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    {item.label}
                  </Link>
                )}
                {isCurrentPage && !hasDropdown && !item.external && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                )}
                <AnimatePresence>
                  {activeDropdown === item.href &&
                    hasDropdown &&
                    (item.label === "Products" ? (
                      <ProductsMegaMenu
                        onMouseEnter={cancelClose}
                        onMouseLeave={scheduleClose}
                        onClose={() => setActiveDropdown(null)}
                      />
                    ) : (
                      <MegaDropdown
                        item={item}
                        onClose={() => setActiveDropdown(null)}
                        onMouseEnter={cancelClose}
                        onMouseLeave={scheduleClose}
                      />
                    ))}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 xl:flex">
            <NavbarAuthDesktop auth={auth} />
            {showCreateAccount && (
              <FlowButton
                text="Create account"
                size="sm"
                variant="filled"
                onClick={handleCreateAccount}
              />
            )}
          </div>
          <button
            type="button"
            aria-label={
              resolvedTheme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            className="rounded-lg p-2 text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary"
          >
            {resolvedTheme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            type="button"
            className={`cursor-pointer rounded-lg p-2 text-foreground xl:hidden ${navFocus}`}
            onClick={() => {
              setOpen(!open);
              setActiveDropdown(null);
            }}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-surface-strong overflow-hidden border-x-0 border-b-0 xl:hidden"
          >
            <div
              ref={menuScrollRef}
              className="px-4 py-3 flex flex-col gap-1 h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain pb-10"
            >
              {displayNavItems.map((item) => {
                const hasChildren = item.label === "Products" || dropdownItems(item).length > 0;
                return (
                  <div key={item.href} ref={menuSectionRef(`item-${item.href}`)}>
                    <button
                      aria-expanded={
                        hasChildren ? mobileExpanded === item.href : undefined
                      }
                      onClick={() => {
                        if (item.external) {
                          window.location.assign(item.href);
                          setOpen(false);
                          return;
                        }
                        if (hasChildren) {
                          const opening = mobileExpanded !== item.href;
                          setMobileExpanded(opening ? item.href : null);
                          if (opening) scrollMenuTo(`item-${item.href}`, 320);
                        } else {
                          navigate(item.href);
                          setOpen(false);
                        }
                      }}
                      type="button"
                      className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-semibold text-foreground hover:bg-muted/50 transition-colors cursor-pointer ${navFocus}`}
                    >
                      {item.label}
                      {hasChildren && (
                        <ChevronDown
                          size={14}
                          className={`transition-transform text-muted-foreground ${mobileExpanded === item.href ? "rotate-180" : ""}`}
                        />
                      )}
                    </button>
                    <AnimatePresence>
                      {mobileExpanded === item.href && hasChildren && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden pl-2"
                        >
                          {item.label === "Products"
                            ? productFamilies.map((family, index) => {
                                const FamilyIcon = family.icon;
                                return (
                                  <div
                                    key={family.label}
                                    ref={menuSectionRef(`family-${index}`)}
                                    className="mb-2 rounded-xl border border-border"
                                  >
                                    <button
                                      type="button"
                                      aria-expanded={mobileFamily === index}
                                      onClick={() => {
                                        const opening = mobileFamily !== index;
                                        setMobileFamily(opening ? index : null);
                                        if (opening) scrollMenuTo(`family-${index}`);
                                      }}
                                      className={`flex w-full items-center gap-3 p-4 text-left text-sm font-semibold ${navFocus}`}
                                    >
                                      <FamilyIcon
                                        size={21}
                                        className="text-primary"
                                      />
                                      <span className="flex-1">
                                        {family.label}
                                      </span>
                                      <ChevronDown
                                        size={16}
                                        className={
                                          mobileFamily === index
                                            ? "rotate-180"
                                            : ""
                                        }
                                      />
                                    </button>
                                    {mobileFamily === index && (
                                      <div className="px-4 pb-3">
                                        {productSections(family).map((section) => (
                                          <div key={section.label || "links"}>
                                            {section.label ? (
                                              <p className="px-2 pt-2 text-xs font-semibold text-muted-foreground">
                                                {section.label}
                                              </p>
                                            ) : null}
                                            {section.items.map((service) => {
                                          const Icon = service.icon;
                                          return (
                                            <Link
                                              key={service.label}
                                              to={service.href}
                                              onClick={() => setOpen(false)}
                                              className={`flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left text-sm hover:bg-muted ${navFocus}`}
                                            >
                                              <Icon
                                                size={17}
                                                className="shrink-0 text-primary"
                                              />
                                              {service.label}
                                              <ProductTag href={service.href} />
                                            </Link>
                                          );
                                            })}
                                          </div>
                                        ))}
                                        <Link
                                          to={family.href}
                                          onClick={() => setOpen(false)}
                                          className={`mt-2 block w-full border-t border-border px-2 py-4 text-left text-sm font-semibold text-primary hover:opacity-80 ${navFocus}`}
                                        >
                                          View all {family.label}
                                        </Link>
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            : (item.groups ?? [{ label: "", items: item.children ?? [] }]).map((group) => (
                                <div key={group.label || "links"}>
                                  {group.label ? (
                                    <p className="px-3 pt-3 pb-1 text-xs font-semibold text-muted-foreground">{group.label}</p>
                                  ) : null}
                                  {group.items.map((child) => (
                                    <a
                                      key={child.href + child.label}
                                      href={child.href}
                                      onClick={(event) => {
                                        setOpen(false);
                                        if (!/^https?:/.test(child.href)) {
                                          event.preventDefault();
                                          navigate(child.href);
                                        }
                                      }}
                                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm hover:text-foreground hover:bg-muted/50 transition-colors text-left ${navFocus}`}
                                    >
                                      <span className="text-primary shrink-0">
                                        <child.icon size={18} />
                                      </span>
                                      <span>
                                        <span className="block font-medium text-foreground">{child.label}</span>
                                        <span className="block text-xs text-muted-foreground">{child.desc}</span>
                                      </span>
                                    </a>
                                  ))}
                                </div>
                              ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
              <div className="pt-2 border-t border-border mt-1 flex flex-col gap-2">
                <NavbarAuthMobile
                  auth={auth}
                  onNavigate={() => setOpen(false)}
                />
                {showCreateAccount && (
                  <FlowButton
                    text="Create account"
                    size="sm"
                    variant="filled"
                    onClick={() => {
                      handleCreateAccount();
                      setOpen(false);
                    }}
                    className="w-full justify-center"
                  />
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
