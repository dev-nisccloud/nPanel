"use client";

import { Input } from "@/routes/agency.invoices/create/_components/ui/input";
import { Controller } from "react-hook-form";
import { useFieldLocked } from "@/routes/agency.sales.service-orders/create/field-access";

type CustomNumberProps = {
	label?: string;
	placeholder: string;
	variableName: string;
};

export const CustomNumberInput = ({
	label,
	placeholder,
	variableName,
}: CustomNumberProps) => {
	const locked = useFieldLocked(variableName);
	return (
	<Controller
		name={variableName}
		defaultValue=""
		render={({ field: { onChange, value } }) => (
			<Input
				label={label}
				placeholder={placeholder}
				value={value ?? ""}
				type="text"
				pattern="[0-9]*"
				readOnly={locked}
				disabled={locked}
				onChange={(event) => {
					const updatedValue = event.target.value;
					onChange(updatedValue);
				}}
			/>
		)}
	/>
	);
};

export default CustomNumberInput;

