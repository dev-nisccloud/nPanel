import { router } from "../../trpc";
import { customersRouter } from "../plesk/customers";
import { customersCreateRouter } from "../plesk/customers-create";
import { databasesRouter } from "../plesk/databases";
import { databasesAssignRouter } from "../plesk/databases-assign";
import { databasesCreateRouter } from "../plesk/databases-create";
import { databasesCreateUserRouter } from "../plesk/databases-create-user";
import { databasesDeleteRouter } from "../plesk/databases-delete";
import { databasesSetUserRouter } from "../plesk/databases-set-user";
import { dnsCreateRouter } from "../plesk/dns-create";
import { dnsDeleteRouter } from "../plesk/dns-delete";
import { dnsUpdateRouter } from "../plesk/dns-update";
import { domainDnsRouter } from "../plesk/domain-dns";
import { domainsRouter } from "../plesk/domains";
import { emailsRouter } from "../plesk/emails";
import { emailsCreateRouter } from "../plesk/emails-create";
import { emailsDeleteRouter } from "../plesk/emails-delete";
import { emailsUpdateRouter } from "../plesk/emails-update";
import { ftpRouter } from "../plesk/ftp";
import { pleskHealthCheckRouter } from "../plesk/health-check";
import { servicePlansRouter } from "../plesk/service-plans";
import { subdomainsRouter } from "../plesk/subdomains";
import { subdomainsCreateRouter } from "../plesk/subdomains-create";
import { subdomainsDeleteRouter } from "../plesk/subdomains-delete";
import { subscriptionsRouter } from "../plesk/subscriptions";
import { subscriptionsCreateRouter } from "../plesk/subscriptions-create";
import { subscriptionsDeleteRouter } from "../plesk/subscriptions-delete";
import { subscriptionsSuspendRouter } from "../plesk/subscriptions-suspend";
import { subscriptionsUpdateRouter } from "../plesk/subscriptions-update";
import { wordpressRouter } from "../plesk/wordpress";
import { wpBackgroundTasksRouter } from "../plesk/wp-background-tasks";
import { wpCredentialsRouter } from "../plesk/wp-credentials";
import { wpFeaturesRouter } from "../plesk/wp-features";
import { wpInstallRouter } from "../plesk/wp-install";
import { wpPluginsAutoupdateRouter } from "../plesk/wp-plugins-autoupdate";
import { wpPluginsDeleteRouter } from "../plesk/wp-plugins-delete";
import { wpPluginsInstallRouter } from "../plesk/wp-plugins-install";
import { wpPluginsListRouter } from "../plesk/wp-plugins-list";
import { wpPluginsStatusRouter } from "../plesk/wp-plugins-status";
import { wpThemesAutoupdateRouter } from "../plesk/wp-themes-autoupdate";
import { wpThemesDeleteRouter } from "../plesk/wp-themes-delete";
import { wpThemesInstallRouter } from "../plesk/wp-themes-install";
import { wpThemesListRouter } from "../plesk/wp-themes-list";
import { wpThemesStatusRouter } from "../plesk/wp-themes-status";
import { wpUpdatesInfoRouter } from "../plesk/wp-updates-info";
import { wpUpdatesSettingsRouter } from "../plesk/wp-updates-settings";

