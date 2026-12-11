"use client";

import * as React from "react";
import { SERVICE_ORDER_PUBLIC_FIELD_GROUPS } from "@npanel/api/routers/sales-service-orders/public-fields";
import { trpc } from "@/utils/trpc";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

export function ShareServiceOrderDialog({
	open,
	onOpenChange,
	serviceOrderId,
	token,
	enabled,
	fields,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	serviceOrderId: string;
	token: string;
	enabled: boolean;
	fields: readonly string[];
}) {
	const utils = trpc.useUtils();
	const [linkOpen, setLinkOpen] = React.useState(enabled);
	const [selected, setSelected] = React.useState<string[]>([...fields]);
	const save = trpc.salesServiceOrders.updatePublicShare.useMutation();

	React.useEffect(() => {
		if (!open) return;
		setLinkOpen(enabled);
		setSelected([...fields]);
	}, [open, enabled, fields]);

	const link = typeof window === "undefined" ? "" : `${window.location.origin}/service-order/${token}`;

	const toggleField = (key: string, on: boolean) => {
		setSelected((current) => (on ? [...new Set([...current, key])] : current.filter((item) => item !== key)));
	};

	const copyLink = async () => {
		if (!enabled || !link) return;
		try {
			await navigator.clipboard.writeText(link);
			toast.success("Link copied");
		} catch (error) {
			toast.error("Could not copy the link", {
				description: error instanceof Error ? error.message : "Try again.",
			});
		}
	};

	const handleSave = async () => {
		try {
			await save.mutateAsync({ id: serviceOrderId, enabled: linkOpen, fields: selected });
			await utils.salesServiceOrders.getById.invalidate({ id: serviceOrderId });
			toast.success(linkOpen ? "Public link saved" : "Public link closed");
			onOpenChange(false);
		} catch (error) {
			toast.error("Could not save the public link", {
				description: error instanceof Error ? error.message : "Try again.",
			});
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Share service order</DialogTitle>
					<DialogDescription>
						The customer opens the same service order without signing in. They can change only the fields you turn on.
					</DialogDescription>
				</DialogHeader>
				<div className="flex items-center gap-2">
					<Input
						readOnly
						value={link}
						disabled={!enabled}
						aria-label="Public link"
						className="h-11 min-h-11"
					/>
					<Button
						type="button"
						variant="outline"
						className="min-h-11 shrink-0"
						disabled={!enabled || !link}
						onClick={copyLink}
					>
						Copy
					</Button>
				</div>
				<div className="flex items-center justify-between gap-4 py-1">
					<div>
						<p className="text-sm font-medium">Link is open</p>
						<p className="text-xs text-muted-foreground">Turn this off to stop the link from opening.</p>
					</div>
					<Switch checked={linkOpen} onCheckedChange={setLinkOpen} aria-label="Link is open" />
				</div>
				<div className="max-h-[50vh] space-y-5 overflow-y-auto pr-1">
					{SERVICE_ORDER_PUBLIC_FIELD_GROUPS.map((group) => (
						<div key={group.id} className="space-y-1">
							<p className="text-sm font-medium">{group.label}</p>
							{group.fields.map((field) => (
								<label key={field.key} className="flex min-h-11 items-center justify-between gap-4">
									<span className="text-sm">{field.label}</span>
									<Switch
										checked={selected.includes(field.key)}
										onCheckedChange={(on) => toggleField(field.key, on)}
										disabled={!linkOpen}
										aria-label={field.label}
									/>
								</label>
							))}
						</div>
					))}
				</div>
				<DialogFooter>
					<Button className="min-h-11" type="button" disabled={save.isPending} onClick={handleSave}>
						{linkOpen ? "Save" : "Close link"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
