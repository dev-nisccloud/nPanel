"use client";

import { useEffect } from "react";
import { useParams } from "react-router";
import { FormProvider, useForm } from "react-hook-form";
import { trpc } from "@/utils/trpc";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import { ServiceOrderContent } from "./agency.sales.service-orders/create/_components/service-order-content";
import { serviceOrderFormDefaults } from "./agency.sales.service-orders/create/defaults";
import { orderToFormValues } from "./agency.sales.service-orders/create/mapOrder";
import { FieldAccessProvider } from "./agency.sales.service-orders/create/field-access";
import type { ServiceOrderDetail } from "@npanel/api/routers/sales-service-orders/schemas";

export default function PublicServiceOrderPage() {
	const { token = "" } = useParams();
	const order = trpc.salesServiceOrders.getByToken.useQuery({ token }, { enabled: !!token, retry: false });
	const form = useForm({ defaultValues: serviceOrderFormDefaults });

	useEffect(() => {
		if (order.data) form.reset(orderToFormValues(order.data as ServiceOrderDetail));
	}, [order.data, form]);

	if (order.isLoading) {
		return (
			<div className="flex min-h-screen items-center justify-center">
				<Spinner className="h-8 w-8" />
			</div>
		);
	}

	if (order.error || !order.data) {
		return (
			<div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
				<h1 className="text-2xl font-semibold tracking-tight">This link is not open</h1>
				<p className="pt-2 text-sm text-muted-foreground">
					{order.error?.message || "Ask Nisc Cloud for a new link."}
				</p>
			</div>
		);
	}

	return (
		<FieldAccessProvider mode="public" editable={order.data.editableFields}>
			<div className="min-h-screen bg-background px-4 py-8 md:px-8">
				<div className="mx-auto max-w-6xl">
					<FormProvider {...form}>
						<ServiceOrderContent mode="public" publicToken={token} />
					</FormProvider>
				</div>
			</div>
		</FieldAccessProvider>
	);
}
