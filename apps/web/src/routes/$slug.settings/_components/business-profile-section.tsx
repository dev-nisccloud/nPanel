"use client";

import * as React from "react";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/utils/trpc";

type ServiceDraft = { name: string; description: string; url: string };
type OfferDraft = { title: string; details: string; validUntil: string };

type Draft = {
  businessName: string;
  legalName: string;
  summary: string;
  websiteUrl: string;
  industry: string;
  serviceAreas: string;
  services: ServiceDraft[];
  audiences: string;
  voice: string;
  offers: OfferDraft[];
  approvedClaims: string;
  bannedClaims: string;
  competitors: string;
  contactEmail: string;
  contactPhone: string;
};

type Profile = {
  businessName: string | null;
  legalName: string | null;
  summary: string | null;
  websiteUrl: string | null;
  industry: string | null;
  serviceAreas: string[];
  services: Array<{ name: string; description?: string; url?: string }>;
  audiences: string[];
  voice: string | null;
  offers: Array<{ title: string; details?: string; validUntil?: string }>;
  approvedClaims: string[];
  bannedClaims: string[];
  competitors: string[];
  contactEmail: string | null;
  contactPhone: string | null;
  version: number;
};

const EMPTY_DRAFT: Draft = {
  businessName: "",
  legalName: "",
  summary: "",
  websiteUrl: "",
  industry: "",
  serviceAreas: "",
  services: [],
  audiences: "",
  voice: "",
  offers: [],
  approvedClaims: "",
  bannedClaims: "",
  competitors: "",
  contactEmail: "",
  contactPhone: "",
};

