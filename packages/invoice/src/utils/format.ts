type FormatAmountParams = {
	currency: string;
	amount: number;
	locale?: string | null;
	maximumFractionDigits?: number;
	minimumFractionDigits?: number;
};

export function formatAmount({
	currency,
	amount,
	locale = "en-US",
	minimumFractionDigits,
	maximumFractionDigits,
}: FormatAmountParams) {
	if (!currency) return;

	return Intl.NumberFormat(locale ?? undefined, {
		style: "currency",
		currency,
		minimumFractionDigits,
		maximumFractionDigits,
	}).format(amount);
}
