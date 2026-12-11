import { NavLink } from "react-router";

import { Badge } from "@/components/ui/badge";
import { useAgencyPermissions } from "@/contexts/agency-permissions-context";
import { trpc } from "@/utils/trpc";
import { cn } from "@/lib/utils";

// Same pages and permissions as the CRM group in the sidebar, in the same order.
const TABS = [
  { label: "Lead inbox", to: "/hq/crm/inbox", permission: "crm.deals" },
  { label: "Contacts", to: "/hq/crm/contacts", permission: "crm.contacts" },
  { label: "Lead review", to: "/hq/crm/lead-review", permission: "crm.contacts" },
  { label: "Deals", to: "/hq/crm/deals", permission: "crm.deals" },
  { label: "CRM settings", to: "/hq/crm/settings", permission: "crm.deals" },
] as const;

export function CrmTabs() {
  const { can, isLoading } = useAgencyPermissions();
  const heldCounts = trpc.crm.leadReview.counts.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const held = heldCounts.data?.review ?? 0;

  if (isLoading) return null;
  const visible = TABS.filter((tab) => can(tab.permission));

  return (
    <nav aria-label="CRM sections" className="-mx-1 mb-6 shrink-0 overflow-x-auto">
      <ul className="flex min-w-max gap-1 border-b">
        {visible.map((tab) => (
          <li key={tab.to}>
            <NavLink
              to={tab.to}
              className={({ isActive }) =>
                cn(
                  "-mb-px flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-t-md",
                  isActive
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )
              }
            >
              {tab.label}
              {tab.to === "/hq/crm/lead-review" && held > 0 ? (
                <Badge className="border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
                  {held}
                </Badge>
              ) : null}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