function lines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function blank(value: string) {
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function toDraft(profile: Profile): Draft {
  return {
    businessName: profile.businessName ?? "",
    legalName: profile.legalName ?? "",
    summary: profile.summary ?? "",
    websiteUrl: profile.websiteUrl ?? "",
    industry: profile.industry ?? "",
    serviceAreas: profile.serviceAreas.join("\n"),
    services: profile.services.map((service) => ({
      name: service.name,
      description: service.description ?? "",
      url: service.url ?? "",
    })),
    audiences: profile.audiences.join("\n"),
    voice: profile.voice ?? "",
    offers: profile.offers.map((offer) => ({
      title: offer.title,
      details: offer.details ?? "",
      validUntil: offer.validUntil ?? "",
    })),
    approvedClaims: profile.approvedClaims.join("\n"),
    bannedClaims: profile.bannedClaims.join("\n"),
    competitors: profile.competitors.join("\n"),
    contactEmail: profile.contactEmail ?? "",
    contactPhone: profile.contactPhone ?? "",
  };
}

function validate(draft: Draft) {
  const errors: Record<string, string> = {};
  const website = draft.websiteUrl.trim();
  if (website && !/^https?:\/\/\S+$/i.test(website)) {
    errors.websiteUrl = "Use a full http or https address.";
  }
  const email = draft.contactEmail.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.contactEmail = "Enter a valid email address.";
  }
  draft.services.forEach((service, index) => {
    const url = service.url.trim();
    if (url && !/^https?:\/\/\S+$/i.test(url)) {
      errors[`service-${index}`] = "Use a full http or https address, or leave the link blank.";
    }
    if (!service.name.trim() && (service.description.trim() || url)) {
      errors[`service-${index}`] = "Add a service name, or remove this row.";
    }
  });
  draft.offers.forEach((offer, index) => {
    const date = offer.validUntil.trim();
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors[`offer-${index}`] = "Use a date as YYYY-MM-DD, or leave it blank.";
    }
    if (!offer.title.trim() && (offer.details.trim() || date)) {
      errors[`offer-${index}`] = "Add an offer title, or remove this row.";
    }
  });
  return errors;
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function BusinessProfileSection({ teamSlug }: { teamSlug: string }) {
  const utils = trpc.useUtils();
  const query = trpc.businessProfile.get.useQuery(
    { teamSlug },
    { enabled: Boolean(teamSlug), refetchOnWindowFocus: false },
  );
  const [draft, setDraft] = React.useState<Draft>(EMPTY_DRAFT);
  const [loadedVersion, setLoadedVersion] = React.useState<number | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    const profile = query.data?.profile;
    if (!profile || profile.version === loadedVersion) return;
    setDraft(toDraft(profile));
    setLoadedVersion(profile.version);
    setErrors({});
  }, [query.data?.profile, loadedVersion]);

  const save = trpc.businessProfile.update.useMutation({
    onSuccess: async () => {
      toast.success("Business profile saved");
      await utils.businessProfile.get.invalidate({ teamSlug });
    },
    onError: (error) => {
      toast.error(error.message);
      if (error.data?.code === "CONFLICT") {
        void utils.businessProfile.get.invalidate({ teamSlug });
      }
    },
  });

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const onSave = () => {
    const nextErrors = validate(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || loadedVersion == null) return;
    save.mutate({
      teamSlug,
      expectedVersion: loadedVersion,
      profile: {
        businessName: blank(draft.businessName),
        legalName: blank(draft.legalName),
        summary: blank(draft.summary),
        websiteUrl: blank(draft.websiteUrl),
        industry: blank(draft.industry),
        serviceAreas: lines(draft.serviceAreas),
        services: draft.services
          .filter((service) => service.name.trim())
          .map((service) => ({
            name: service.name.trim(),
            ...(service.description.trim() ? { description: service.description.trim() } : {}),
            ...(service.url.trim() ? { url: service.url.trim() } : {}),
          })),
        audiences: lines(draft.audiences),
        voice: blank(draft.voice),
        offers: draft.offers
          .filter((offer) => offer.title.trim())
          .map((offer) => ({
            title: offer.title.trim(),
            ...(offer.details.trim() ? { details: offer.details.trim() } : {}),
            ...(offer.validUntil.trim() ? { validUntil: offer.validUntil.trim() } : {}),
          })),
        approvedClaims: lines(draft.approvedClaims),
        bannedClaims: lines(draft.bannedClaims),
        competitors: lines(draft.competitors),
        contactEmail: blank(draft.contactEmail),
        contactPhone: blank(draft.contactPhone),
      },
    });
  };

  if (query.isLoading) {
    return (
      <div className="space-y-3 rounded-lg border bg-card p-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (query.error || !query.data) {
    return (
      <div className="rounded-lg border border-dashed px-4 py-8 text-center">
        <p className="text-sm text-destructive">{query.error?.message ?? "Could not load the business profile."}</p>
        <Button className="mt-3 min-h-11" variant="outline" onClick={() => void query.refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const { canEdit, missing, updatedBy } = query.data;
  const updatedAt = query.data.profile.updatedAt
    ? new Date(query.data.profile.updatedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
    : null;
  const readOnly = !canEdit;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          Facts Zepo, SEO and Outreach use. They do not invent claims that are not written here.
        </p>
        {missing.length > 0 ? (
          <p className="rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-300">
            Still needed: {missing.join(", ")}.
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">The essentials are filled in.</p>
        )}
        {updatedAt ? (
          <p className="text-xs text-muted-foreground">
            Last saved {updatedAt}
            {updatedBy ? ` by ${updatedBy.name || updatedBy.email}` : ""}.
          </p>
        ) : null}
        {readOnly ? (
          <p className="text-xs text-muted-foreground">You can read this profile. An owner can edit it.</p>
        ) : null}
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">The business</h2>
        <Field id="business-name" label="Business name" error={errors.businessName}>
          <Input
            id="business-name"
            value={draft.businessName}
            disabled={readOnly}
            onChange={(event) => set("businessName", event.target.value)}
          />
        </Field>
        <Field id="legal-name" label="Legal name" hint="Only if it differs from the business name.">
          <Input
            id="legal-name"
            value={draft.legalName}
            disabled={readOnly}
            onChange={(event) => set("legalName", event.target.value)}
          />
        </Field>
        <Field id="summary" label="What the business does">
          <Textarea
            id="summary"
            rows={4}
            value={draft.summary}
            disabled={readOnly}
            onChange={(event) => set("summary", event.target.value)}
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="website" label="Website" error={errors.websiteUrl}>
            <Input
              id="website"
              inputMode="url"
              placeholder="https://"
              value={draft.websiteUrl}
              disabled={readOnly}
              aria-invalid={Boolean(errors.websiteUrl)}
              aria-describedby={errors.websiteUrl ? "website-error" : undefined}
              onChange={(event) => set("websiteUrl", event.target.value)}
            />
          </Field>
          <Field id="industry" label="Industry">
            <Input
              id="industry"
              value={draft.industry}
              disabled={readOnly}
              onChange={(event) => set("industry", event.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Who you serve</h2>
        <Field id="areas" label="Service areas" hint="One place per line, such as Nairobi or Kenya.">
          <Textarea
            id="areas"
            rows={3}
            value={draft.serviceAreas}
            disabled={readOnly}
            onChange={(event) => set("serviceAreas", event.target.value)}
          />
        </Field>
        <Field id="audiences" label="Audiences" hint="One audience per line.">
          <Textarea
            id="audiences"
            rows={3}
            value={draft.audiences}
            disabled={readOnly}
            onChange={(event) => set("audiences", event.target.value)}
          />
        </Field>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label>Services</Label>
            {canEdit ? (
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => set("services", [...draft.services, { name: "", description: "", url: "" }])}
              >
                Add service
              </Button>
            ) : null}
          </div>
          {draft.services.length === 0 ? (
            <p className="text-xs text-muted-foreground">No services yet.</p>
          ) : null}
          {draft.services.map((service, index) => (
            <div key={index} className="space-y-2 rounded-lg border p-3">
              <Field id={`service-name-${index}`} label="Service name" error={errors[`service-${index}`]}>
                <Input
                  id={`service-name-${index}`}
                  value={service.name}
                  disabled={readOnly}
                  aria-invalid={Boolean(errors[`service-${index}`])}
                  onChange={(event) => {
                    const services = draft.services.slice();
                    services[index] = { ...service, name: event.target.value };
                    set("services", services);
                  }}
                />
              </Field>
              <Field id={`service-url-${index}`} label="Link" hint="Optional.">
                <Input
                  id={`service-url-${index}`}
                  inputMode="url"
                  placeholder="https://"
                  value={service.url}
                  disabled={readOnly}
                  onChange={(event) => {
                    const services = draft.services.slice();
                    services[index] = { ...service, url: event.target.value };
                    set("services", services);
                  }}
                />
              </Field>
              <Field id={`service-description-${index}`} label="Description">
                <Textarea
                  id={`service-description-${index}`}
                  rows={2}
                  value={service.description}
                  disabled={readOnly}
                  onChange={(event) => {
                    const services = draft.services.slice();
                    services[index] = { ...service, description: event.target.value };
                    set("services", services);
                  }}
                />
              </Field>
              {canEdit ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11 text-destructive hover:text-destructive"
                  onClick={() => set("services", draft.services.filter((_, item) => item !== index))}
                >
                  Remove service
                </Button>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">How to write</h2>
        <Field id="voice" label="Voice" hint="How the business should sound. Short sentences work best.">
          <Textarea
            id="voice"
            rows={3}
            value={draft.voice}
            disabled={readOnly}
            onChange={(event) => set("voice", event.target.value)}
          />
        </Field>
        <Field id="approved" label="Approved claims" hint="One claim per line. These are the only results AI may state.">
          <Textarea
            id="approved"
            rows={3}
            value={draft.approvedClaims}
            disabled={readOnly}
            onChange={(event) => set("approvedClaims", event.target.value)}
          />
        </Field>
        <Field id="banned" label="Claims to avoid" hint="One claim per line.">
          <Textarea
            id="banned"
            rows={3}
            value={draft.bannedClaims}
            disabled={readOnly}
            onChange={(event) => set("bannedClaims", event.target.value)}
          />
        </Field>
        <Field id="competitors" label="Competitors" hint="One name per line. Used for context, not for public comparison.">
          <Textarea
            id="competitors"
            rows={3}
            value={draft.competitors}
            disabled={readOnly}
            onChange={(event) => set("competitors", event.target.value)}
          />
        </Field>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium">Offers and contact</h2>
          {canEdit ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => set("offers", [...draft.offers, { title: "", details: "", validUntil: "" }])}
            >
              Add offer
            </Button>
          ) : null}
        </div>
        {draft.offers.length === 0 ? <p className="text-xs text-muted-foreground">No current offers.</p> : null}
        {draft.offers.map((offer, index) => (
          <div key={index} className="space-y-2 rounded-lg border p-3">
            <Field id={`offer-title-${index}`} label="Offer" error={errors[`offer-${index}`]}>
              <Input
                id={`offer-title-${index}`}
                value={offer.title}
                disabled={readOnly}
                aria-invalid={Boolean(errors[`offer-${index}`])}
                onChange={(event) => {
                  const offers = draft.offers.slice();
                  offers[index] = { ...offer, title: event.target.value };
                  set("offers", offers);
                }}
              />
            </Field>
            <Field id={`offer-details-${index}`} label="Details">
              <Textarea
                id={`offer-details-${index}`}
                rows={2}
                value={offer.details}
                disabled={readOnly}
                onChange={(event) => {
                  const offers = draft.offers.slice();
                  offers[index] = { ...offer, details: event.target.value };
                  set("offers", offers);
                }}
              />
            </Field>
            <Field id={`offer-until-${index}`} label="Valid until" hint="Optional. YYYY-MM-DD. Past offers are left out of AI context.">
              <Input
                id={`offer-until-${index}`}
                value={offer.validUntil}
                disabled={readOnly}
                placeholder="YYYY-MM-DD"
                onChange={(event) => {
                  const offers = draft.offers.slice();
                  offers[index] = { ...offer, validUntil: event.target.value };
                  set("offers", offers);
                }}
              />
            </Field>
            {canEdit ? (
              <Button
                type="button"
                variant="ghost"
                className="min-h-11 text-destructive hover:text-destructive"
                onClick={() => set("offers", draft.offers.filter((_, item) => item !== index))}
              >
                Remove offer
              </Button>
            ) : null}
          </div>
        ))}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="contact-email" label="Public contact email" error={errors.contactEmail}>
            <Input
              id="contact-email"
              type="email"
              value={draft.contactEmail}
              disabled={readOnly}
              aria-invalid={Boolean(errors.contactEmail)}
              aria-describedby={errors.contactEmail ? "contact-email-error" : undefined}
              onChange={(event) => set("contactEmail", event.target.value)}
            />
          </Field>
          <Field id="contact-phone" label="Public contact phone">
            <Input
              id="contact-phone"
              type="tel"
              value={draft.contactPhone}
              disabled={readOnly}
              onChange={(event) => set("contactPhone", event.target.value)}
            />
          </Field>
        </div>
      </section>

      {canEdit ? (
        <Button type="button" className="min-h-11" disabled={save.isPending} onClick={onSave}>
          {save.isPending ? "Saving…" : "Save business profile"}
        </Button>
      ) : null}
    </div>
  );
}
