"use client";

import * as React from "react";
import { Receipt, RefreshCw } from "lucide-react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	calculateRenewalPrice,
	calculateNextExpiryFromToday,
	formatBillingCycleLabel,
	formatRenewalPrice,
	getAvailableRenewalCycles,
	isDomainService,
	type RenewalBillingCycle,
} from "@/lib/subscription-renewal-pricing";
import {
	MpesaPayButton,
	PaymentMethodAccordion,
	PaymentMethodContent,
	PaymentMethodOption,
	PaymentMethodTrigger,
} from "@/components/payment-method-accordion";
import { MpesaPaymentFields } from "@/components/mpesa-payment-fields";
// JENGA PAYMENT GATEWAY - COMMENTED OUT (NOT STABLE YET)
// import { JengaCardPaymentFields } from "@/components/jenga-card-payment-fields";
// import {
// 	submitJengaPaymentForm,
// 	validateJengaCustomerForm,
// 	type JengaCustomerFormState,
// } from "@/lib/jenga-checkout";
import {
	generateMpesaAccountReference,
	validateMpesaAccountReference,
} from "@/lib/mpesa-account-reference";
import { computeCeilVatTotals, reverseCeilVatToExVat } from "@npanel/api/lib/convert-price";
import { trpc } from "@/utils/trpc";
import { toast } from "@/components/ui/sonner";
import { captureEvent } from "@/lib/posthog";
import { authClient } from "@/lib/auth-client";

export interface SubscriptionRenewalDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	subscription: {
		id: string;
		name: string | null;
		productId: string;
		productName: string;
		productPlanId: string | null;
		serviceType: string | null;
		agreedPrice: string | null;
		agreedCurrency: string | null;
		billingCycle: string | null;
		expiryDate: Date | null;
		userId: string | null;
		teamId: string | null;
	} | null;
}

type Step = "billing_cycle" | "payment" | "processing" | "success" | "error";

/** Daraja result codes that mean "still waiting for the customer"; anything else is final. */
const MPESA_PENDING_CODES = new Set([1037, 4999]);
const MPESA_POLL_INTERVAL_MS = 1500;
const MPESA_POLL_MAX_ATTEMPTS = 60;

const MPESA_FAILURE_MESSAGES: Record<number, string> = {
	1: "Insufficient balance in your M-Pesa account.",
	2: "The amount is below the minimum transaction limit.",
	3: "The amount is above the maximum transaction limit.",
	4: "This would exceed your daily M-Pesa transfer limit.",
	17: "Too many requests. Please wait a few minutes and try again.",
	1019: "The payment request expired. Please start a new payment.",
	1025: "We couldn't send the payment request. Please try again.",
	1032: "The payment request was cancelled on your phone.",
	2001: "The M-Pesa PIN was wrong. Please try again.",
};

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type MpesaWaitResult = { ok: true } | { ok: false; message: string; timedOut?: boolean };

