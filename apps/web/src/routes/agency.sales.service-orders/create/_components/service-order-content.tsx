"use client";

import { useFormContext } from "react-hook-form";
import { UserInputForm } from "./form/userInputForm";
import { ServiceOrderFormSteps } from "./form/step/serviceOrderSteps";
import { ServiceOrderPreviewDetails } from "./form/previewDetails";
import { useData } from "../hooks/useData";
import { useFieldAccess } from "../field-access";

export const ServiceOrderContent = ({
	mode = "create",
	orderId,
	publicToken,
}: {
	mode?: "create" | "edit" | "public";
	orderId?: string;
	publicToken?: string;
} = {}) => {
	const form = useFormContext();
	const data = useData();
	const access = useFieldAccess();
	const step = form.watch("step");

	const handleStepClick = (newStep: string) => {
		form.setValue("step", newStep);
	};

	return (
		<div className="@container/main flex flex-col gap-4 md:gap-6">
			<div className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">
					{mode === "public" ? "Service order" : mode === "edit" ? "Edit Service Order" : "Create Service Order"}
				</h1>
				<p className="text-muted-foreground">
					{mode === "public"
						? access.editable.size > 0
							? "Fill in the open fields, then save. Locked fields stay as they were sent."
							: "Review this service order. The fields are locked."
						: mode === "edit"
							? "Update service order details. The order number cannot be changed."
							: "Create a service order with manual client details."}
				</p>
			</div>
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<div className="flex flex-col gap-6">
					<UserInputForm mode={mode} orderId={orderId} publicToken={publicToken} />
					{step !== "5" && <ServiceOrderFormSteps />}
				</div>
				<div className="hidden lg:block sticky top-6 h-fit">
					<ServiceOrderPreviewDetails {...data} onClick={handleStepClick} />
				</div>
			</div>
		</div>
	);
};
