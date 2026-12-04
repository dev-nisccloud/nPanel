/**
 * Auto-create invoice for a Nisc order before provisioning (team billing or user profile).
 * Used by the process-nisc-order worker via nisc-order-invoice-delivery.
 */
import * as crypto from "crypto";
import { and, eq, sql } from "@npanel/db";
import { isTeamBillingComplete } from "../schemas/team-billing";
import { db } from "@npanel/db";
import { invoice, invoiceActivityLog, invoiceCounter, invoiceLineItem, invoiceTransaction, } from "@npanel/db/schema/invoicing";
import { niscOrder } from "@npanel/db/schema/nisc-orders";
import { paymentTransaction } from "@npanel/db/schema/payment-transactions";
import { buildNiscOrderInvoiceLineItemCopy, resolveHostingServiceLabel } from "./nisc-order-invoice-line-items";
import { buildHivelocityCollapsedInvoiceLineCopy, isHivelocityOrderItem, } from "./hivelocity-billing-utils";
import { buildInvoiceKraInsertFields } from "./invoice-kra-db-fields";
import { NISC_ORDER_VAT_PERCENTAGE } from "./nisc-order-tax";
import { computeTaxTotals } from "./tax-policy";
import { buildDomainBundleInvoiceLineDescription, buildDomainBundleInvoiceLineName, buildDomainBundleKraItemName, groupDomainBundleItemsForInvoice, } from "./domain-bundle-order";
import { buildNiscInvoiceLineMetadata } from "./invoice-kra-mapper";
import { COMPANY_LOGO_URL } from "./company-branding";
import { invoicePaymentMethodFromGateway, mapGatewayPaymentToInvoiceTransaction } from "./invoice-payment-method";
import { computeInvoicePaymentState, parseInvoiceMoney } from "./invoice-payment-state";
export const NISC_INVOICE_FROM_DETAILS = {
    name: "Nisc Cloud Limited",
    email: "accounts@nisccloud.com",
    address: "P.O BOX 21615 - 00505",
    city: "Nairobi",
    country: "Kenya",
    taxId: "P052377334H",
    logoUrl: COMPANY_LOGO_URL,
};
export const NISC_INVOICE_BANK_PAYMENT_DETAILS = {
    paymentMethod: "BANK_TRANSFER",
    method: "BANK_TRANSFER",
    bankName: "Absa Bank Plc",
    branchName: "Hurlingham",
    branchCode: "045",
    accountNumber: "2052676528",
    accountName: "Nisc Cloud Limited",
    swiftCode: "BARCKENX",
};
export function paymentDetailsForPaidOrder(gateway) {
    const method = invoicePaymentMethodFromGateway(gateway);
    if (method === "MPESA") {
        return { paymentMethod: "MPESA", method: "MPESA" };
    }
    if (method === "CARD") {
        return { paymentMethod: "CARD", method: "CARD" };
    }
    if (method === "OTHER") {
        return { paymentMethod: "OTHER", method: "OTHER" };
    }
    // Unpaid / unknown: keep bank instructions for settlement.
    return { ...NISC_INVOICE_BANK_PAYMENT_DETAILS };
}
const TAX_PERCENTAGE = NISC_ORDER_VAT_PERCENTAGE;
export { isTeamBillingComplete };
function resolveOrderItemProductId(item) {
    return item.productId?.trim() || item.product.id?.trim() || null;
}
export async function createInvoiceForNiscOrder(_prisma, order, billing, createdBy, options) {
    const now = new Date();
    const issueDate = now;
    const subtotalNum = order.orderItems.reduce((sum, i) => sum + parseFloat(i.itemSubtotal || "0"), 0);
    const currency = order.currency || "KES";
    const [orderPayment] = await db
        .select({
        paymentTransactionId: niscOrder.paymentTransactionId,
        sourceSubtotal: niscOrder.sourceSubtotal,
        sourceTotal: niscOrder.sourceTotal,
        sourceCurrency: niscOrder.sourceCurrency,
        fxRate: niscOrder.fxRate,
        fxProvider: niscOrder.fxProvider,
        fxTimestamp: niscOrder.fxTimestamp,
        billingCountry: niscOrder.billingCountry,
        ipCountry: niscOrder.ipCountry,
        paymentCountry: niscOrder.paymentCountry,
        taxPolicyId: niscOrder.taxPolicyId,
        taxRate: niscOrder.taxRate,
        taxEvidence: niscOrder.taxEvidence,
    })
        .from(niscOrder)
        .where(eq(niscOrder.id, order.id))
        .limit(1);
    const effectiveTaxRate = Number(orderPayment?.taxRate ?? TAX_PERCENTAGE / 100);
    const taxTotals = computeTaxTotals(subtotalNum, effectiveTaxRate, currency);
    const subtotal = taxTotals.subtotal.toFixed(2);
    const tax = taxTotals.taxAmount.toFixed(2);
    const totalNum = taxTotals.total;
    const total = totalNum.toFixed(2);
    const paymentTxId = orderPayment?.paymentTransactionId?.trim() || null;
    let paymentRow = null;
    if (paymentTxId) {
        const [pt] = await db
            .select()
            .from(paymentTransaction)
            .where(eq(paymentTransaction.id, paymentTxId))
            .limit(1);
        paymentRow = pt ?? null;
    }
    const paidNum = paymentRow
        ? parseInvoiceMoney(paymentRow.paidAmount || paymentRow.amount)
        : 0;
    const paymentState = computeInvoicePaymentState({
        amount: totalNum,
        amountPaid: paidNum,
        status: "SENT",
    });
    const fullyPaid = paymentState.fullyPaid;
    const invoiceStatus = paymentState.status;
    const dueDate = fullyPaid ? null : new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const customerDetails = {
        name: billing.legalName,
        email: billing.billingEmail,
        phone: billing.billingPhone ?? null,
        address: billing.addressLine1,
        addressLine2: billing.addressLine2 ?? null,
        city: billing.city,
        state: billing.state ?? null,
        zip: billing.postalCode ?? null,
        country: billing.country,
        taxId: billing.taxId ?? null,
    };
    const paymentDetails = paymentDetailsForPaidOrder(options?.paymentGateway);
    const newInvoiceId = crypto.randomUUID();
    const token = crypto.randomUUID();
    const generatedInvoiceNumber = await db.transaction(async (tx) => {
        const [counter] = await tx
            .insert(invoiceCounter)
            .values({ id: "invoice-counter", lastNumber: 1 })
            .onConflictDoUpdate({
            target: invoiceCounter.id,
            set: { lastNumber: sql `${invoiceCounter.lastNumber} + 1` },
        })
            .returning({ lastNumber: invoiceCounter.lastNumber });
        const n = counter?.lastNumber ?? 1;
        return `INV-${n.toString().padStart(4, "0")}`;
    });
    await db.insert(invoice).values({
        id: newInvoiceId,
        token,
        teamId: order.teamId,
        customerName: billing.legalName,
        customerEmail: billing.billingEmail,
        invoiceNumber: generatedInvoiceNumber,
        status: invoiceStatus,
        amount: total,
        subtotal,
        tax,
        taxPercentage: Number(orderPayment?.taxRate ?? TAX_PERCENTAGE / 100) * 100,
        currency,
        sourceSubtotal: orderPayment?.sourceSubtotal ?? subtotal,
        sourceAmount: orderPayment?.sourceTotal ?? total,
        sourceCurrency: orderPayment?.sourceCurrency ?? currency,
        fxRate: orderPayment?.fxRate ?? "1",
        fxProvider: orderPayment?.fxProvider ?? "IDENTITY",
        fxTimestamp: orderPayment?.fxTimestamp ?? issueDate,
        kesFiscalAmount: orderPayment?.sourceCurrency === "KES"
            ? (orderPayment.sourceTotal ?? total)
            : currency === "KES"
                ? total
                : null,
        billingCountry: orderPayment?.billingCountry,
        ipCountry: orderPayment?.ipCountry,
        paymentCountry: orderPayment?.paymentCountry,
        taxPolicyId: orderPayment?.taxPolicyId,
        taxEvidence: orderPayment?.taxEvidence,
        issueDate,
        dueDate,
        paidAt: fullyPaid ? now : null,
        amountPaid: paymentState.amountPaid,
        amountRemaining: paymentState.amountRemaining,
        creditBalance: paymentState.creditBalance,
        fromDetails: NISC_INVOICE_FROM_DETAILS,
        customerDetails,
        paymentDetails,
        template: { logoUrl: COMPANY_LOGO_URL },
        createdBy,
        updatedBy: createdBy,
        createdAt: now,
        updatedAt: now,
        ...buildInvoiceKraInsertFields(),
    });
    const subscriptionDate = order.createdAt ?? now;
    const lineItems = [];
    let position = 0;
    const { bundleGroups, nonBundleItems } = groupDomainBundleItemsForInvoice(order.orderItems);
    for (const group of bundleGroups) {
        const lead = group.leadItem;
        const { description: subscriptionPeriod } = buildNiscOrderInvoiceLineItemCopy({
            ...lead,
            product: {
                name: lead.product.name,
                serviceType: lead.product.serviceType ?? null,
            },
        }, subscriptionDate);
        const bundleSubtotal = parseFloat(lead.itemSubtotal || "0") > 0
            ? lead.itemSubtotal
            : String(group.bundlePrice);
        const bundleMeta = buildNiscInvoiceLineMetadata({
            productId: resolveOrderItemProductId(lead) ?? "",
            serviceType: lead.product.serviceType,
            kraItemNm: buildDomainBundleKraItemName(group.domains),
            isDomainBundle: true,
            bundleDomains: group.domains,
        });
        lineItems.push({
            id: crypto.randomUUID(),
            invoiceId: newInvoiceId,
            position: position++,
            name: buildDomainBundleInvoiceLineName(group.domains),
            description: buildDomainBundleInvoiceLineDescription(group.domains, subscriptionPeriod),
            quantity: 1,
            price: bundleSubtotal,
            total: bundleSubtotal,
            ...(bundleMeta ? { metadata: bundleMeta } : {}),
        });
    }
    for (const item of nonBundleItems) {
        if (isHivelocityOrderItem(item)) {
            const { name, description } = buildHivelocityCollapsedInvoiceLineCopy({
                product: {
                    name: item.product.name,
                    serviceType: item.product.serviceType ?? null,
                },
                metadata: item.metadata,
                billingCycle: item.billingCycle,
                subscriptionStart: subscriptionDate,
            });
            const hivelocityMeta = buildNiscInvoiceLineMetadata({
                productId: resolveOrderItemProductId(item) ?? "",
                serviceType: item.product.serviceType,
                kraItemNm: resolveHostingServiceLabel(item.product.serviceType, item.product.name),
            });
            lineItems.push({
                id: crypto.randomUUID(),
                invoiceId: newInvoiceId,
                position: position++,
                name,
                description,
                quantity: 1,
                price: item.itemSubtotal,
                total: item.itemSubtotal,
                ...(hivelocityMeta ? { metadata: hivelocityMeta } : {}),
            });
            continue;
        }
        const { name, description } = buildNiscOrderInvoiceLineItemCopy({
            ...item,
            product: {
                name: item.product.name,
                serviceType: item.product.serviceType ?? null,
            },
        }, subscriptionDate);
        const lineMeta = buildNiscInvoiceLineMetadata({
            productId: resolveOrderItemProductId(item) ?? "",
            serviceType: item.product.serviceType,
        });
        lineItems.push({
            id: crypto.randomUUID(),
            invoiceId: newInvoiceId,
            position: position++,
            name,
            description,
            quantity: 1,
            price: item.itemPrice,
            total: item.itemSubtotal,
            ...(lineMeta ? { metadata: lineMeta } : {}),
        });
    }
    for (const item of lineItems) {
        await db.insert(invoiceLineItem).values({
            id: item.id,
            invoiceId: item.invoiceId,
            position: item.position,
            name: item.name,
            description: item.description ?? null,
            quantity: item.quantity,
            price: item.price,
            total: item.total,
            metadata: item.metadata ?? null,
            createdAt: now,
            updatedAt: now,
        });
    }
    await db.insert(invoiceActivityLog).values({
        id: crypto.randomUUID(),
        invoiceId: newInvoiceId,
        userId: createdBy,
        action: "CREATE",
        description: fullyPaid
            ? "Auto-generated invoice from Nisc order (paid in full)"
            : paymentState.paid > 0
                ? `Auto-generated invoice from Nisc order (partial payment ${currency} ${paymentState.amountPaid})`
                : "Auto-generated invoice from Nisc order",
        metadata: { niscOrderId: order.id, orderNumber: order.orderNumber },
        createdAt: now,
    });
    if (paymentRow) {
        const mapped = mapGatewayPaymentToInvoiceTransaction(newInvoiceId, paymentRow);
        await db.insert(invoiceTransaction).values({
            id: crypto.randomUUID(),
            invoiceId: mapped.invoiceId,
            reference: mapped.reference,
            providerReference: mapped.providerReference,
            status: mapped.status,
            method: mapped.method,
            amount: mapped.amount,
            currency: mapped.currency,
            paidAt: mapped.paidAt,
            notes: mapped.notes,
            recordedBy: mapped.recordedBy,
            createdAt: mapped.createdAt,
            updatedAt: mapped.updatedAt,
        });
    }
    const claimed = await db
        .update(niscOrder)
        .set({
        invoiceId: newInvoiceId,
        invoiceNumber: generatedInvoiceNumber,
        updatedAt: now,
    })
        .where(and(eq(niscOrder.id, order.id), sql `${niscOrder.invoiceId} IS NULL`))
        .returning({ id: niscOrder.id });
    if (!claimed[0]) {
        // Another worker linked an invoice  delete the orphan we created, return the existing one.
        await db.delete(invoiceActivityLog).where(eq(invoiceActivityLog.invoiceId, newInvoiceId));
        await db.delete(invoiceTransaction).where(eq(invoiceTransaction.invoiceId, newInvoiceId));
        await db.delete(invoiceLineItem).where(eq(invoiceLineItem.invoiceId, newInvoiceId));
        await db.delete(invoice).where(eq(invoice.id, newInvoiceId));
        const [current] = await db
            .select({
            invoiceId: niscOrder.invoiceId,
            invoiceNumber: niscOrder.invoiceNumber,
        })
            .from(niscOrder)
            .where(eq(niscOrder.id, order.id))
            .limit(1);
        if (current?.invoiceId && current.invoiceNumber) {
            return { invoiceId: current.invoiceId, invoiceNumber: current.invoiceNumber };
        }
    }
    return { invoiceId: newInvoiceId, invoiceNumber: generatedInvoiceNumber };
}
