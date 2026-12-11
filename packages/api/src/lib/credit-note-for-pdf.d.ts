import { db } from "@npanel/db";
import type { CreditNoteDetail } from "../routers/invoicing/schemas";
type DbLike = typeof db;
export declare function getCreditNoteDetailForPdf(dbClient: DbLike, creditNoteId: string): Promise<CreditNoteDetail>;
export {};
