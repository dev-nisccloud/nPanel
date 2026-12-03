/**
 * Bill To block for invoice PDFs.
 *
 * Root cause of “huge gaps” between lines: React-PDF/Yoga lays out each child `View` as a
 * flex item; sibling rows can still get inflated cross-axis sizes. Stacking many `View`s
 * each wrapping one `Text` is unreliable.
 *
 * Fix: one `Text` node with newline-separated lines. Vertical rhythm is **only** `lineHeight`
 * inside that run (no flex between rows).
 */
import * as React from "react";
export type PdfCompanyDetailsFields = {
    email?: string;
    companyName?: string;
    companyAddress?: string;
    companyCity?: string;
    companyState?: string;
    companyCountry?: string;
    companyTaxId?: string;
    companyZip?: string;
};
export type PdfCompanyDetailsBlockProps = PdfCompanyDetailsFields & {
    /** Optional section title (e.g. quotations: “Quoted to”). */
    label?: string;
};
export declare function PdfCompanyDetailsBlock(props: PdfCompanyDetailsBlockProps): React.JSX.Element | null;
