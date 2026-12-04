import type { CreditNoteDetail } from "../routers/invoicing/schemas";
export declare function generateCreditNotePdfBuffer(creditNote: CreditNoteDetail): Promise<Buffer>;
