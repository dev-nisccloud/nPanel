import { generateAgencyCreditNotePdfBuffer } from "../agency-invoice-pdf/generate-credit-note-pdf-buffer";
export async function generateCreditNotePdfBuffer(creditNote) {
    return generateAgencyCreditNotePdfBuffer(creditNote);
}
