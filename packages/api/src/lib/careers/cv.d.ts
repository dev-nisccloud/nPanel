export type CareerCvKind = {
    extension: "pdf" | "docx";
    contentType: string;
};
export declare class CareerCvError extends Error {
    constructor(message: string);
}
/** Accept only a plain PDF or a DOCX with no macros or embedded programs. */
export declare function inspectCareerCv(fileName: string, bytes: Buffer): CareerCvKind;
