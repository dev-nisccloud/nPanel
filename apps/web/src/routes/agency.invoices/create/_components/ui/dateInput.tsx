"use client";

import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { useState } from "react";
import { Controller } from "react-hook-form";
import { useFieldLocked } from "@/routes/agency.sales.service-orders/create/field-access";

type CustomNumberProps = {
	label: string;
	variableName: string;
};

const DateInput = ({ label, variableName }: CustomNumberProps) => {
	const [open, setOpen] = useState(false);
	const locked = useFieldLocked(variableName);

	return (
		<Controller
			name={variableName}
			defaultValue=""
			render={({ field: { onChange, value } }) => {
				const dateValue =
					value && typeof value === "string" ? new Date(value) : (value as Date | undefined);

				return (
					<div className="flex group items-center  relative h-[52px]">
						<Popover onOpenChange={(next) => !locked && setOpen(next)} open={locked ? false : open}>
							<PopoverTrigger asChild className="w-full">
								<button
									type="button"
									disabled={locked}
									className="flex gap-2 items-center justify-between w-full disabled:cursor-not-allowed disabled:opacity-70"
								>
									<label
										htmlFor={label}
										className="block text-sm font-medium leading-6 text-gray-900 whitespace-nowrap"
									>
										{label}
									</label>
									<div className="flex gap-2 items-center text-sm">
										{dateValue ? format(dateValue, "PPP") : <span>Pick a date</span>}
										<CalendarIcon className="h-4 w-4" />
									</div>
								</button>
							</PopoverTrigger>
							<PopoverContent className="w-auto p-0 mt-3" align="end">
								<Calendar
									mode="single"
									selected={dateValue}
									onSelect={(day: Date | undefined) => {
										if (day) {
											onChange(day.toISOString());
										}
									}}
									initialFocus
								/>
							</PopoverContent>
						</Popover>
						<div
							className={`absolute border-dashed inset-x-0 bottom-0 border-t border-gray-300  group-focus:border-t ${
								open ? "border-orange-500" : "group-hover:border-neutral-400"
							}`}
							aria-hidden="true"
						/>
					</div>
				);
			}}
		/>
	);
};

export default DateInput;