export function SubscriptionRenewalDialog({
	open,
	onOpenChange,
	subscription,
}: SubscriptionRenewalDialogProps) {
	const [step, setStep] = React.useState<Step>("billing_cycle");
	const [selectedCycle, setSelectedCycle] = React.useState<RenewalBillingCycle | null>(null);
	const [paymentMethod, setPaymentMethod] = React.useState<string>("mpesa");

	// M-Pesa state
	const [mpesaPhoneNumber, setMpesaPhoneNumber] = React.useState("");
	const [mpesaAccountReference, setMpesaAccountReference] = React.useState("");
	const [manualTransactionRef, setManualTransactionRef] = React.useState("");

	// JENGA PAYMENT GATEWAY - COMMENTED OUT (NOT STABLE YET)
	// const [jengaCustomerForm, setJengaCustomerForm] = React.useState<JengaCustomerFormState>({
	// 	firstName: "",
	// 	lastName: "",
	// 	email: "",
	// 	phoneNumber: "",
	// });

	const utils = trpc.useUtils();
	const initiateMpesa = trpc.paymentGateway.mpesa.initiateStkPush.useMutation();
	const recordManualPayment = trpc.paymentTransactions.recordManual.useMutation();
	const createFromPayment = trpc.niscServiceOrders.createFromPayment.useMutation();
	/** Set when the dialog closes so a waiting M-Pesa check stops. */
	const dialogClosedRef = React.useRef(false);
	const [processingMessage, setProcessingMessage] = React.useState("Processing your renewal...");
	const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
	// const jengaMutation = trpc.paymentGateway.jenga.createPayment.useMutation();

	const { data: session } = authClient.useSession();
	const isAgencyUser = React.useMemo(() => {
		const role = (session?.user as { role?: string } | undefined)?.role;
		return role?.includes("AGENCY") ?? false;
	}, [session]);

	const isDomain = React.useMemo(() => {
		if (!subscription) return false;
		return isDomainService(subscription.serviceType, subscription.productName);
	}, [subscription]);

	const availableCycles = React.useMemo(() => {
		if (!subscription) return [];
		return getAvailableRenewalCycles(subscription.serviceType, isDomain);
	}, [subscription, isDomain]);

	const renewalPrice = React.useMemo(() => {
		if (!subscription || !selectedCycle) return "0";
		return calculateRenewalPrice(
			subscription.agreedPrice,
			subscription.billingCycle,
			selectedCycle
		);
	}, [subscription, selectedCycle]);

	const nextExpiry = React.useMemo(() => {
		if (!selectedCycle) return null;
		return calculateNextExpiryFromToday(selectedCycle);
	}, [selectedCycle]);

	// Initialize selected cycle
	React.useEffect(() => {
		if (open && subscription && !selectedCycle && availableCycles.length > 0) {
			// Default to current cycle if available, otherwise first available
			const currentCycleAvailable = availableCycles.find(
				(c) => c === subscription.billingCycle?.toUpperCase()
			);
			setSelectedCycle(currentCycleAvailable || availableCycles[0]!);
		}
	}, [open, subscription, selectedCycle, availableCycles]);

	// Generate M-Pesa account reference
	React.useEffect(() => {
		if (open && subscription && !mpesaAccountReference) {
			const label = subscription.name || subscription.productName || "RENEWAL";
			setMpesaAccountReference(generateMpesaAccountReference(label));
		}
	}, [open, subscription, mpesaAccountReference]);

	const handleReset = () => {
		setStep("billing_cycle");
		setSelectedCycle(null);
		setPaymentMethod("mpesa");
		setMpesaPhoneNumber("");
		setMpesaAccountReference("");
		setManualTransactionRef("");
		setProcessingMessage("Processing your renewal...");
		setErrorMessage(null);
		// JENGA PAYMENT GATEWAY - COMMENTED OUT (NOT STABLE YET)
		// setJengaCustomerForm({
		// 	firstName: "",
		// 	lastName: "",
		// 	email: "",
		// 	phoneNumber: "",
		// });
	};

	const handleClose = () => {
		// Stops a waiting M-Pesa check. A payment that still goes through is kept on the server
		// with its cart, and Nisc HQ can finish the order from Transactions > Unmatched payments.
		dialogClosedRef.current = true;
		handleReset();
		onOpenChange(false);
	};

	React.useEffect(() => {
		if (open) dialogClosedRef.current = false;
	}, [open]);

	const handleCycleChange = (cycle: string) => {
		setSelectedCycle(cycle as RenewalBillingCycle);
	};

	const handleContinueToPayment = () => {
		if (!selectedCycle) {
			toast.error("Please select a billing cycle");
			return;
		}
		captureEvent("renewal_billing_cycle_selected", {
			subscription_id: subscription?.id,
			cycle: selectedCycle,
			price: renewalPrice,
		});
		setStep("payment");
	};

	/**
	 * The renewal as the server will price it. Order lines are ex-VAT; the agreed price is
	 * VAT-inclusive, so the line is converted back and the total is what the server will charge.
	 */
	const renewalOrder = React.useMemo(() => {
		if (!subscription || !selectedCycle) return null;
		const agreedIncVat = Number.parseFloat(renewalPrice);
		if (!Number.isFinite(agreedIncVat) || agreedIncVat <= 0) return null;
		const exVat = reverseCeilVatToExVat(agreedIncVat);
		if (exVat <= 0) return null;
		const totalIncVat = computeCeilVatTotals(exVat).totalIncVat;
		return {
			currency: (subscription.agreedCurrency || "KES").toUpperCase(),
			totalIncVat,
			items: [
				{
					productId: subscription.productId,
					productPlanId: subscription.productPlanId || undefined,
					billingCycle: selectedCycle,
					itemPrice: String(exVat),
					itemSubtotal: String(exVat),
					description: "renewal",
					metadata: {
						existingSubscriptionId: subscription.id,
						renewalBillingCycle: selectedCycle,
						source: "manual-renewal-checkout",
					},
				},
			],
		};
	}, [subscription, selectedCycle, renewalPrice]);

	/** The amount that will be charged, as a price string (falls back to the plain renewal price). */
	const chargeAmount = renewalOrder ? String(renewalOrder.totalIncVat) : renewalPrice;

	const failRenewal = (message: string) => {
		setErrorMessage(message);
		setStep("error");
		toast.error(message);
	};

	/** Polls M-Pesa until the customer pays, declines or the wait runs out. */
	const waitForMpesaResult = async (checkoutRequestId: string): Promise<MpesaWaitResult> => {
		for (let attempt = 0; attempt < MPESA_POLL_MAX_ATTEMPTS; attempt += 1) {
			if (dialogClosedRef.current) {
				return { ok: false, message: "Payment check stopped because the window was closed." };
			}
			try {
				const res = await utils.paymentGateway.mpesa.queryStkPush.fetch(
					{ checkoutRequestId },
					{ staleTime: 0, gcTime: 0 },
				);
				const data = res && "data" in res ? res.data : null;
				const rawCode = data?.resultCode;
				const code = typeof rawCode === "string" ? Number.parseInt(rawCode, 10) : rawCode;
				if (code !== undefined && code !== null && !Number.isNaN(code) && !MPESA_PENDING_CODES.has(code)) {
					if (code === 0) return { ok: true };
					return {
						ok: false,
						message: MPESA_FAILURE_MESSAGES[code] ?? data?.resultDesc ?? "The payment was not completed.",
					};
				}
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				if (/UNAUTHORIZED|Authentication|session/i.test(message)) {
					return { ok: false, message: "Your session may have expired. Please sign in again and retry." };
				}
				// Anything else is treated as a hiccup; keep waiting.
			}
			await sleep(MPESA_POLL_INTERVAL_MS);
		}
		return {
			ok: false,
			timedOut: true,
			message:
				"We haven't received a confirmation from M-Pesa yet. If money left your account, do not pay again. Contact support and we will apply the renewal from that payment.",
		};
	};

	const handleMpesaPayment = async () => {
		if (!subscription || !selectedCycle) return;

		if (!validateMpesaAccountReference(mpesaAccountReference)) {
			toast.error("Invalid account reference format");
			return;
		}

		const phoneFormatted = mpesaPhoneNumber.trim().replace(/[\s-]/g, "");
		if (!/^(?:254|0)[17]\d{8}$/.test(phoneFormatted)) {
			toast.error("Enter a valid Kenyan phone number, for example 0712345678");
			return;
		}

		if (!renewalOrder) {
			toast.error("Invalid renewal price");
			return;
		}
		if (renewalOrder.currency !== "KES") {
			toast.error("M-Pesa can only be used for renewals priced in KES.");
			return;
		}

		const billedForUserId = isAgencyUser && subscription.userId ? subscription.userId : undefined;
		const teamId = subscription.teamId || undefined;

		try {
			setErrorMessage(null);
			setProcessingMessage("Sending the payment request to your phone...");
			setStep("processing");
			captureEvent("renewal_payment_initiated", {
				subscription_id: subscription.id,
				method: "mpesa",
				amount: renewalOrder.totalIncVat,
			});

			// The server prices the renewal, charges its own total and saves the order with the payment.
			const response = await initiateMpesa.mutateAsync({
				phoneNumber: phoneFormatted,
				amount: renewalOrder.totalIncVat,
				accountReference: mpesaAccountReference,
				transactionDesc: "RENEWAL",
				checkoutTotalIncVat: renewalOrder.totalIncVat,
				orderIntent: { items: renewalOrder.items, currency: renewalOrder.currency },
				...(teamId ? { teamId } : {}),
				...(billedForUserId ? { billedForUserId } : {}),
			});
			const checkoutRequestId = response.data?.checkoutRequestId;
			if (!checkoutRequestId) {
				throw new Error("The payment request was sent but we could not track it. Please check your M-Pesa messages.");
			}

			// Nothing is renewed until M-Pesa confirms the money.
			setProcessingMessage("Approve the M-Pesa request on your phone. Keep this window open.");
			const paid = await waitForMpesaResult(checkoutRequestId);
			if (!paid.ok) {
				if (dialogClosedRef.current) return;
				captureEvent("renewal_payment_failed", { subscription_id: subscription.id, timed_out: Boolean(paid.timedOut) });
				failRenewal(paid.message);
				return;
			}

			setProcessingMessage("Payment received. Applying your renewal...");
			await createFromPayment.mutateAsync({
				checkoutRequestId,
				items: renewalOrder.items,
				currency: renewalOrder.currency,
				...(teamId ? { teamId } : {}),
				...(billedForUserId ? { billedForUserId } : {}),
			});

			setStep("success");
			captureEvent("renewal_payment_completed", {
				subscription_id: subscription.id,
				cycle: selectedCycle,
			});
			void utils.invalidate();
			toast.success("Payment received. Your renewal is being applied.");
		} catch (error) {
			console.error("Renewal payment error:", error);
			if (dialogClosedRef.current) return;
			failRenewal(error instanceof Error ? error.message : "Renewal payment failed");
		}
	};

	/** Staff only: record a payment made outside M-Pesa prompts, then renew from that record. */
	const handleManualRenewal = async () => {
		const reference = manualTransactionRef.trim();
		if (!subscription || !selectedCycle || !reference) return;
		if (reference.length < 3) {
			toast.error("Reference must be at least 3 characters");
			return;
		}
		if (!renewalOrder) {
			toast.error("Invalid renewal price");
			return;
		}

		const billedForUserId = isAgencyUser && subscription.userId ? subscription.userId : undefined;
		const teamId = subscription.teamId || undefined;

		try {
			setErrorMessage(null);
			setProcessingMessage("Recording the payment...");
			setStep("processing");
			captureEvent("renewal_manual_payment_recorded", {
				subscription_id: subscription.id,
				method: "manual",
				amount: renewalOrder.totalIncVat,
			});

			let checkoutRequestId = reference;
			try {
				// Creates the successful payment record that the order is created from.
				const recorded = await recordManualPayment.mutateAsync({
					transactionReference: reference,
					amount: renewalOrder.totalIncVat,
					currency: renewalOrder.currency,
					gateway: "OTHER",
					accountReference: mpesaAccountReference || undefined,
					transactionDesc: `Renewal ${subscription.name || subscription.productName}`.slice(0, 200),
					...(teamId ? { teamId } : {}),
					...(billedForUserId ? { billedForUserId } : {}),
				});
				checkoutRequestId = recorded.checkoutRequestId;
			} catch (error) {
				// A retry after the payment was recorded but the order failed: reuse that record.
				const message = error instanceof Error ? error.message : "";
				if (!/already exists/i.test(message)) throw error;
			}

			setProcessingMessage("Applying the renewal...");
			await createFromPayment.mutateAsync({
				checkoutRequestId,
				items: renewalOrder.items,
				currency: renewalOrder.currency,
				...(teamId ? { teamId } : {}),
				...(billedForUserId ? { billedForUserId } : {}),
			});

			setStep("success");
			captureEvent("renewal_manual_payment_completed", {
				subscription_id: subscription.id,
				cycle: selectedCycle,
			});
			void utils.invalidate();
			toast.success("Payment recorded. The renewal is being applied.");
		} catch (error) {
			console.error("Manual renewal error:", error);
			failRenewal(error instanceof Error ? error.message : "Failed to record renewal");
		}
	};

	// JENGA PAYMENT GATEWAY - COMMENTED OUT (NOT STABLE YET)
	// const handleJengaPayment = async () => {
	// 	if (!subscription || !selectedCycle) return;

	// 	const validation = validateJengaCustomerForm(jengaCustomerForm);
	// 	if (!validation.valid) {
	// 		toast.error(validation.errors[0] || "Please fill in all required fields");
	// 		return;
	// 	}

	// 	const paymentAmount = Number.parseFloat(renewalPrice);
	// 	if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
	// 		toast.error("Invalid renewal price");
	// 		return;
	// 	}

	// 	try {
	// 		setStep("processing");
	// 		captureEvent("renewal_payment_initiated", {
	// 			subscription_id: subscription.id,
	// 			method: "jenga_card",
	// 			amount: paymentAmount,
	// 		});

	// 		const jengaResult = await jengaMutation.mutateAsync({
	// 			...jengaCustomerForm,
	// 			amount: paymentAmount.toString(),
	// 			currency: subscription.agreedCurrency || "KES",
	// 		});

	// 		if (!jengaResult.paymentFormUrl) {
	// 			throw new Error("Failed to generate payment form");
	// 		}

	// 		// Create renewal order first
	// 		await createFromPayment.mutateAsync({
	// 			checkoutRequestId: jengaResult.orderId,
	// 			items: [
	// 				{
	// 					productId: subscription.productId,
	// 					productPlanId: subscription.productPlanId || undefined,
	// 					billingCycle: selectedCycle,
	// 					itemPrice: renewalPrice,
	// 					itemSubtotal: renewalPrice,
	// 					description: "renewal",
	// 					metadata: {
	// 						existingSubscriptionId: subscription.id,
	// 						renewalBillingCycle: selectedCycle,
	// 						source: "manual-renewal-checkout",
	// 					},
	// 				},
	// 			],
	// 			currency: subscription.agreedCurrency || "KES",
	// 			teamId: subscription.teamId || undefined,
	// 			// For agency users: record order under subscription owner, not agency user
	// 			billedForUserId: isAgencyUser && subscription.userId ? subscription.userId : undefined,
	// 		});

	// 		// Submit to Jenga
	// 		await submitJengaPaymentForm(jengaResult.paymentFormUrl);

	// 		setStep("success");
	// 		captureEvent("renewal_payment_completed", {
	// 			subscription_id: subscription.id,
	// 			cycle: selectedCycle,
	// 		});

	// 		toast.success("Renewal successful! Your subscription has been extended.");
	// 	} catch (error) {
	// 		console.error("Renewal payment error:", error);
	// 		setStep("error");
	// 		toast.error(error instanceof Error ? error.message : "Renewal payment failed");
	// 	}
	// };

	if (!subscription) return null;

	const currency = subscription.agreedCurrency || "KES";

	return (
		<Dialog open={open} onOpenChange={handleClose}>
			<DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<RefreshCw className="h-5 w-5" />
						Renew Subscription
					</DialogTitle>
					<DialogDescription>
						Extend your subscription: {subscription.name || subscription.productName}
					</DialogDescription>
				</DialogHeader>

				<ScrollArea className="flex-1 pr-4">
					{step === "billing_cycle" && (
						<div className="space-y-6 py-4">
							<div className="rounded-lg border bg-muted/50 p-4 space-y-3">
								<div className="flex items-center justify-between">
									<span className="text-sm font-medium text-muted-foreground">
										Current Status
									</span>
									<Badge variant="destructive">Expired/Suspended</Badge>
								</div>
								<div className="flex items-center justify-between">
									<span className="text-sm font-medium text-muted-foreground">
										Current Expiry
									</span>
									<span className="text-sm font-medium">
										{subscription.expiryDate
											? new Date(subscription.expiryDate).toLocaleDateString()
											: "N/A"}
									</span>
								</div>
							</div>

							<div className="space-y-3">
								<Label htmlFor="billing-cycle">Select Billing Cycle</Label>
								<Select
									value={selectedCycle || undefined}
									onValueChange={handleCycleChange}
								>
									<SelectTrigger id="billing-cycle">
										<SelectValue placeholder="Choose billing cycle" />
									</SelectTrigger>
									<SelectContent>
										{availableCycles.map((cycle) => (
											<SelectItem key={cycle} value={cycle}>
												{formatBillingCycleLabel(cycle)}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{selectedCycle && (
								<>
									<Separator />
									<div className="space-y-3 rounded-lg border bg-primary/5 p-4">
										<div className="flex items-center justify-between">
											<span className="text-sm font-medium">Renewal Price</span>
											<span className="text-lg font-bold">
												{formatRenewalPrice(renewalPrice, currency)}
											</span>
										</div>
										<div className="flex items-center justify-between">
											<span className="text-sm font-medium text-muted-foreground">
												Billing Cycle
											</span>
											<span className="text-sm font-medium">
												{formatBillingCycleLabel(selectedCycle)}
											</span>
										</div>
										<div className="flex items-center justify-between">
											<span className="text-sm font-medium text-muted-foreground">
												New Expiry Date
											</span>
											<span className="text-sm font-bold text-green-600">
												{nextExpiry ? nextExpiry.toLocaleDateString() : "N/A"}
											</span>
										</div>
									</div>

									<div className="rounded-lg bg-muted/50 p-3">
										<p className="text-xs text-muted-foreground">
											<strong>Note:</strong> Price includes VAT (16%). Your subscription will
											be extended from today for the selected billing period.
										</p>
									</div>
								</>
							)}
						</div>
					)}

					{step === "payment" && (
						<div className="space-y-6 py-4">
							<div className="rounded-lg border bg-muted/50 p-4 space-y-2">
								<div className="flex items-center justify-between">
									<span className="text-sm font-medium text-muted-foreground">Amount Due</span>
									<span className="text-xl font-bold">
										{formatRenewalPrice(chargeAmount, currency)}
									</span>
								</div>
								<div className="flex items-center justify-between">
									<span className="text-sm text-muted-foreground">New Expiry</span>
									<span className="text-sm font-medium text-green-600">
										{nextExpiry ? nextExpiry.toLocaleDateString() : "N/A"}
									</span>
								</div>
							</div>

							<Separator />

							<div className="space-y-4">
								<Label>Payment Method</Label>
								<PaymentMethodAccordion
									value={paymentMethod}
									onValueChange={(value) => {
										if (typeof value === "string") setPaymentMethod(value);
									}}
								>
									<PaymentMethodOption 
										value="mpesa"
										variant="mpesa"
										trigger={
											<PaymentMethodTrigger
												variant="mpesa"
												icon={<img src="/mpesa.png" alt="M-Pesa" className="h-full w-full object-contain" />}
												title="M-Pesa"
												description="Pay instantly from your phone - secured by Nisc Cloud"
											/>
										}
									>
										<PaymentMethodContent>
											{(initiateMpesa.isPending || createFromPayment.isPending) ? (
												<div className="py-8 flex flex-col items-center">
													<Spinner variant="ellipsis" size={48} className="mb-4 text-primary" />
													<p className="text-sm font-medium">
														{initiateMpesa.isPending ? "Sending payment request..." : "Processing renewal..."}
													</p>
												</div>
											) : (
												<div className="space-y-4">
													<MpesaPaymentFields
														currency={subscription?.agreedCurrency || "KES"}
														canEditPaymentDetails={isAgencyUser}
														phoneNumber={mpesaPhoneNumber}
														onPhoneNumberChange={(e) => setMpesaPhoneNumber(e.target.value)}
														amount={chargeAmount}
														onAmountChange={() => {}}
														amountHelperText={`Renewal total: ${formatRenewalPrice(chargeAmount, currency)}`}
														accountReference={mpesaAccountReference}
														onAccountReferenceChange={(e) => setMpesaAccountReference(e.target.value)}
														accountRefHelperText={`Reference (${mpesaAccountReference.length}/12)`}
														idPrefix="renewal-mpesa"
													/>
													<div className="flex justify-end pt-1">
														<MpesaPayButton
															onClick={handleMpesaPayment}
															disabled={
																initiateMpesa.isPending ||
																createFromPayment.isPending ||
																!mpesaPhoneNumber.trim() ||
																!validateMpesaAccountReference(mpesaAccountReference)
															}
														>
															{initiateMpesa.isPending || createFromPayment.isPending
																? "Processing..."
																: "Pay with M-Pesa"}
														</MpesaPayButton>
													</div>
												</div>
											)}
										</PaymentMethodContent>
									</PaymentMethodOption>

									{/* JENGA PAYMENT GATEWAY - COMMENTED OUT (NOT STABLE YET) */}
									{/* <PaymentMethodOption value="jenga_card">
										<PaymentMethodTrigger value="jenga_card" method="Credit/Debit Card" />
										<PaymentMethodContent>
											<JengaCardPaymentFields
												formState={jengaCustomerForm}
												onFormChange={setJengaCustomerForm}
											/>
										</PaymentMethodContent>
									</PaymentMethodOption> */}

									{isAgencyUser ? (
										<PaymentMethodOption
											value="manual"
											trigger={
												<PaymentMethodTrigger
													icon={<Receipt className="size-7 text-foreground" />}
													title="Record payment reference"
													description="M-Pesa receipt, bank transfer, or other external payment"
												/>
											}
										>
											<PaymentMethodContent>
												<div className="space-y-4">
													<p className="text-xs text-muted-foreground">
														Enter the transaction reference from the payment provider. This creates a successful
														payment record and completes the renewal (same as a confirmed M-Pesa payment).
													</p>
													<div className="space-y-2">
														<label className="text-sm font-medium">
															Transaction reference <span className="text-destructive">*</span>
														</label>
														<Input
															placeholder="e.g. SH12345678 or bank transfer ref"
															value={manualTransactionRef}
															onChange={(e) => setManualTransactionRef(e.target.value)}
															maxLength={64}
														/>
														<p className="text-xs text-muted-foreground">
															Must be unique. Used as the payment checkout ID for this renewal.
														</p>
													</div>
													<MpesaPaymentFields
														showPhone={false}
														currency={subscription?.agreedCurrency || "KES"}
														canEditPaymentDetails={isAgencyUser}
														phoneNumber=""
														onPhoneNumberChange={() => {}}
														amount={chargeAmount}
														onAmountChange={() => {}}
														amountHelperText={`Renewal total: ${formatRenewalPrice(chargeAmount, currency)}`}
														accountReference={mpesaAccountReference}
														onAccountReferenceChange={(e) => setMpesaAccountReference(e.target.value)}
														idPrefix="renewal-manual"
													/>
													<div className="flex justify-end pt-1">
														<Button
															onClick={handleManualRenewal}
															disabled={
																createFromPayment.isPending ||
																!manualTransactionRef.trim()
															}
														>
															{createFromPayment.isPending
																? "Processing…"
																: "Record payment & complete renewal"}
														</Button>
													</div>
												</div>
											</PaymentMethodContent>
										</PaymentMethodOption>
									) : null}
								</PaymentMethodAccordion>
							</div>
						</div>
					)}

					{step === "processing" && (
						<div className="flex flex-col items-center justify-center py-12 space-y-4">
							<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
							<p className="text-sm text-muted-foreground text-center max-w-md" role="status" aria-live="polite">
								{processingMessage}
							</p>
						</div>
					)}

					{step === "success" && (
						<div className="flex flex-col items-center justify-center py-12 space-y-4">
							<div className="rounded-full bg-green-100 p-3">
								<Receipt className="h-8 w-8 text-green-600" />
							</div>
							<h3 className="text-lg font-semibold">Payment received</h3>
							<p className="text-sm text-muted-foreground text-center max-w-md">
								We have received your payment and are applying the renewal. The new expiry date should be{" "}
								<strong>{nextExpiry ? nextExpiry.toLocaleDateString() : "updated"}</strong> within a few
								minutes. If the old date still shows after that, contact support.
							</p>
						</div>
					)}

					{step === "error" && (
						<div className="flex flex-col items-center justify-center py-12 space-y-4">
							<div className="rounded-full bg-red-100 p-3">
								<Receipt className="h-8 w-8 text-red-600" />
							</div>
							<h3 className="text-lg font-semibold">Renewal Failed</h3>
							<p className="text-sm text-muted-foreground text-center max-w-md">
								{errorMessage ?? "We couldn't process your renewal. Please try again or contact support."}
							</p>
						</div>
					)}
				</ScrollArea>

				<DialogFooter>
					{step === "billing_cycle" && (
						<>
							<Button variant="outline" onClick={handleClose}>
								Cancel
							</Button>
							<Button onClick={handleContinueToPayment} disabled={!selectedCycle}>
								Continue to Payment
							</Button>
						</>
					)}

					{step === "payment" && (
						<Button variant="outline" onClick={() => setStep("billing_cycle")}>
							Back
						</Button>
					)}

					{(step === "success" || step === "error") && (
						<Button onClick={handleClose}>Close</Button>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
