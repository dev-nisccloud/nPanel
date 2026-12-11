import { buildEtimsReceiptVerifyUrl, extractRcptSignFromKraResponse, isEtimsReceiptVerifyUrl, normalizeEtimsReceiptVerifyUrl, parseKraSdcDateTime, resolveInvoiceEtimsVerificationUrl, } from "./etims-receipt-url";
import { dashEvery4, extractSdcIdFromKraBody, formatKraSdcDateTimeFull, formatScuDateTimeParts, formatTisDateTimeParts, kraReceiptLabel, kraSdcStampToCompact, parseKraSdcStamp, } from "./etims-scu-print";
function readKraResponseBody(kraSyncResponse) {
    if (!kraSyncResponse || typeof kraSyncResponse !== "object")
        return null;
    const root = kraSyncResponse;
    const nested = root.data ?? root.responseBody;
    if (nested && typeof nested === "object") {
        return nested;
    }
    return root;
}
function stringOrNull(value) {
    if (value === undefined || value === null)
        return null;
    const s = String(value).trim();
    return s.length > 0 ? s : null;
}
/** Format KRA stamp for display: `dd/mm/yyyy hh:mm:ss` using returned digits. */
export function formatKraSdcDateTimeDisplay(value) {
    return formatKraSdcDateTimeFull(value);
}
/** Combine a calendar date + clock into KRA `yyyyMMddHHmmss`. */
export function combineScuDateTime(date, time) {
    if (typeof date === "string" && /^\d{14}$/.test(date.trim()))
        return date.trim();
    const stamp = parseKraSdcStamp(date);
    if (stamp && !time?.trim())
        return kraSdcStampToCompact(stamp);
    let year = "";
    let month = "";
    let day = "";
    if (stamp) {
        year = stamp.y;
        month = stamp.m;
        day = stamp.d;
    }
    else {
        return null;
    }
    let hh = "00";
    let mm = "00";
    let ss = "00";
    const clock = time?.trim();
    if (clock) {
        const parts = clock.split(":");
        hh = (parts[0] ?? "00").padStart(2, "0").slice(0, 2);
        mm = (parts[1] ?? "00").padStart(2, "0").slice(0, 2);
        ss = (parts[2] ?? "00").padStart(2, "0").slice(0, 2);
    }
    return `${year}${month}${day}${hh}${mm}${ss}`;
}
export function hasManualScuInput(parts) {
    if (!parts)
        return false;
    return Boolean(stringOrNull(parts.sdcId) ||
        stringOrNull(parts.sdcDateTime) ||
        parts.sdcDate ||
        stringOrNull(parts.sdcTime) ||
        stringOrNull(parts.curRcptNo) ||
        stringOrNull(parts.totRcptNo) ||
        stringOrNull(parts.intrlData) ||
        stringOrNull(parts.rcptSign) ||
        stringOrNull(parts.verificationUrl));
}
export function salesTyCdFromKraPayload(...payloads) {
    for (const payload of payloads) {
        if (!payload || typeof payload !== "object")
            continue;
        const rec = payload;
        const nested = rec.data && typeof rec.data === "object" && !Array.isArray(rec.data)
            ? rec.data
            : rec;
        const raw = nested.salesTyCd ?? rec.salesTyCd;
        const value = String(raw ?? "").trim().toUpperCase();
        if (value)
            return value;
    }
    return null;
}
function assembleFiscalFields(base, extras) {
    const salesTyCd = extras?.salesTyCd?.trim().toUpperCase() || null;
    const receiptLabel = kraReceiptLabel({
        isCreditNote: extras?.isCreditNote,
        salesTyCd,
    });
    const scu = formatScuDateTimeParts(base.sdcDateTime);
    const tis = formatTisDateTimeParts(base.sdcDateTime ?? extras?.tisIssuedAt ?? null);
    const tisReceiptNumber = extras?.tisReceiptNumber?.trim() || null;
    const sdcId = base.sdcId?.trim() || null;
    return {
        ...base,
        sdcId,
        sdcDateTimeDisplay: formatKraSdcDateTimeDisplay(base.sdcDateTime),
        receiptLabel,
        cuInvoiceNo: sdcId && tisReceiptNumber
            ? `${sdcId}/${tisReceiptNumber}`
            : sdcId || tisReceiptNumber,
        intrlDataDashed: dashEvery4(base.intrlData),
        rcptSignDashed: dashEvery4(base.rcptSign),
        rcptSign: stringOrNull(base.rcptSign),
        scuDate: scu?.date ?? null,
        scuTime: scu?.time ?? null,
        tisReceiptNumber,
        tisDate: tis?.date ?? null,
        tisTime: tis?.time ?? null,
        originalCuInvoiceNo: extras?.originalCuInvoiceNo?.trim() || null,
        itemCount: extras?.itemCount ?? null,
        salesTyCd,
    };
}
export function emptyEtimsFiscalFields(extras) {
    return assembleFiscalFields({
        rcptSign: null,
        intrlData: null,
        curRcptNo: null,
        totRcptNo: null,
        sdcDateTime: null,
        verificationUrl: null,
        sdcId: extras?.sdcId ?? null,
    }, extras);
}
/** Build SCU/TIS print fields from typed manual entry (backdated invoices). */
export function buildEtimsFiscalFieldsFromManual(parts, extras) {
    const rcptSign = stringOrNull(parts.rcptSign)?.replace(/[-\s]/g, "") ?? null;
    const sdcDateTime = stringOrNull(parts.sdcDateTime) ?? combineScuDateTime(parts.sdcDate ?? null, parts.sdcTime);
    const tin = stringOrNull(parts.tin);
    const verificationUrl = stringOrNull(parts.verificationUrl) ??
        (rcptSign && tin
            ? buildEtimsReceiptVerifyUrl({
                tin,
                bhfId: stringOrNull(parts.bhfId) || "00",
                rcptSign,
                isSandbox: parts.isSandbox,
            })
            : null);
    return assembleFiscalFields({
        rcptSign,
        intrlData: stringOrNull(parts.intrlData),
        curRcptNo: stringOrNull(parts.curRcptNo),
        totRcptNo: stringOrNull(parts.totRcptNo),
        sdcDateTime,
        verificationUrl: verificationUrl ?? null,
        sdcId: stringOrNull(parts.sdcId) ?? extras?.sdcId ?? null,
    }, extras);
}
export function buildKraPersistFieldsFromManual(parts) {
    if (!hasManualScuInput(parts))
        return null;
    const fiscal = buildEtimsFiscalFieldsFromManual(parts);
    return {
        kraSignature: fiscal.rcptSign ?? null,
        kraReceiptNumber: fiscal.curRcptNo ?? null,
        kraVerificationUrl: fiscal.verificationUrl ?? null,
        kraQrCode: fiscal.verificationUrl ?? null,
        kraVerifiedDate: parseKraSdcDateTime(fiscal.sdcDateTime),
        ...(fiscal.rcptSign ? { kraStatus: "SYNCED" } : {}),
        kraSyncResponse: {
            sdcId: fiscal.sdcId ?? null,
            sdcDateTime: fiscal.sdcDateTime ?? null,
            intrlData: fiscal.intrlData ?? null,
            curRcptNo: fiscal.curRcptNo ?? null,
            totRcptNo: fiscal.totRcptNo ?? null,
            rcptSign: fiscal.rcptSign ?? null,
        },
    };
}
/**
 * KRA eTIMS receipt fields for printing. Always returns a TIS/SCU block;
 * SCU values are null when they were not captured yet (preview / backdated).
 */
