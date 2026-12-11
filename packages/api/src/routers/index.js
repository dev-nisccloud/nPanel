import { router } from "../trpc";
import { agencyDashboardRouter } from "./agency-dashboard";
import { agencyRbacRouter } from "./agency-rbac";
import { aiRouter } from "./ai";
import { aiActionsRouter } from "./ai-actions";
import { aiDomainSearchRouter } from "./ai-domain-search";
import { apiKeysRouter } from "./api-keys";
import { backgroundRemoverRouter } from "./background-remover";
import { biotimeRouter } from "./biotime";
import { businessProfileRouter } from "./business-profile";
import { careersRouter } from "./careers";
import { clientSubscriptionsRouter } from "./client-subscriptions";
import { clientsRouter } from "./clients";
import { creativeAssetsRouter } from "./creative-assets";
import { creativeBriefsRouter } from "./creative-briefs";
import { crmRouter } from "./crm";
import { cronWorkflowRunRouter } from "./cron-workflow-run";
import { currencyConversionRouter } from "./currency-conversion";
import { customerOAuthRouter } from "./customer-oauth";
import { digitaxRouter } from "./digitax";
import { domainTransferRouter } from "./domain-transfer";
import { domainsRouter as niscDomainsRouter } from "./domains";
import { emailBuilderRouter } from "./email-builder";
import { emailBuilderLibraryRouter } from "./email-builder-library";
import { emailMarketingRouter } from "./email-marketing";
import { etimsRouter } from "./etims";
import { etimsCertRouter } from "./etims-cert";
import { niscBackupRouter } from "./groups/nisc-backup";
import { pleskRouter } from "./groups/plesk";
import { healthCheck, privateData } from "./groups/session";
import { socialMediaMarketingRouter } from "./groups/social-media-marketing";
import { supportRouter } from "./groups/support";
import { hivelocityRouter } from "./hivelocity";
import { hivelocityPricingSettingsRouter } from "./hivelocity-pricing-settings";
import { hostingRouter } from "./hosting";
import { hostingPlansRouter } from "./hosting-plans";
import { imageGeneratorRouter } from "./image-generator";
import { imageGenStudioRouter } from "./imagegen-studio";
import { invoicingRouter } from "./invoicing";
import { ipRecordsRouter } from "./ip-records";
import { kenicRouter } from "./kenic";
import { mailMcpRouter } from "./mail-mcp";
import { mailboxAssignmentRouter } from "./mailbox-assignment";
import { assignedMailboxRouter } from "./assigned-mailbox";
import { manageUsersRouter } from "./manage-users";
import { nameserverGroupsRouter } from "./nameserver-groups";
import { niscEmailBuilderRouter } from "./nisc-email-builder";
import { niscEmailMarketingRouter } from "./nisc-email-marketing";
import { niscPaymentGatewayRouter } from "./nisc-payment-gateway";
import { niscReportsRouter } from "./nisc-reports";
import { niscServiceOrdersRouter } from "./nisc-service-orders";
import { niscStorageRouter } from "./nisc-storage";
import { notificationsRouter } from "./notifications";
import { objectStorageRouter } from "./object-storage";
import { openProviderRouter } from "./openprovider";
import { ordersRouter } from "./orders";
import { pagespeedInsightsRouter } from "./pagespeed-insights";
import { paymentGatewayRouter } from "./payment-gateway";
import { paymentTransactionsRouter } from "./payment-transactions";
import { productsRouter } from "./products";
import { publicPricingRouter } from "./public-pricing";
import { quotationsRouter } from "./quotations";
import { reportsRouter } from "./reports";
import { salesServiceOrdersRouter } from "./sales-service-orders";
import { seoReportsRouter } from "./seo-reports";
import { seoSuiteRouter } from "./seo-suite";
import { serviceSubscriptionsRouter } from "./service-subscriptions";
import { stabilityAiRouter } from "./stability-ai";
import { storefrontRouter } from "./storefront";
import { subscriptionUsageRouter } from "./subscription-usage";
import { teamBillingRouter } from "./team-billing";
import { teamsRouter } from "./teams";
import { ticketsRouter } from "./tickets";
import { tldSettingsRouter } from "./tld-settings";
import { userRouter } from "./user";
import { userPresenceRouter } from "./user-presence";
import { userProfileRouter } from "./user-profile";
import { webDesignQuotesRouter } from "./web-design-quotes";
import { whoisRouter } from "./whois";
import { wordpressSubscriptionsRouter } from "./wordpress-subscriptions";
import { zeepoAgentRouter } from "./zeepo-agent";
import { zeepoAiRouter } from "./zeepo-ai";
import { zeepoAiSupportRouter } from "./zeepo-ai-support";
import { zeepoCanvasRouter } from "./zeepo-canvas";
export const appRouter = router({
    healthCheck,
    privateData,
    plesk: pleskRouter,
    registrar: openProviderRouter,
    kenic: kenicRouter,
    domainTransfer: domainTransferRouter,
    nameserverGroups: nameserverGroupsRouter,
    tldSettings: tldSettingsRouter,
    aiDomainSearch: aiDomainSearchRouter,
    domains: niscDomainsRouter,
    currency: currencyConversionRouter,
    teams: teamsRouter,
    userProfile: userProfileRouter,
    creativeAssets: creativeAssetsRouter,
    creativeBriefs: creativeBriefsRouter,
    notifications: notificationsRouter,
    tickets: ticketsRouter,
    support: supportRouter,
    hosting: hostingRouter,
    hostingPlans: hostingPlansRouter,
    wordpressSubscriptions: wordpressSubscriptionsRouter,
    clients: clientsRouter,
    manageUsers: manageUsersRouter,
    orders: ordersRouter,
    invoicing: invoicingRouter,
    quotations: quotationsRouter,
    salesServiceOrders: salesServiceOrdersRouter,
    teamBilling: teamBillingRouter,
    serviceSubscriptions: serviceSubscriptionsRouter,
    socialMediaMarketing: socialMediaMarketingRouter,
    imageGenStudio: imageGenStudioRouter,
    stabilityAi: stabilityAiRouter,
    imageGenerator: imageGeneratorRouter,
    backgroundRemover: backgroundRemoverRouter,
    paymentGateway: paymentGatewayRouter,
    paymentTransactions: paymentTransactionsRouter,
    pagespeedInsights: pagespeedInsightsRouter,
    seoReports: seoReportsRouter,
    seoSuite: seoSuiteRouter,
    aiActions: aiActionsRouter,
    businessProfile: businessProfileRouter,
    emailMarketing: emailMarketingRouter,
    niscEmailMarketing: niscEmailMarketingRouter,
    niscEmailBuilder: niscEmailBuilderRouter,
    webDesignQuotes: webDesignQuotesRouter,
    user: userRouter,
    mailboxAssignment: mailboxAssignmentRouter,
    assignedMailbox: assignedMailboxRouter,
    emailBuilder: emailBuilderRouter,
    emailBuilderLibrary: emailBuilderLibraryRouter,
    ai: aiRouter,
    etims: etimsRouter,
    etimsCert: etimsCertRouter,
    reports: reportsRouter,
    niscReports: niscReportsRouter,
    products: productsRouter,
    clientSubscriptions: clientSubscriptionsRouter,
    subscriptionUsage: subscriptionUsageRouter,
    niscServiceOrders: niscServiceOrdersRouter,
    publicPricing: publicPricingRouter,
    agencyRbac: agencyRbacRouter,
    agencyDashboard: agencyDashboardRouter,
    vps: hivelocityRouter,
    vpsPricing: hivelocityPricingSettingsRouter,
    cronWorkflowRun: cronWorkflowRunRouter,
    apiKeys: apiKeysRouter,
    mailMcp: mailMcpRouter,
    userPresence: userPresenceRouter,
    digitax: digitaxRouter,
    ipRecords: ipRecordsRouter,
    zeepoCanvas: zeepoCanvasRouter,
    zeepoAgent: zeepoAgentRouter,
    zeepoAi: zeepoAiRouter,
    zeepoAiSupport: zeepoAiSupportRouter,
    storefront: storefrontRouter,
    careers: careersRouter,
    biotime: biotimeRouter,
    objectStorage: objectStorageRouter,
    niscStorage: niscStorageRouter,
    whois: whoisRouter,
    niscBackup: niscBackupRouter,
    customerOAuth: customerOAuthRouter,
    niscPaymentGateway: niscPaymentGatewayRouter,
    crm: crmRouter,
});
