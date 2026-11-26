# Scraping, reverse engineering and cloning: proposed wording (draft for owner and legal review)

Status: **draft, not published.** Nothing below is in the live Terms, the Acceptable Use Policy or the website. It is written for your lawyer to check, correct and adapt to Kenyan law. I am not a lawyer, so statute names are pointers for the lawyer to confirm and none of this is legal advice.

Adding any of this is a material change to the Terms: it needs lawyer sign-off, a new "Last updated" date and the 30-day email notice under §24, the same as the other drafts in this folder. The one-line notes are for review only and must not be added to the published pages (owner decision, 13 November 2026).

## What this can and cannot do

Wording does not stop anyone copying what a browser receives; the technical protections do that work (server-side pricing, rate limits, no source maps). What wording does is give Nisc Cloud a clear legal basis to act: block and suspend, send takedown notices to hosts, and, if it ever matters, bring a claim. It also removes the "I did not know" excuse.

## What we already say

| Where | Current wording | Gap |
| --- | --- | --- |
| Terms §13.3 | No decompiling, disassembling or reverse engineering "any software forming part of the Platform". | Covers software only. Does not cover the website's design, copy, structure or pricing, and does not mention automated extraction or AI tools. |
| Acceptable Use, "Reverse engineer, decompile, or disassemble any part of the Platform" | As quoted. | Same gap. |
| Acceptable Use, "Scrape or systematically extract data from the Platform without our prior written consent" | As quoted. | Applies to the Platform. A public visitor who never created an account has not agreed to it. Does not name copying the site or using AI tools to rebuild it. |
| Acceptable Use, "Use automated tools (bots, crawlers, scrapers)... that exceeds normal human interaction rates" | As quoted. | The "rate" test is vague, and a slow scraper stays under it. |
| Acceptable Use, "Impersonate a genuine business, brand... including look-alike websites" | Covers look-alike sites used to deceive. | Does not cover an honest-looking competitor copy of our design and flows. |
| Terms §13.1 | Platform, nPanel, trademarks, logos, design elements, algorithms and content belong to Nisc Cloud. | Good base. Does not say the public website is covered too. |

## 1. Terms §13.3: widen "No Reverse Engineering"

**Where:** replaces the current §13.3.

**Proposed text**

> **13.3 No Reverse Engineering, Copying or Extraction**
> You must not, and must not allow anyone else to: (a) decompile, disassemble, reverse engineer, or otherwise attempt to derive the source code, underlying ideas, algorithms, structure, or organisation of any software forming part of the Platform; (b) analyse, record or capture the Platform's or our websites' interfaces, network requests, data formats, application programming interfaces, page structure, layouts, styles, workflows or pricing logic in order to build, train or improve a product or service that competes with ours or imitates ours; or (c) use any automated tool, script, browser extension, website-analysis or cloning tool, or artificial-intelligence tool to do any of the things in (a) or (b), or to copy, reproduce or recreate any part of the Platform or our websites. This clause does not limit any right you have by law that cannot be excluded by agreement.

**In short:** You may not take our software or website apart, or use tools or AI to copy how it looks, works or is priced, in order to build something that copies or competes with it.

**Why:** Today's tools can read a site's styles, layout and network calls in minutes and feed them to an AI that writes a lookalike. Part (c) names that, so the lawyer does not have to stretch "reverse engineer".

**For the lawyer:** the closing sentence is there because some jurisdictions allow limited reverse engineering for interoperability; confirm whether Kenyan law has a similar rule and how it should be worded.

## 2. Terms §13: new §13.6 for our websites and public content

**Where:** new §13.6, after §13.5.

**Proposed text**

> **13.6 Our Websites and Public Content**
> The content of our websites and public pages (including text, graphics, illustrations, page designs, layouts, code, price lists, plan structures and comparison tables) is Nisc Cloud IP, whether or not you have an Account. You may view it and share links to it. You must not copy, scrape, mirror, republish, or build a product or website that reproduces a substantial part of it, without our prior written consent. Price information is shown to help you decide whether to buy from us; you must not collect it in bulk for resale, comparison or competing use.

**In short:** Our public website is ours too. You can read it and link to it, but you cannot copy it or harvest our prices in bulk.

