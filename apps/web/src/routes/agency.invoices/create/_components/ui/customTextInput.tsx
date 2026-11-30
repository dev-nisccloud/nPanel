"use client";

import { Input } from "@/routes/agency.invoices/create/_components/ui/input";
import { Controller } from "react-hook-form";
import { useFieldLocked } from "@/routes/agency.sales.service-orders/create/field-access";

type CustomInputProps = {
	label?: string;
	placeholder: string;
	variableName: string;
	disabled?: boolean;
	readOnly?: boolean;
};

const CustomTextInput = ({
	label,
	placeholder,
	variableName,
	disabled,
	readOnly,
}: CustomInputProps) => {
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
				disabled={disabled || locked}
				readOnly={readOnly || locked}
				onChange={(event) => {
					onChange(event.target.value);
				}}
			/>
		)}
	/>
	);
};

export default CustomTextInput;

