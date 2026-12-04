import * as React from "react";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { trpcQuery } from "@/lib/domain-search/api.ts";
import { checkKenicDomains, forgetKenicDomains } from "@/lib/domain-search/kenic-check.ts";
import { KenicRetryCard, KenicSlowNotice } from "./KenicLookupStatus.tsx";
import { kenicItemToDomainSearchResult } from "@/lib/domain-search/to-domain-search-result.ts";
import {
  isKenicTld,
  isUnavailableKenicTld,
  normalizedItemToKenicCard,
  parseFullDomain,
  type KenicCardItem,
} from "@/lib/domain-search/kenic-schema.ts";
import { nameForOpenProvider } from "@/lib/domain-search/search-utils.ts";
import { getCustomerRetailDisplayPrice } from "@/lib/domain-search/customer-display-price.ts";
import { usePricing } from "@/lib/domain-search/pricing-context.tsx";
import { friendlyTakenReason } from "@/lib/domain-search/taken-reason.ts";
import type { DomainSearchResult } from "@/lib/domain-search/types.ts";
import { TldLogo } from "./TldLogo.tsx";
import { AddDomainToCartButtons } from "./AddDomainToCartButtons.tsx";
import { useCurrency } from "@/components/providers/currency.tsx";
import { convertKesForDisplay, formatCurrency } from "@/lib/currency.ts";

const EXACT_MATCH_WHY_CHOOSE =
  "This is your exact domain search, secure it before someone else does.";

export interface ExactMatchSectionProps {
  rawSearchQuery: string;
  onLoadingChange?: (loading: boolean) => void;
  isDomainInCart: (domain: string) => boolean;
  onAddToCart: (result: DomainSearchResult) => void;
  onRemoveFromCart: (domain: string) => void;
}

