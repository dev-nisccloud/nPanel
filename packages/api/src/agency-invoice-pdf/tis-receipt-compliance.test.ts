import { describe, expect, test } from "bun:test";
import { extractEtimsFiscalFieldsFromInvoice } from "../lib/etims-fiscal-fields";
import { resolveIssuingTaxpayerPin } from "../lib/etims-receipt-url";
import { buildCuInvoiceNo, tisDocumentTitle } from "../lib/etims-scu-print";
import { buyerPinDistinctFromSeller, resolveReceiptMeansOfPayment } from "./tis-receipt-payment";
import { buildTisReceiptTotals, tisCreditNoteBandLines } from "./tis-receipt-totals";

const SDC = "KRACU0400001023";
const SANDBOX_PIN = "P600005455A";
const PRODUCTION_PIN = "P052377334H";

function signedSale() {
	return extractEtimsFiscalFieldsFromInvoice(
		{
			kraStatus: "SYNCED",
			kraSignature: "4EE5IFTDFTU6YSQF",
			kraReceiptNumber: "1",
			kraVerificationUrl: null,
			kraQrCode: null,
			kraSyncResponse: {
				data: {
					sdcId: SDC,
					curRcptNo: "1",
					totRcptNo: "1",
					intrlData: "CNU7XM6EMRCQAO6ODVVUTJR5EQ",
					rcptSign: "4EE5IFTDFTU6YSQF",
					sdcDateTime: "20261111144145",
				},
			},
			kraVerifiedDate: null,
			kraSyncPayload: { tin: SANDBOX_PIN, bhfId: "00", pmtTyCd: "01" },
			fromDetails: { taxId: PRODUCTION_PIN },
			invoiceNumber: "INV-0054",
		},
		{ tisReceiptNumber: "INV-0054", tin: SANDBOX_PIN },
	);
}

describe("TIS receipt print", () => {
	test("CU invoice number uses the OSCU receipt counter and the NS label", () => {
		const fields = signedSale();
		expect(fields.cuInvoiceNo).toBe(`${SDC}/1 NS`);
		expect(fields.tisReceiptNumber).toBe("INV-0054");
		expect(fields.receiptCounter).toBe("1/1 NS");
		expect(fields.verificationUrl).toContain(`${SANDBOX_PIN}00`);
		expect(fields.verificationUrl?.includes(PRODUCTION_PIN)).toBe(false);
	});

	test("a credit note uses NC and does not reuse the trader credit-note number", () => {
		const fields = extractEtimsFiscalFieldsFromInvoice(
			{
				kraStatus: "SYNCED",
				kraSignature: "5E5WNXC5T35D37IQ",
				kraReceiptNumber: "2",
				kraVerificationUrl: null,
				kraQrCode: null,
				kraSyncResponse: {
					data: { sdcId: SDC, curRcptNo: "2", totRcptNo: "2", rcptSign: "5E5WNXC5T35D37IQ" },
				},
				kraVerifiedDate: null,
				invoiceNumber: "CN-0003",
			},
			{ isCreditNote: true, tisReceiptNumber: "CN-0003" },
		);
		expect(fields.cuInvoiceNo).toBe(`${SDC}/2 NC`);
		expect(fields.receiptLabel).toBe("NC");
		expect(buildCuInvoiceNo({ sdcId: SDC, receiptLabel: "NS" })).toBeNull();
	});

	test("credit-note category total is tax-inclusive", () => {
		const totals = buildTisReceiptTotals({
			items: [{ amount: 1000, qty: 1 }],
			taxRate: 16,
			taxBuckets: {
				A: { taxable: 0, vat: 0 },
				B: { taxable: 1000, vat: 160 },
				C: { taxable: 0, vat: 0 },
				D: { taxable: 0, vat: 0 },
				E: { taxable: 0, vat: 0 },
			},
		});
		const [band] = tisCreditNoteBandLines(totals);
		expect(band?.categoryTotal).toBe(1160);
		expect(band?.taxable).toBe(1000);
		expect(band?.vat).toBe(160);
	});

	test("the issuing PIN is not printed as the buyer", () => {
		expect(resolveIssuingTaxpayerPin({
			kraSyncPayload: { tin: SANDBOX_PIN },
			fromDetails: { taxId: PRODUCTION_PIN },
		})).toBe(SANDBOX_PIN);
		expect(buyerPinDistinctFromSeller(SANDBOX_PIN, SANDBOX_PIN)).toBeUndefined();
		expect(buyerPinDistinctFromSeller("P051111111A", SANDBOX_PIN)).toBe("P051111111A");
	});

	test("payment method comes from the KRA code, then a completed payment", () => {
		expect(resolveReceiptMeansOfPayment({
			kraSyncPayload: { pmtTyCd: "01" },
			transactions: [{ status: "COMPLETED", method: "MPESA" }],
		})).toBe("CASH");
		expect(resolveReceiptMeansOfPayment({
			transactions: [{ status: "COMPLETED", method: "CASH" }],
		})).toBe("CASH");
		expect(resolveReceiptMeansOfPayment({})).toBeUndefined();
	});

	test("a signed sale is a tax invoice", () => {
		expect(tisDocumentTitle({ signed: true })).toBe("Tax Invoice");
		expect(tisDocumentTitle({ signed: false })).toBe("Invoice");
		expect(tisDocumentTitle({ isCreditNote: true, signed: true })).toBe("Credit Note");
	});
});
