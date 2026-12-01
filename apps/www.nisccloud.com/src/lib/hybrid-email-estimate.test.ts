import { expect, test } from "bun:test";
import { cheapestMailCover, estimateHybrid, mailBundlesFromCatalogue } from "./hybrid-email-estimate.ts";

const bundles = [
  { name: "Basic", mailboxes: 10, monthlyKes: 320 },
  { name: "Standard", mailboxes: 20, monthlyKes: 500 },
  { name: "Corporate", mailboxes: 100, monthlyKes: 1000 },
];

test("picks the cheapest single-plan cover for the mailboxes needed", () => {
  expect(cheapestMailCover(bundles, 8)).toEqual({ name: "Basic", count: 1, mailboxes: 10, monthlyKes: 320 });
  expect(cheapestMailCover(bundles, 35)).toEqual({ name: "Standard", count: 2, mailboxes: 40, monthlyKes: 1000 });
  expect(cheapestMailCover(bundles, 0)).toBeNull();
});

test("hybrid estimate keeps suite users on the suite and covers the rest with Nisc Mail", () => {
  const e = estimateHybrid({ totalUsers: 50, suiteUsers: 10, suiteUsdPerUser: 6, usdToKes: 130, bundles });
  expect(e.allSuiteKes).toBe(39000);
  expect(e.suiteKes).toBe(7800);
  expect(e.mail?.name).toBe("Standard");
  expect(e.hybridKes).toBe(7800 + 1000);
});

test("suite users never exceed total users", () => {
  const e = estimateHybrid({ totalUsers: 5, suiteUsers: 9, suiteUsdPerUser: 6, usdToKes: 130, bundles });
  expect(e.suiteKes).toBe(e.allSuiteKes);
  expect(e.mail).toBeNull();
});

test("reads mailbox counts from catalogue feature values and skips unpriced plans", () => {
  const data = {
    description: null,
    productFeatures: [
      { key: "storage", label: "SSD storage" },
      { key: "mailboxes", label: "Mail boxes" },
    ],
    plans: [
      { name: "Free", niscPrice: null, billingCycle: "MONTHLY", featureValues: [{ available: true, valueOverride: "1" }, { available: true, valueOverride: "1" }] },
      { name: "Corporate", niscPrice: "12000", billingCycle: "YEARLY", featureValues: [{ available: true, valueOverride: "100 GB" }, { available: true, valueOverride: "100" }] },
    ],
  } as unknown as Parameters<typeof mailBundlesFromCatalogue>[0];
  expect(mailBundlesFromCatalogue(data)).toEqual([{ name: "Corporate", mailboxes: 100, monthlyKes: 1000 }]);
});
