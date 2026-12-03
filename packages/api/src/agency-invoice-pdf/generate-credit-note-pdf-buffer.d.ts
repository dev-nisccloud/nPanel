import type { CreditNoteDetail } from "../routers/invoicing/schemas";
export declare function generateAgencyCreditNotePdfBuffer(creditNote: CreditNoteDetail): Promise<Buffer>;
