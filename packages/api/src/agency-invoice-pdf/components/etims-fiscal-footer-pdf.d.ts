import React from "react";
import type { EtimsFiscalFields } from "../types";
type EtimsFiscalFooterPdfProps = {
    fields: EtimsFiscalFields;
    qrCodeDataUrl?: string;
    /** When true, repeats on every PDF page (react-pdf `fixed` prop). */
    fixed?: boolean;
    /** When false, the block flows inside a parent that is already fixed to the page. */
    positioned?: boolean;
};
/**
 * KRA TIS spec v2.0 SCU Information + TIS Information block.
 * Labels always print; values are "—" when not yet provided.
 */
export declare const EtimsFiscalFooterPdf: React.FC<EtimsFiscalFooterPdfProps>;
export {};
