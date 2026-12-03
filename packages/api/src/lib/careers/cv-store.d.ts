export declare function storeCareerCv(params: {
    id: string;
    extension: "pdf" | "docx";
    contentType: string;
    bytes: Buffer;
}): Promise<string>;
export declare function readCareerCv(storageKey: string): Promise<Buffer>;
