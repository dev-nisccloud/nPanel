/**
 * Zeepo AI Agent - internal tool registry.
 *
 * This module is the single place to register all Nisc Cloud internal API
 * wrappers that the agent can call. Adding a new internal tool:
 *   1. Create a new file in this directory with the implementation.
 *   2. Export it from here.
 *   3. Add its Anthropic schema + execute branch in `zeepo-ai/ops-tools.ts`.
 *   4. Document when to call it in `zeepo-ai/prompts.ts`.
 */
export { agentCheckDomainAvailability, DEFAULT_DOMAIN_EXTENSIONS, } from "./domains";
export { DEFAULT_DISPLAY_CURRENCY } from "./pricing";
export { agentGetWebHostingPlans, agentGetEmailHostingPlans, agentGetWordPressHostingPlans, } from "./hosting-plans";
export { agentGetVpsPlans, agentGetVdsPlans, agentGetDedicatedServerPlans, agentGetCloudPlans, } from "./cloud-plans";
export { agentGetCloudServers, } from "./cloud-servers";
export { agentGetDomainsPortfolio, } from "./domains-portfolio";
export { agentGetDomainDetail, } from "./domain-detail";
export { agentGetHostingResources, agentGetHostingDetail, } from "./hosting-resources";
export { agentGetWordPressSites, } from "./wordpress-sites";
export { agentMarketingEmail } from "./marketing-email";
export { agentMarketingSeo } from "./marketing-seo";
export { agentSubmitCreativeBrief } from "./marketing-creative-briefs";
