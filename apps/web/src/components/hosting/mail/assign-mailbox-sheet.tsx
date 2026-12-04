"use client";

import * as React from "react";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { trpc } from "@/utils/trpc";

type Grants = {
	password: boolean;
	forwarding: boolean;
	autoresponder: boolean;
	quota: boolean;
	outgoing: boolean;
	aliases: boolean;
	antivirus: boolean;
	description: boolean;
	mailbox: boolean;
};

const EMPTY_GRANTS: Grants = {
	password: false,
	forwarding: false,
	autoresponder: false,
	quota: false,
	outgoing: false,
	aliases: false,
	antivirus: false,
	description: false,
	mailbox: false,
};

interface AssignMailboxSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	siteId: number;
	domainName: string;
	mailName: string;
	teamId?: string;
}

export function AssignMailboxSheet({
	open,
	onOpenChange,
	siteId,
	domainName,
	mailName,
	teamId,
}: AssignMailboxSheetProps) {
	const utils = trpc.useUtils();
	const catalog = trpc.assignedMailbox.catalog.useQuery(undefined, { enabled: open });
	const assignments = trpc.mailboxAssignment.listForSite.useQuery(
		{ siteId, teamId, mailName },
		{ enabled: open && Boolean(mailName) },
	);
	const [accountEmail, setAccountEmail] = React.useState("");
	const [grants, setGrants] = React.useState<Grants>(EMPTY_GRANTS);
	const [removeId, setRemoveId] = React.useState<string | null>(null);

	React.useEffect(() => {
		if (!open) {
			setAccountEmail("");
			setGrants(EMPTY_GRANTS);
			setRemoveId(null);
		}
	}, [open]);

	const save = trpc.mailboxAssignment.save.useMutation({
		onSuccess: async () => {
			toast.success("Mailbox assignment saved.");
			setAccountEmail("");
			setGrants(EMPTY_GRANTS);
			await utils.mailboxAssignment.listForSite.invalidate({ siteId, teamId, mailName });
		},
		onError: (error) => toast.error(error.message || "The assignment could not be saved."),
	});
	const revoke = trpc.mailboxAssignment.revoke.useMutation({
		onSuccess: async () => {
			toast.success("Assignment removed.");
			setRemoveId(null);
			await utils.mailboxAssignment.listForSite.invalidate({ siteId, teamId, mailName });
		},
		onError: (error) => toast.error(error.message || "The assignment could not be removed."),
	});

	const address = mailName && domainName ? `${mailName}@${domainName}` : mailName;
	const removing = assignments.data?.find((row) => row.id === removeId);

	return (
		<>
			<Sheet open={open} onOpenChange={onOpenChange}>
				<SheetContent className="flex w-full flex-col sm:max-w-md">
					<SheetHeader>
						<SheetTitle>Assign {address}</SheetTitle>
						<SheetDescription>
							Choose what this person can change. Each item is separate.
						</SheetDescription>
					</SheetHeader>

					<div className="flex-1 space-y-5 overflow-y-auto px-4">
						<div className="space-y-2">
							<Label htmlFor="assign-account-email">Account email</Label>
							<Input
								id="assign-account-email"
								type="email"
								autoComplete="off"
								className="min-h-11"
								placeholder="person@example.com"
								value={accountEmail}
								onChange={(event) => setAccountEmail(event.target.value)}
							/>
							<p className="text-xs text-muted-foreground">
								The nPanel login that will manage this mailbox.
							</p>
						</div>

						<div className="space-y-1">
							{(catalog.data ?? []).map((item) => (
								<label
									key={item.key}
									className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-1"
								>
									<Checkbox
										checked={grants[item.key]}
										onCheckedChange={(checked) =>
											setGrants((current) => ({ ...current, [item.key]: checked === true }))
										}
									/>
									<span>
										<span className="block text-sm font-medium">{item.label}</span>
										<span className="block text-xs text-muted-foreground">{item.description}</span>
									</span>
								</label>
							))}
						</div>

						<div className="space-y-2">
							<h3 className="text-sm font-medium">People who can manage it</h3>
							{assignments.isLoading ? (
								<p className="text-sm text-muted-foreground">Loading assignments…</p>
							) : null}
							{assignments.data && assignments.data.length === 0 ? (
								<p className="text-sm text-muted-foreground">No one is assigned yet.</p>
							) : null}
							<ul className="space-y-2">
								{(assignments.data ?? []).map((row) => {
									const allowed = catalog.data
										?.filter((item) => row.capabilities[item.key])
										.map((item) => item.label);
									return (
										<li key={row.id} className="rounded-md border px-3 py-2">
											<p className="text-sm font-medium">{row.accountName}</p>
											<p className="text-xs text-muted-foreground">{row.accountEmail}</p>
											<p className="mt-1 text-xs text-muted-foreground">
												{allowed && allowed.length > 0 ? allowed.join(", ") : "View only"}
											</p>
											<div className="mt-2 flex gap-2">
												<Button
													type="button"
													variant="outline"
													className="min-h-11"
													onClick={() => {
														setAccountEmail(row.accountEmail);
														setGrants(row.capabilities);
													}}
												>
													Edit access
												</Button>
												<Button
													type="button"
													variant="outline"
													className="min-h-11 text-destructive"
													onClick={() => setRemoveId(row.id)}
												>
													Remove
												</Button>
											</div>
										</li>
									);
								})}
							</ul>
						</div>
					</div>

					<SheetFooter>
						<Button
							type="button"
							className="min-h-11 w-full"
							disabled={!accountEmail.trim() || save.isPending}
							onClick={() =>
								save.mutate({
									siteId,
									teamId,
									mailName,
									domainName,
									accountEmail: accountEmail.trim(),
									capabilities: grants,
								})
							}
						>
							{save.isPending ? "Saving…" : "Save assignment"}
						</Button>
					</SheetFooter>
				</SheetContent>
			</Sheet>

			<AlertDialog open={removeId != null} onOpenChange={(next) => { if (!next) setRemoveId(null); }}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Remove this assignment?</AlertDialogTitle>
						<AlertDialogDescription>
							{removing
								? `${removing.accountName} will no longer manage ${address}.`
								: "This person will no longer manage the mailbox."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel className="min-h-11" disabled={revoke.isPending}>
							Cancel
						</AlertDialogCancel>
						<AlertDialogAction
							className="min-h-11"
							disabled={revoke.isPending || !removeId}
							onClick={() => {
								if (removeId) revoke.mutate({ id: removeId });
							}}
						>
							{revoke.isPending ? "Removing…" : "Remove"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