**Why:** Parts of the Terms bind only people with accounts. Clause 13.6 applies the rule to the public site, and section 5 below gives visitors notice of it.

**For the lawyer:** does a published price list count as protected content, or only the selection and presentation of it? Adjust the last sentence to what is enforceable. We do not want to stop genuine comparison sites or journalists who quote a price with a link; consider an exception for fair quotation.

## 3. Acceptable Use: replace the "Scrape" and "Use automated tools" lines

**Where:** `PROHIBITED_CONDUCT` in `acceptable-use-rules.ts` (feeds both Terms §12 and the Acceptable Use page). Replaces the two current lines.

**Proposed text**

> **Scrape or extract** data, content, designs or prices from the Platform or our websites, by any means, other than through an interface we have made available for that purpose or with our prior written consent;
> **Use automated tools** (bots, crawlers, scrapers, headless browsers, website-cloning or analysis tools, or AI tools) to access the Platform or our websites at a rate or in a pattern a person using a browser would not, to evade our rate limits or access controls, or to copy or recreate any part of the Platform or our websites;
> **Copy our service:** build or operate a website, application or service that copies the look, structure, content, workflows or pricing presentation of the Platform or our websites so closely that it is likely to confuse people about who provides it, or that is made from material extracted in breach of this policy;

**In short:** No scraping, no tools that dodge our limits, and no copycat site.

**For the lawyer:** the third line overlaps with the existing look-alike line under the main rules. Decide whether to keep both or fold them together. "So closely that it is likely to confuse" is deliberately about passing off, so it does not forbid a competitor from having a similar kind of site.

## 4. Enforcement: add to the actions we may take

**Where:** `ENFORCEMENT_ACTIONS`, new bullet at the end.

**Proposed text**

> Block or throttle access from the addresses, devices or accounts involved, and send notices to hosting providers, domain registrars, search engines, app stores and payment providers asking them to remove or suspend material or services that copy our content in breach of this policy.

**Why:** The most effective step against a clone is usually a takedown to its host or registrar. This gives written basis for it.

## 5. A short notice for the public website

**Where:** footer link "Website terms" to a short page, or a line on the existing Terms page; plus a one-line notice under the footer copyright.

**Proposed text for the page**

> **Website use**
> These rules apply to everyone who visits our websites, whether or not you have an Account. You may browse, and link to our pages. You must not copy or scrape our content, designs or prices, collect them in bulk, use tools or AI to recreate our website or the Platform, or try to get around our security or rate limits. If you want to use our content (for example for a review or comparison), email legal@nisccloud.com first. If you are a customer, our Terms of Service and Acceptable Use Policy also apply to you.

**Footer line**

> © Nisc Cloud Limited. All rights reserved. Copying or scraping this website without permission is not allowed.

**Why:** A rule in a document nobody has opened is weak against a visitor. A notice linked from every page, with the rule in plain words, is stronger evidence they were told.

**For the lawyer:** confirm that `legal@nisccloud.com` is the right address, and whether a browse-only notice is enough or whether you want a click-through for anything.

## 6. Questions for the lawyer (not drafting, but they decide how useful the above is)

1. **Trademarks.** Are "Nisc Cloud", "nPanel", "Zepo" and the logos registered with KIPI (Kenya Industrial Property Institute), and in which classes? Registered marks make takedowns much faster. If not, which should be filed first?
2. **Copyright notice and ownership.** The notice says Nisc Cloud Limited. Confirm that the illustrations, copy and code were all created by staff or contractors who assigned their rights to the company, since a claim needs to show Nisc Cloud owns them.
3. **Computer Misuse and Cybercrimes Act, 2018.** Does bulk scraping of a public site, or sending requests built to evade rate limits, fall within unauthorised access? Which wording makes a refusal of access clear?
4. **Takedown route.** For a host or registrar in another country, what notice format works best (for example a copyright notice under the host's own policy), and who signs it?
5. **Evidence.** What should we keep (access logs with dates, a screenshot, a copy of the clone) so we can act quickly? Our logs already hold request times, addresses and paths.
6. **Customers who build for others.** Agencies and developers use our tools for client work. Check that clauses 1 and 3 do not forbid ordinary use, such as an agency building a client site on our hosting.
7. **Governing law and forum.** A claim against someone abroad: does the existing governing-law clause help or do we need something else?
