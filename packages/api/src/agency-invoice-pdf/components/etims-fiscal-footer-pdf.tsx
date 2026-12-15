/* eslint-disable jsx-a11y/alt-text */
import React from "react";
import { Image, Text, View } from "@react-pdf/renderer";
import type { EtimsFiscalFields } from "../types";
import { KRA_LOGO_DATA_URL } from "../kra-logo";

type EtimsFiscalFooterPdfProps = {
	fields: EtimsFiscalFields;
	qrCodeDataUrl?: string;
	/** When true, repeats on every PDF page (react-pdf `fixed` prop). */
	fixed?: boolean;
	/** When false, the block flows inside a parent that is already fixed to the page. */
	positioned?: boolean;
};

const muted = { fontSize: 6.5, color: "#374151", lineHeight: 1.25 } as const;
const label = { ...muted, fontWeight: "bold" as const };
const heading = {
	fontSize: 7,
	fontWeight: "bold" as const,
	color: "#111827",
	textTransform: "uppercase" as const,
	marginBottom: 2,
	letterSpacing: 0.3,
};

function display(value: string | null | undefined): string {
	const v = value?.trim();
	return v ? v : "—";
}

function Row({ k, v }: { k: string; v: string | null | undefined }) {
	return (
		<Text style={muted} wrap>
			<Text style={label}>{k}: </Text>
			<Text>{display(v)}</Text>
		</Text>
	);
}

/**
 * KRA TIS spec v2.0 SCU Information + TIS Information block.
 * Labels always print; values are "—" when not yet provided.
 */
export const EtimsFiscalFooterPdf: React.FC<EtimsFiscalFooterPdfProps> = ({
	fields,
	qrCodeDataUrl,
	fixed = true,
	positioned = true,
}) => {
	const internal = fields.intrlDataDashed ?? fields.intrlData;
	const signature = fields.rcptSignDashed ?? fields.rcptSign;
	const scuDate = fields.scuDate?.trim() || "—";
	const scuTime = fields.scuTime?.trim() || "—";

	return (
		<View
			fixed={positioned ? fixed : undefined}
			style={
				positioned
					? {
							position: "absolute",
							bottom: 16,
							left: 40,
							right: 40,
							borderTopWidth: 1,
							borderTopStyle: "solid",
							borderTopColor: "#111827",
							paddingTop: 4,
						}
					: {
							borderTopWidth: 1,
							borderTopStyle: "solid",
							borderTopColor: "#111827",
							paddingTop: 4,
						}
			}
		>
			<View style={{ flexDirection: "row", alignItems: "flex-start" }}>
				<View style={{ flex: 1, paddingRight: 8 }}>
					<Text style={heading}>SCU Information</Text>
					<Text style={muted} wrap>
						<Text style={label}>Date: </Text>
						<Text>{scuDate}</Text>
						<Text style={label}> Time: </Text>
						<Text>{scuTime}</Text>
					</Text>
					<Row k="CU ID" v={fields.sdcId} />
					<Row k="CU INVOICE NO." v={fields.cuInvoiceNo} />
					<Row k="Receipt counter" v={fields.receiptCounter} />
					<Row k="Internal Data" v={internal} />
					<Row k="Receipt Signature" v={signature} />
				</View>
				<View style={{ flex: 1, paddingRight: 8 }}>
					<Text style={heading}>TIS Information</Text>
					<Row k="RECEIPT NUMBER" v={fields.tisReceiptNumber} />
					<Text style={muted} wrap>
						<Text style={label}>DATE: </Text>
						<Text>{fields.tisDate?.trim() || "—"}</Text>
						<Text style={label}> TIME: </Text>
						<Text>{fields.tisTime?.trim() || "—"}</Text>
					</Text>
				</View>
				<View style={{ width: 72, alignItems: "center" }}>
					<Image src={KRA_LOGO_DATA_URL} style={{ width: 68, height: 19, marginBottom: 3 }} />
					{qrCodeDataUrl ? (
						<Image src={qrCodeDataUrl} style={{ width: 52, height: 52 }} />
					) : null}
				</View>
			</View>
		</View>
	);
};
