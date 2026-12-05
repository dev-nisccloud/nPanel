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
import { customerBackupsRouter } from "./customer-backups";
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

/**
 * Each property points at a router that already has its own type.
 * Writing the root as one inferred type is too large for a declaration file (TS7056).
 */
type AppProcedures = {
	healthCheck: typeof healthCheck;
	privateData: typeof privateData;
	plesk: typeof pleskRouter;
	registrar: typeof openProviderRouter;
	kenic: typeof kenicRouter;
	domainTransfer: typeof domainTransferRouter;
	nameserverGroups: typeof nameserverGroupsRouter;
	tldSettings: typeof tldSettingsRouter;
	aiDomainSearch: typeof aiDomainSearchRouter;
	domains: typeof niscDomainsRouter;
	currency: typeof currencyConversionRouter;
	teams: typeof teamsRouter;
	userProfile: typeof userProfileRouter;
	creativeAssets: typeof creativeAssetsRouter;
	creativeBriefs: typeof creativeBriefsRouter;
	notifications: typeof notificationsRouter;
	tickets: typeof ticketsRouter;
	support: typeof supportRouter;
	hosting: typeof hostingRouter;
	hostingPlans: typeof hostingPlansRouter;
	wordpressSubscriptions: typeof wordpressSubscriptionsRouter;
	clients: typeof clientsRouter;
	manageUsers: typeof manageUsersRouter;
	orders: typeof ordersRouter;
	invoicing: typeof invoicingRouter;
	quotations: typeof quotationsRouter;
	salesServiceOrders: typeof salesServiceOrdersRouter;
	teamBilling: typeof teamBillingRouter;
	serviceSubscriptions: typeof serviceSubscriptionsRouter;
	socialMediaMarketing: typeof socialMediaMarketingRouter;
	imageGenStudio: typeof imageGenStudioRouter;
	stabilityAi: typeof stabilityAiRouter;
	imageGenerator: typeof imageGeneratorRouter;
	backgroundRemover: typeof backgroundRemoverRouter;
	paymentGateway: typeof paymentGatewayRouter;
	paymentTransactions: typeof paymentTransactionsRouter;
	pagespeedInsights: typeof pagespeedInsightsRouter;
	seoReports: typeof seoReportsRouter;
	seoSuite: typeof seoSuiteRouter;
	aiActions: typeof aiActionsRouter;
	businessProfile: typeof businessProfileRouter;
	emailMarketing: typeof emailMarketingRouter;
	niscEmailMarketing: typeof niscEmailMarketingRouter;
	niscEmailBuilder: typeof niscEmailBuilderRouter;
	webDesignQuotes: typeof webDesignQuotesRouter;
	user: typeof userRouter;
	mailboxAssignment: typeof mailboxAssignmentRouter;
	assignedMailbox: typeof assignedMailboxRouter;
	emailBuilder: typeof emailBuilderRouter;
	emailBuilderLibrary: typeof emailBuilderLibraryRouter;
	ai: typeof aiRouter;
	etims: typeof etimsRouter;
	etimsCert: typeof etimsCertRouter;
	reports: typeof reportsRouter;
	niscReports: typeof niscReportsRouter;
	products: typeof productsRouter;
	clientSubscriptions: typeof clientSubscriptionsRouter;
	subscriptionUsage: typeof subscriptionUsageRouter;
	niscServiceOrders: typeof niscServiceOrdersRouter;
	publicPricing: typeof publicPricingRouter;
	agencyRbac: typeof agencyRbacRouter;
	agencyDashboard: typeof agencyDashboardRouter;
	vps: typeof hivelocityRouter;
	vpsPricing: typeof hivelocityPricingSettingsRouter;
	cronWorkflowRun: typeof cronWorkflowRunRouter;
	apiKeys: typeof apiKeysRouter;
	mailMcp: typeof mailMcpRouter;
	userPresence: typeof userPresenceRouter;
	digitax: typeof digitaxRouter;
	ipRecords: typeof ipRecordsRouter;
	zeepoCanvas: typeof zeepoCanvasRouter;
	zeepoAgent: typeof zeepoAgentRouter;
	zeepoAi: typeof zeepoAiRouter;
	zeepoAiSupport: typeof zeepoAiSupportRouter;
	storefront: typeof storefrontRouter;
	careers: typeof careersRouter;
	biotime: typeof biotimeRouter;
	objectStorage: typeof objectStorageRouter;
	niscStorage: typeof niscStorageRouter;
	whois: typeof whoisRouter;
	niscBackup: typeof niscBackupRouter;
	customerBackups: typeof customerBackupsRouter;
	customerOAuth: typeof customerOAuthRouter;
	niscPaymentGateway: typeof niscPaymentGatewayRouter;
	crm: typeof crmRouter;
};

export type AppRouter = ReturnType<typeof router<AppProcedures>>;

export const appRouter: AppRouter = router({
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
	customerBackups: customerBackupsRouter,
	customerOAuth: customerOAuthRouter,
	niscPaymentGateway: niscPaymentGatewayRouter,
	crm: crmRouter,
});