type PleskProcedures = {
	healthCheck: typeof pleskHealthCheckRouter;
	customers: typeof customersRouter;
	domains: typeof domainsRouter;
	wordpress: typeof wordpressRouter;
	domainDns: typeof domainDnsRouter;
	wpPlugins: typeof wpPluginsListRouter;
	databases: typeof databasesRouter;
	databasesCreate: typeof databasesCreateRouter;
	databasesDelete: typeof databasesDeleteRouter;
	databasesSetUser: typeof databasesSetUserRouter;
	databasesAssign: typeof databasesAssignRouter;
	databasesCreateUser: typeof databasesCreateUserRouter;
	emails: typeof emailsRouter;
	subdomains: typeof subdomainsRouter;
	subscriptions: typeof subscriptionsRouter;
	servicePlans: typeof servicePlansRouter;
	customersCreate: typeof customersCreateRouter;
	dnsCreate: typeof dnsCreateRouter;
	dnsDelete: typeof dnsDeleteRouter;
	dnsUpdate: typeof dnsUpdateRouter;
	emailsCreate: typeof emailsCreateRouter;
	emailsDelete: typeof emailsDeleteRouter;
	emailsUpdate: typeof emailsUpdateRouter;
	subdomainsCreate: typeof subdomainsCreateRouter;
	subdomainsDelete: typeof subdomainsDeleteRouter;
	subscriptionsCreate: typeof subscriptionsCreateRouter;
	subscriptionsDelete: typeof subscriptionsDeleteRouter;
	subscriptionsUpdate: typeof subscriptionsUpdateRouter;
	subscriptionsSuspend: typeof subscriptionsSuspendRouter;
	wpCredentials: typeof wpCredentialsRouter;
	wpPluginsInstall: typeof wpPluginsInstallRouter;
	wpPluginsDelete: typeof wpPluginsDeleteRouter;
	wpPluginsStatus: typeof wpPluginsStatusRouter;
	wpPluginsAutoupdate: typeof wpPluginsAutoupdateRouter;
	wpThemesAutoupdate: typeof wpThemesAutoupdateRouter;
	wpThemesDelete: typeof wpThemesDeleteRouter;
	wpThemesInstall: typeof wpThemesInstallRouter;
	wpThemesList: typeof wpThemesListRouter;
	wpThemesStatus: typeof wpThemesStatusRouter;
	wpUpdatesInfo: typeof wpUpdatesInfoRouter;
	wpUpdatesSettings: typeof wpUpdatesSettingsRouter;
	wpInstall: typeof wpInstallRouter;
	wpFeatures: typeof wpFeaturesRouter;
	wpBackgroundTasks: typeof wpBackgroundTasksRouter;
	ftp: typeof ftpRouter;
};

/**
 * The hosting router is a list of already-built routers.
 * The declaration names those routers instead of pasting every procedure into one type.
 */
export type PleskRouter = ReturnType<typeof router<PleskProcedures>>;

export const pleskRouter: PleskRouter = router({
	healthCheck: pleskHealthCheckRouter,
	customers: customersRouter,
	domains: domainsRouter,
	wordpress: wordpressRouter,
	domainDns: domainDnsRouter,
	wpPlugins: wpPluginsListRouter,
	databases: databasesRouter,
	databasesCreate: databasesCreateRouter,
	databasesDelete: databasesDeleteRouter,
	databasesSetUser: databasesSetUserRouter,
	databasesAssign: databasesAssignRouter,
	databasesCreateUser: databasesCreateUserRouter,
	emails: emailsRouter,
	subdomains: subdomainsRouter,
	subscriptions: subscriptionsRouter,
	servicePlans: servicePlansRouter,
	customersCreate: customersCreateRouter,
	dnsCreate: dnsCreateRouter,
	dnsDelete: dnsDeleteRouter,
	dnsUpdate: dnsUpdateRouter,
	emailsCreate: emailsCreateRouter,
	emailsDelete: emailsDeleteRouter,
	emailsUpdate: emailsUpdateRouter,
	subdomainsCreate: subdomainsCreateRouter,
	subdomainsDelete: subdomainsDeleteRouter,
	subscriptionsCreate: subscriptionsCreateRouter,
	subscriptionsDelete: subscriptionsDeleteRouter,
	subscriptionsUpdate: subscriptionsUpdateRouter,
	subscriptionsSuspend: subscriptionsSuspendRouter,
	wpCredentials: wpCredentialsRouter,
	wpPluginsInstall: wpPluginsInstallRouter,
	wpPluginsDelete: wpPluginsDeleteRouter,
	wpPluginsStatus: wpPluginsStatusRouter,
	wpPluginsAutoupdate: wpPluginsAutoupdateRouter,
	wpThemesAutoupdate: wpThemesAutoupdateRouter,
	wpThemesDelete: wpThemesDeleteRouter,
	wpThemesInstall: wpThemesInstallRouter,
	wpThemesList: wpThemesListRouter,
	wpThemesStatus: wpThemesStatusRouter,
	wpUpdatesInfo: wpUpdatesInfoRouter,
	wpUpdatesSettings: wpUpdatesSettingsRouter,
	wpInstall: wpInstallRouter,
	wpFeatures: wpFeaturesRouter,
	wpBackgroundTasks: wpBackgroundTasksRouter,
	ftp: ftpRouter,
});