export function ExactMatchSection({
  rawSearchQuery,
  onLoadingChange,
  isDomainInCart,
  onAddToCart,
  onRemoveFromCart,
}: ExactMatchSectionProps) {
  const {
    getPricingInfo,
    calculatePricesBatch,
    hasDefaultSetting,
    isConversionAvailable,
    isLoadingTldSettings,
  } =
    usePricing();
  const { currency: selectedCurrency, kesToCurrencyRate } = useCurrency();
  const retailPricingReady = !isLoadingTldSettings && hasDefaultSetting;

  const normalizedRaw = React.useMemo(() => {
    let s = rawSearchQuery.trim().toLowerCase();
    s = s.replace(/^https?:\/\//, "").replace(/^www\./i, "");
    return s;
  }, [rawSearchQuery]);

  const parsed = React.useMemo(() => parseFullDomain(normalizedRaw), [normalizedRaw]);
  const fullDomain = parsed ? `${parsed.name}.${parsed.tld}`.toLowerCase() : "";
  const isUnavailable = parsed ? isUnavailableKenicTld(parsed.tld) : false;
  const isKenic = parsed ? isKenicTld(parsed.tld) : false;

  const [kenicCard, setKenicCard] = React.useState<KenicCardItem | null>(null);
  const [kenicLoading, setKenicLoading] = React.useState(false);
  const [kenicError, setKenicError] = React.useState(false);
  const [kenicAttempt, setKenicAttempt] = React.useState(0);
  const [openProviderResult, setOpenProviderResult] = React.useState<DomainSearchResult | null>(null);
  const [openProviderLoading, setOpenProviderLoading] = React.useState(false);

  const calculateRef = React.useRef(calculatePricesBatch);
  calculateRef.current = calculatePricesBatch;

  const isMountedRef = React.useRef(true);
  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  React.useEffect(() => {
    if (!parsed || !isKenic || !fullDomain) {
      setKenicCard(null);
      return;
    }
    setKenicCard(null);
    setKenicError(false);
    setKenicLoading(true);
    checkKenicDomains([fullDomain])
      .then((data) => {
        if (!isMountedRef.current) return;
        const normalized = data?.normalized;
        if (normalized && Array.isArray(normalized)) {
          const item = normalized.find((n) => n.domain.toLowerCase() === fullDomain);
          setKenicCard(item ? normalizedItemToKenicCard(item) : null);
        } else {
          setKenicCard(null);
        }
      })
      .catch(() => {
        if (!isMountedRef.current) return;
        setKenicCard(null);
        setKenicError(true);
      })
      .finally(() => {
        if (isMountedRef.current) setKenicLoading(false);
      });
  }, [fullDomain, isKenic, parsed?.name, parsed?.tld, kenicAttempt]);

  React.useEffect(() => {
    if (!parsed || isKenic || isUnavailable || !parsed.name.trim()) {
      setOpenProviderResult(null);
      return;
    }
    setOpenProviderLoading(true);
    setOpenProviderResult(null);

    trpcQuery<{
      success: boolean;
      data?: {
        results: Array<{ domain: string; status: string; reason?: string; price?: DomainSearchResult["price"] }>;
      };
      meta?: { pricesIncludeMargin?: boolean };
    }>("registrar.domains.checkAvailability", {
      name: nameForOpenProvider(parsed.name),
      extensions: [parsed.tld],
      with_price: true,
      with_whois: false,
    })
      .then(async (response) => {
        if (!isMountedRef.current) return;
        const raw = response?.success ? response.data?.results?.[0] : null;
        if (!raw || raw.domain?.toLowerCase() !== fullDomain) {
          setOpenProviderResult(null);
          return;
        }
        const domainResult: DomainSearchResult = {
          domain: raw.domain,
          status: raw.status ?? "unknown",
          reason: raw.reason,
          price: raw.price,
        };
        if (response.meta?.pricesIncludeMargin) {
          if (isMountedRef.current) setOpenProviderResult(domainResult);
          return;
        }
        const batch = calculateRef.current;
        const [priced] = await batch([domainResult]);
        if (isMountedRef.current) setOpenProviderResult(priced ?? domainResult);
      })
      .catch(() => {
        if (isMountedRef.current) setOpenProviderResult(null);
      })
      .finally(() => {
        if (isMountedRef.current) setOpenProviderLoading(false);
      });
  }, [parsed, isKenic, fullDomain]);

  const onLoadingChangeRef = React.useRef(onLoadingChange);
  onLoadingChangeRef.current = onLoadingChange;
  const anyLoading = kenicLoading || openProviderLoading;
  React.useEffect(() => {
    onLoadingChangeRef.current?.(anyLoading);
  }, [anyLoading]);

  if (!parsed || !rawSearchQuery.trim()) return null;

  // .go.ke and other non-purchasable KENIC SLDs: never show as a buyable result
  if (isUnavailable) return null;

  if (anyLoading && !kenicCard && !openProviderResult) {
    return (
      <div className="col-span-2 lg:col-span-1 bg-card border border-border rounded-lg p-3 md:p-4" aria-busy="true">
        <div className="flex justify-between items-center mb-2">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-32 mb-2" />
        {isKenic ? <KenicSlowNotice domain={fullDomain} /> : <Skeleton className="h-8 w-full mt-2" />}
      </div>
    );
  }

  if (isKenic && kenicError && !kenicCard) {
    return (
      <KenicRetryCard
        domain={fullDomain}
        onRetry={() => {
          forgetKenicDomains([fullDomain]);
          setKenicAttempt((n) => n + 1);
        }}
      />
    );
  }

  if (isKenic && kenicCard) {
    const currency = kenicCard.currency || "KES";
    const createCalc = getPricingInfo(kenicCard.domain, kenicCard.createPrice ?? 0, currency);
    const createFinal = createCalc.finalPrice;
    const displayResult = kenicItemToDomainSearchResult(kenicCard, {
      createFinal,
      createCalc,
    });
    const priceReady =
      kenicCard.available && retailPricingReady && currency === "KES" && kesToCurrencyRate !== null;
    const displayPrice =
      priceReady
        ? convertKesForDisplay(createFinal, selectedCurrency, kesToCurrencyRate)
        : null;

    return (
      <div className="col-span-2 lg:col-span-1 bg-card border border-border rounded-lg p-3 md:p-4 hover:shadow-md transition-shadow flex flex-col relative">
        <div className="flex items-center justify-between gap-2 mb-2">
          <TldLogo tld={kenicCard.tld} variant="kenyan" size={32} />
          <Badge
            className={
              kenicCard.available
                ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-xs"
                : "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 text-xs"
            }
          >
            {kenicCard.available ? "Available" : "Taken"}
          </Badge>
        </div>
        <div className="font-bold text-sm md:text-base text-primary mb-1 truncate" title={kenicCard.domain}>
          {kenicCard.domain}
        </div>
        {priceReady && (
          <div className="space-y-0.5 mb-2">
            <div className="text-sm md:text-base font-bold text-foreground">
              {formatCurrency(displayPrice!, selectedCurrency)}
            </div>
          </div>
        )}
        {kenicCard.available && retailPricingReady && !priceReady && (
          <div className="mb-2 text-xs text-muted-foreground">Price unavailable</div>
        )}
        {kenicCard.available ? (
          <div>
            
            <ul className="hidden lg:block mb-2 text-xs text-muted-foreground">
              <li className="flex gap-1.5 items-start">
                <Check className="h-3.5 w-3.5 shrink-0 mt-0.5 text-green-600 dark:text-green-400" aria-hidden />
                <span className="line-clamp-2">{EXACT_MATCH_WHY_CHOOSE}</span>
              </li>
            </ul>
          </div>
        ) : (
          friendlyTakenReason(kenicCard.reason) && (
            <div className="text-xs text-muted-foreground mb-3 line-clamp-2">
              {friendlyTakenReason(kenicCard.reason)}
            </div>
          )
        )}
        <div className="mt-auto flex items-center justify-center gap-2">
          <AddDomainToCartButtons
            domain={kenicCard.domain}
            displayResult={displayResult}
            isAvailable={kenicCard.available}
            priceReady={priceReady}
            isDomainInCart={isDomainInCart}
            onAddToCart={onAddToCart}
            onRemoveFromCart={onRemoveFromCart}
          />
        </div>
      </div>
    );
  }

  if (!isKenic && openProviderResult) {
    const r = openProviderResult;
    const { displayPrice, displayCurrency } = getCustomerRetailDisplayPrice(r);
    const sourceCurrency = r.price?.reseller?.currency ?? "USD";
    const priceReady =
      displayPrice != null &&
      displayCurrency === "KES" &&
      (sourceCurrency === "KES" || isConversionAvailable) &&
      !Number.isNaN(displayPrice) &&
      kesToCurrencyRate !== null;
    const selectedDisplayPrice =
      priceReady
        ? convertKesForDisplay(displayPrice!, selectedCurrency, kesToCurrencyRate)
        : null;
    const isAvailable = r.status === "free";
    const tld = r.domain.includes(".") ? (r.domain.split(".").slice(-1)[0] ?? "") : "";

    return (
      <div className="col-span-2 lg:col-span-1 bg-card border border-border rounded-lg p-3 md:p-4 hover:shadow-md transition-shadow flex flex-col relative">
        <div className="flex items-center justify-between gap-2 mb-2">
          <TldLogo tld={tld} variant="openprovider" size={32} />
          <Badge
            className={
              isAvailable
                ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-xs"
                : "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 text-xs"
            }
          >
            {isAvailable ? "Available" : "Taken"}
          </Badge>
        </div>
        <div className="font-bold text-sm md:text-base text-primary mb-1 truncate" title={r.domain}>
          {r.domain}
        </div>
        {isAvailable && priceReady && (
          <div className="space-y-0.5 mb-2">
            <div className="text-sm md:text-base font-bold text-foreground">
              {formatCurrency(selectedDisplayPrice!, selectedCurrency)}
            </div>
          </div>
        )}
        {isAvailable && !priceReady && (
          <div className="mb-2 text-xs text-muted-foreground">Price unavailable</div>
        )}
        {isAvailable ? (
          <div>
            
            <ul className="hidden lg:block mb-2 text-xs text-muted-foreground">
              <li className="flex gap-1.5 items-start">
                <Check className="h-3.5 w-3.5 shrink-0 mt-0.5 text-green-600 dark:text-green-400" aria-hidden />
                <span className="line-clamp-2">{EXACT_MATCH_WHY_CHOOSE}</span>
              </li>
            </ul>
          </div>
        ) : (
          friendlyTakenReason(r.reason) && (
            <div className="text-xs text-muted-foreground mb-3 line-clamp-2">{friendlyTakenReason(r.reason)}</div>
          )
        )}
        <div className="mt-auto flex items-center justify-center gap-2">
          <AddDomainToCartButtons
            domain={r.domain}
            displayResult={r}
            isAvailable={isAvailable}
            priceReady={Boolean(priceReady)}
            isDomainInCart={isDomainInCart}
            onAddToCart={onAddToCart}
            onRemoveFromCart={onRemoveFromCart}
          />
        </div>
      </div>
    );
  }

  return null;
}
