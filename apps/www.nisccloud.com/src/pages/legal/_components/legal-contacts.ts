import { LifeBuoy, Scale, ShieldAlert, ShieldCheck, type LucideIcon } from "lucide-react";
import { LEGAL_ENTITY } from "@/lib/brand.ts";

export interface LegalContact {
  email: string;
  label: string;
  use: string;
  icon: LucideIcon;
}

export const LEGAL_CONTACTS: LegalContact[] = [
  {
    email: "support@nisccloud.com",
    label: "Technical support",
    use: "Help with your hosting, email, servers, domains or nPanel.",
    icon: LifeBuoy,
  },
  {
    email: "compliance@nisccloud.com",
    label: "Complaints and legal",
    use: "Billing disputes, refunds, credit claims, formal notices and complaints.",
    icon: Scale,
  },
  {
    email: "abuse@nisccloud.com",
    label: "Security and abuse",
    use: "Spam, phishing, malware, scams or unauthorised access to an account.",
    icon: ShieldAlert,
  },
  {
    email: "privacy@nisccloud.com",
    label: "Privacy and data",
    use: "Data protection questions and requests to access or delete your data.",
    icon: ShieldCheck,
  },
];

export const COMPANY_ADDRESS = LEGAL_ENTITY.address.display;
export const COMPANY_REGISTRATION = LEGAL_ENTITY.registration;
export const ODPC_REGISTRATION = LEGAL_ENTITY.odpcRegistration;
