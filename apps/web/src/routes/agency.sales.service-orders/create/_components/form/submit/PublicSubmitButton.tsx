"use client";

import { Button } from "@/components/ui/button";
import { CheckCircle2, LoaderIcon, Save } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/utils/trpc";
import { toast } from "@/components/ui/sonner";
import { useData } from "@/routes/agency.sales.service-orders/create/hooks/useData";
import { useFieldAccess } from "@/routes/agency.sales.service-orders/create/field-access";
import { buildServiceOrderInput } from "./saveOrder";

export const PublicSubmitButton = ({ token }: { token: string }) => {
	const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
	const data = useData();
	const access = useFieldAccess();
	const save = trpc.salesServiceOrders.updateByToken.useMutation();

	if (access.editable.size === 0) {
		return (
			<div className="flex min-h-[calc(100vh-280px)] flex-col items-center justify-center text-center">
				<div className="flex max-w-md flex-col items-center">
					<h2 className="text-2xl font-semibold tracking-tight">This service order is ready to review</h2>
					<p className="pt-2 text-sm text-muted-foreground">
						You can read every section. Nothing on this link is open for changes.
					</p>
				</div>
			</div>
		);
	}

	const handleSubmit = async () => {
		try {
			setStatus("saving");
			const payload = buildServiceOrderInput(data);
			const { status: _status, orderNumber: _orderNumber, linkedUserId: _linked, ...rest } = payload;
			await save.mutateAsync({ token, ...rest });
			toast.success("Service order saved");
			setStatus("saved");
		} catch (error) {
			setStatus("idle");
			toast.error("Could not save the service order", {
				description: error instanceof Error ? error.message : "Try again.",
			});
		}
	};

	return (
		<div className="flex min-h-[calc(100vh-280px)] flex-col items-center justify-center text-center">
			<div className="flex max-w-md flex-col items-center">
				<h2 className="text-2xl font-semibold tracking-tight">Save your details</h2>
				<p className="pb-6 pt-2 text-sm text-muted-foreground">
					Only the fields left open on this link are saved. Everything else stays as Nisc Cloud sent it.
				</p>
				<Button className="min-h-11" disabled={status !== "idle"} onClick={handleSubmit} type="button">
					{status === "idle" && (
						<>
							<Save /> Save service order
						</>
					)}
					{status === "saving" && (
						<>
							<LoaderIcon className="animate-spin" /> Saving...
						</>
					)}
					{status === "saved" && (
						<>
							<CheckCircle2 /> Service order saved
						</>
					)}
				</Button>
			</div>
		</div>
	);
};