export function extractEtimsFiscalFieldsFromInvoice(invoice, extras) {
    const body = readKraResponseBody(invoice.kraSyncResponse);
    const rcptSign = stringOrNull(invoice.kraSignature) ??
        extractRcptSignFromKraResponse(invoice.kraSyncResponse) ??
        stringOrNull(body?.rcptSign);
    const intrlData = stringOrNull(body?.intrlData);
    const curRcptNo = stringOrNull(body?.curRcptNo) ?? stringOrNull(invoice.kraReceiptNumber);
    const totRcptNo = stringOrNull(body?.totRcptNo);
    const sdcRaw = stringOrNull(body?.sdcDateTime);
    const sdcDateTime = sdcRaw ??
        (invoice.kraVerifiedDate instanceof Date
            ? formatKraVerifiedDateToKraString(invoice.kraVerifiedDate)
            : invoice.kraVerifiedDate
                ? formatKraVerifiedDateToKraString(new Date(invoice.kraVerifiedDate))
                : null);
    const itemCount = extras?.itemCount ??
        (Array.isArray(invoice.lineItems) ? invoice.lineItems.length : null);
    return assembleFiscalFields({
        rcptSign,
        intrlData,
        curRcptNo,
        totRcptNo,
        sdcDateTime,
        verificationUrl: resolveInvoiceEtimsVerificationUrl(invoice, {
            tin: extras?.tin,
            bhfId: extras?.bhfId,
            isSandbox: extras?.isSandbox,
        }) ?? null,
        sdcId: stringOrNull(extras?.sdcId) ??
            stringOrNull(invoice.etimsFiscal?.sdcId) ??
            extractSdcIdFromKraBody(invoice.kraSyncResponse) ??
            stringOrNull(body?.sdcId),
    }, {
        ...extras,
        salesTyCd: extras?.salesTyCd ??
            salesTyCdFromKraPayload(invoice.kraSyncPayload, invoice.kraSyncResponse),
        tisReceiptNumber: extras?.tisReceiptNumber ?? invoice.invoiceNumber ?? null,
        tisIssuedAt: extras?.tisIssuedAt ?? invoice.issueDate ?? invoice.kraVerifiedDate ?? null,
        itemCount,
    });
}
/** Fill dashed CU/TIS print fields when a stored fiscal payload is missing them. */
export function ensureEtimsPrintFields(fields, extras) {
    if (!fields)
        return emptyEtimsFiscalFields(extras);
    const next = assembleFiscalFields({
        rcptSign: fields.rcptSign ?? null,
        intrlData: fields.intrlData ?? null,
        curRcptNo: fields.curRcptNo ?? null,
        totRcptNo: fields.totRcptNo ?? null,
        sdcDateTime: fields.sdcDateTime ?? null,
        verificationUrl: fields.verificationUrl && isEtimsReceiptVerifyUrl(fields.verificationUrl)
            ? normalizeEtimsReceiptVerifyUrl(fields.verificationUrl)
            : null,
        sdcId: extras?.sdcId ?? fields.sdcId ?? null,
    }, {
        isCreditNote: extras?.isCreditNote,
        tisReceiptNumber: extras?.tisReceiptNumber ?? fields.tisReceiptNumber ?? null,
        tisIssuedAt: extras?.tisIssuedAt ?? null,
        originalCuInvoiceNo: extras?.originalCuInvoiceNo ?? fields.originalCuInvoiceNo ?? null,
        itemCount: extras?.itemCount ?? fields.itemCount ?? null,
        sdcId: extras?.sdcId ?? fields.sdcId ?? null,
        salesTyCd: extras?.salesTyCd ?? fields.salesTyCd ?? null,
    });
    return {
        ...next,
        tisDate: next.tisDate ?? fields.tisDate ?? null,
        tisTime: next.tisTime ?? fields.tisTime ?? null,
        scuDate: next.scuDate ?? fields.scuDate ?? null,
        scuTime: next.scuTime ?? fields.scuTime ?? null,
    };
}
/** KRA fiscal footer fields for credit notes (same shape as invoices). */
export function extractEtimsFiscalFieldsFromCreditNote(creditNote, extras) {
    return extractEtimsFiscalFieldsFromInvoice(creditNote, {
        isCreditNote: true,
        tisReceiptNumber: extras?.tisReceiptNumber ?? creditNote.creditNumber ?? null,
        tisIssuedAt: extras?.tisIssuedAt ?? creditNote.issuedAt ?? null,
        originalCuInvoiceNo: extras?.originalCuInvoiceNo ?? creditNote.originalCuInvoiceNo ?? null,
        itemCount: extras?.itemCount ?? (Array.isArray(creditNote.lineItems) ? creditNote.lineItems.length : null),
        sdcId: extras?.sdcId ?? creditNote.etimsFiscal?.sdcId,
        tin: extras?.tin,
        bhfId: extras?.bhfId,
        isSandbox: extras?.isSandbox,
        salesTyCd: extras?.salesTyCd ??
            salesTyCdFromKraPayload(creditNote.kraSyncPayload, creditNote.kraSyncResponse),
    });
}
/** Fiscal footer fields in display order (labels rendered bold with a colon). */
export function getEtimsFiscalFooterFields(fields) {
    const rows = [];
    const sdc = fields.sdcDateTimeDisplay ?? fields.sdcDateTime;
    if (sdc) {
        rows.push({ label: "SDC Date-Time", value: sdc });
    }
    const internal = fields.intrlDataDashed ?? fields.intrlData;
    if (internal) {
        rows.push({ label: "Internal Data", value: internal });
    }
    const sign = fields.rcptSignDashed ?? fields.rcptSign;
    if (sign) {
        rows.push({ label: "Receipt Signature", value: sign });
    }
    return rows;
}
/** @deprecated Use {@link getEtimsFiscalFooterFields} for styled rendering. */
export function formatEtimsFiscalFooterPrimaryLine(fields) {
    return getEtimsFiscalFooterFields(fields)
        .map(({ label, value }) => `${label}: ${value}`)
        .join(" | ");
}
function formatKraVerifiedDateToKraString(date) {
    const p = parseKraSdcStamp(date);
    return p ? kraSdcStampToCompact(p) : null;
}
