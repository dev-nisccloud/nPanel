import { z } from "zod";
export const SERVICE_ORDER_PUBLIC_FIELD_GROUPS = [
    {
        id: "issuer",
        label: "Nisc Cloud details",
        fields: [
            { key: "yourEmail", label: "Accounts email" },
            { key: "yourName", label: "Registered company" },
            { key: "yourAddress", label: "Address" },
            { key: "yourCity", label: "City" },
            { key: "yourState", label: "State" },
            { key: "yourZip", label: "Zip" },
            { key: "yourCountry", label: "Country" },
            { key: "yourTaxId", label: "KRA PIN" },
            { key: "preparedBy", label: "Prepared by" },
        ],
    },
    {
        id: "client",
        label: "Client and billing",
        fields: [
            { key: "companyName", label: "Registered company" },
            { key: "contactPerson", label: "Authorized contact" },
            { key: "email", label: "Primary email" },
            { key: "billingEmail", label: "Billing email" },
            { key: "phone", label: "Phone" },
            { key: "companyAddress", label: "Address" },
            { key: "companyCity", label: "City" },
            { key: "companyState", label: "State" },
            { key: "companyZip", label: "Zip" },
            { key: "companyCountry", label: "Country" },
            { key: "companyTaxId", label: "KRA PIN" },
        ],
    },
    {
        id: "services",
        label: "Services",
        fields: [
            { key: "currency", label: "Currency" },
            { key: "items", label: "Line items" },
            { key: "note", label: "Note" },
            { key: "discount", label: "Discount" },
            { key: "taxPercentage", label: "VAT %" },
        ],
    },
    {
        id: "terms",
        label: "Terms and signatures",
        fields: [
            { key: "issueDate", label: "Issue date" },
            { key: "validUntil", label: "Valid until" },
            { key: "paymentTerms", label: "Payment terms" },
            { key: "clientSignatoryName", label: "Client signatory name" },
            { key: "clientSignatoryTitle", label: "Client signatory title" },
            { key: "clientSignatoryDate", label: "Client signatory date" },
            { key: "clientSignature", label: "Client signature" },
            { key: "niscSignatoryName", label: "Nisc Cloud signatory name" },
            { key: "niscSignatoryTitle", label: "Nisc Cloud signatory title" },
            { key: "niscSignatoryDate", label: "Nisc Cloud signatory date" },
            { key: "niscSignature", label: "Nisc Cloud signature" },
        ],
    },
];
export const SERVICE_ORDER_PUBLIC_FIELD_KEYS = [
    "yourEmail",
    "yourName",
    "yourAddress",
    "yourCity",
    "yourState",
    "yourZip",
    "yourCountry",
    "yourTaxId",
    "preparedBy",
    "companyName",
    "contactPerson",
    "email",
    "billingEmail",
    "phone",
    "companyAddress",
    "companyCity",
    "companyState",
    "companyZip",
    "companyCountry",
    "companyTaxId",
    "currency",
    "items",
    "note",
    "discount",
    "taxPercentage",
    "issueDate",
    "validUntil",
    "paymentTerms",
    "clientSignatoryName",
    "clientSignatoryTitle",
    "clientSignatoryDate",
    "clientSignature",
    "niscSignatoryName",
    "niscSignatoryTitle",
    "niscSignatoryDate",
    "niscSignature",
];
export const serviceOrderPublicFieldKeySchema = z.enum(SERVICE_ORDER_PUBLIC_FIELD_KEYS);
export const serviceOrderPublicShareSchema = z.object({
    enabled: z.boolean(),
    fields: z.array(serviceOrderPublicFieldKeySchema),
});
export const CLOSED_PUBLIC_SHARE = { enabled: false, fields: [] };
export function parsePublicShare(value) {
    const parsed = serviceOrderPublicShareSchema.safeParse(value);
    if (!parsed.success)
        return CLOSED_PUBLIC_SHARE;
    return {
        enabled: parsed.data.enabled,
        fields: [...new Set(parsed.data.fields)],
    };
}
