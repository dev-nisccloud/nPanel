export declare function toAlpha2Country(country: string): string;
export declare function toE164Phone(phone: string, countryAlpha2?: string): string;
export declare function splitOpenProviderPhone(phone: string): {
    country_code: string;
    area_code: string;
    subscriber_number: string;
};
export declare function splitStreetNumber(street: string, number?: string): {
    street: string;
    number: string;
};
export declare function splitDomainNameExtension(domain: string, tld?: string): {
    name: string;
    extension: string;
};
