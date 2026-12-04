export declare const HEARD_ABOUT_OPTIONS: readonly ["Nisc Cloud website", "LinkedIn", "Referral", "Social media", "Job board", "Other"];
export declare function listCareerCountries(): {
    code: string;
    name: string;
}[];
export declare function searchCareerCities(countryCode: string, query: string): {
    freeText: boolean;
    cities: string[];
};
export declare function submitCareerApplication(input: {
    slug: string;
    fullName: string;
    email: string;
    phone: string;
    availableFrom: string;
    countryCode: string;
    city: string;
    heardFrom: string;
    heardOther: string;
    linkedinUrl: string;
    salaryRange: string;
    notes: string;
    fileName: string;
    bytes: Buffer;
}): Promise<{
    id: `${string}-${string}-${string}-${string}-${string}`;
}>;
export declare function listCareerApplications(): Promise<{
    id: string;
    openingTitle: string;
    fullName: string;
    email: string;
    phone: string | null;
    availableFrom: string | null;
    countryName: string;
    city: string;
    heardFrom: string;
    linkedinUrl: string | null;
    salaryRange: string;
    notes: string | null;
    cvFileName: string;
    createdOn: string;
}[]>;
export declare function readCareerApplicationFile(id: string): Promise<{
    bytes: Buffer<ArrayBufferLike>;
    contentType: string;
    fileName: string;
} | null>;
