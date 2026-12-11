import type { ReactNode } from "react";
import { Button } from "./button";

/** Submit control used by the invoice editor. */
export function SubmitButton({
	isSubmitting = false,
	disabled = false,
	children,
}: {
	isSubmitting?: boolean;
	disabled?: boolean;
	children?: ReactNode;
}) {
	return (
		<Button type="submit" disabled={disabled || isSubmitting}>
			{children}
		</Button>
	);
}
