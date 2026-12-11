import { db } from "@npanel/db";
import { fetchCreditNoteDetail } from "../routers/invoicing";
export async function getCreditNoteDetailForPdf(dbClient, creditNoteId) {
    return fetchCreditNoteDetail(dbClient, creditNoteId);
}
