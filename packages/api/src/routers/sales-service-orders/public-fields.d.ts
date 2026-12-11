import { z } from "zod";
export declare const SERVICE_ORDER_PUBLIC_FIELD_GROUPS: readonly [{
    readonly id: "issuer";
    readonly label: "Nisc Cloud details";
    readonly fields: readonly [{
        readonly key: "yourEmail";
        readonly label: "Accounts email";
    }, {
        readonly key: "yourName";
        readonly label: "Registered company";
    }, {
        readonly key: "yourAddress";
        readonly label: "Address";
    }, {
        readonly key: "yourCity";
        readonly label: "City";
    }, {
        readonly key: "yourState";
        readonly label: "State";
    }, {
        readonly key: "yourZip";
        readonly label: "Zip";
    }, {
        readonly key: "yourCountry";
        readonly label: "Country";
    }, {
        readonly key: "yourTaxId";
        readonly label: "KRA PIN";
    }, {
        readonly key: "preparedBy";
        readonly label: "Prepared by";
    }];
}, {
    readonly id: "client";
    readonly label: "Client and billing";
    readonly fields: readonly [{
        readonly key: "companyName";
        readonly label: "Registered company";
    }, {
        readonly key: "contactPerson";
        readonly label: "Authorized contact";
    }, {
        readonly key: "email";
        readonly label: "Primary email";
    }, {
        readonly key: "billingEmail";
        readonly label: "Billing email";
    }, {
        readonly key: "phone";
        readonly label: "Phone";
    }, {
        readonly key: "companyAddress";
        readonly label: "Address";
    }, {
        readonly key: "companyCity";
        readonly label: "City";
    }, {
        readonly key: "companyState";
        readonly label: "State";
    }, {
        readonly key: "companyZip";
        readonly label: "Zip";
    }, {
        readonly key: "companyCountry";
        readonly label: "Country";
    }, {
        readonly key: "companyTaxId";
        readonly label: "KRA PIN";
    }];
}, {
    readonly id: "services";
    readonly label: "Services";
    readonly fields: readonly [{
        readonly key: "currency";
        readonly label: "Currency";
    }, {
        readonly key: "items";
        readonly label: "Line items";
    }, {
        readonly key: "note";
        readonly label: "Note";
    }, {
        readonly key: "discount";
        readonly label: "Discount";
    }, {
        readonly key: "taxPercentage";
        readonly label: "VAT %";
    }];
}, {
    readonly id: "terms";
    readonly label: "Terms and signatures";
    readonly fields: readonly [{
        readonly key: "issueDate";
        readonly label: "Issue date";
    }, {
        readonly key: "validUntil";
        readonly label: "Valid until";
    }, {
        readonly key: "paymentTerms";
        readonly label: "Payment terms";
    }, {
        readonly key: "clientSignatoryName";
        readonly label: "Client signatory name";
    }, {
        readonly key: "clientSignatoryTitle";
        readonly label: "Client signatory title";
    }, {
        readonly key: "clientSignatoryDate";
        readonly label: "Client signatory date";
    }, {
        readonly key: "clientSignature";
        readonly label: "Client signature";
    }, {
        readonly key: "niscSignatoryName";
        readonly label: "Nisc Cloud signatory name";
    }, {
        readonly key: "niscSignatoryTitle";
        readonly label: "Nisc Cloud signatory title";
    }, {
        readonly key: "niscSignatoryDate";
        readonly label: "Nisc Cloud signatory date";
    }, {
        readonly key: "niscSignature";
        readonly label: "Nisc Cloud signature";
    }];
}];
export declare const SERVICE_ORDER_PUBLIC_FIELD_KEYS: readonly ["yourEmail", "yourName", "yourAddress", "yourCity", "yourState", "yourZip", "yourCountry", "yourTaxId", "preparedBy", "companyName", "contactPerson", "email", "billingEmail", "phone", "companyAddress", "companyCity", "companyState", "companyZip", "companyCountry", "companyTaxId", "currency", "items", "note", "discount", "taxPercentage", "issueDate", "validUntil", "paymentTerms", "clientSignatoryName", "clientSignatoryTitle", "clientSignatoryDate", "clientSignature", "niscSignatoryName", "niscSignatoryTitle", "niscSignatoryDate", "niscSignature"];
export declare const serviceOrderPublicFieldKeySchema: z.ZodEnum<{
    email: "email";
    billingEmail: "billingEmail";
    taxPercentage: "taxPercentage";
    discount: "discount";
    currency: "currency";
    issueDate: "issueDate";
    note: "note";
    phone: "phone";
    companyName: "companyName";
    contactPerson: "contactPerson";
    validUntil: "validUntil";
    paymentTerms: "paymentTerms";
    preparedBy: "preparedBy";
    items: "items";
    yourEmail: "yourEmail";
    yourName: "yourName";
    yourAddress: "yourAddress";
    yourCity: "yourCity";
    yourState: "yourState";
    yourZip: "yourZip";
    yourCountry: "yourCountry";
    yourTaxId: "yourTaxId";
    companyAddress: "companyAddress";
    companyCity: "companyCity";
    companyState: "companyState";
    companyZip: "companyZip";
    companyCountry: "companyCountry";
    companyTaxId: "companyTaxId";
    clientSignatoryName: "clientSignatoryName";
    clientSignatoryTitle: "clientSignatoryTitle";
    clientSignatoryDate: "clientSignatoryDate";
    clientSignature: "clientSignature";
    niscSignatoryName: "niscSignatoryName";
    niscSignatoryTitle: "niscSignatoryTitle";
    niscSignatoryDate: "niscSignatoryDate";
    niscSignature: "niscSignature";
}>;
export type ServiceOrderPublicFieldKey = z.infer<typeof serviceOrderPublicFieldKeySchema>;
export declare const serviceOrderPublicShareSchema: z.ZodObject<{
    enabled: z.ZodBoolean;
    fields: z.ZodArray<z.ZodEnum<{
        email: "email";
        billingEmail: "billingEmail";
        taxPercentage: "taxPercentage";
        discount: "discount";
        currency: "currency";
        issueDate: "issueDate";
        note: "note";
        phone: "phone";
        companyName: "companyName";
        contactPerson: "contactPerson";
        validUntil: "validUntil";
        paymentTerms: "paymentTerms";
        preparedBy: "preparedBy";
        items: "items";
        yourEmail: "yourEmail";
        yourName: "yourName";
        yourAddress: "yourAddress";
        yourCity: "yourCity";
        yourState: "yourState";
        yourZip: "yourZip";
        yourCountry: "yourCountry";
        yourTaxId: "yourTaxId";
        companyAddress: "companyAddress";
        companyCity: "companyCity";
        companyState: "companyState";
        companyZip: "companyZip";
        companyCountry: "companyCountry";
        companyTaxId: "companyTaxId";
        clientSignatoryName: "clientSignatoryName";
        clientSignatoryTitle: "clientSignatoryTitle";
        clientSignatoryDate: "clientSignatoryDate";
        clientSignature: "clientSignature";
        niscSignatoryName: "niscSignatoryName";
        niscSignatoryTitle: "niscSignatoryTitle";
        niscSignatoryDate: "niscSignatoryDate";
        niscSignature: "niscSignature";
    }>>;
}, z.core.$strip>;
export type ServiceOrderPublicShare = z.infer<typeof serviceOrderPublicShareSchema>;
export declare const CLOSED_PUBLIC_SHARE: ServiceOrderPublicShare;
export declare function parsePublicShare(value: unknown): ServiceOrderPublicShare;
