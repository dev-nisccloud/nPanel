"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
import { cn } from "@/lib/utils";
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

interface AssignMailboxDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	siteId: number;
	domainName: string;
	mailName: string;
	teamId?: string;
}

export function AssignMailboxDialog({
	open,
	onOpenChange,
	siteId,
	domainName,
	mailName,
	teamId,
}: AssignMailboxDialogProps) {
	const utils = trpc.useUtils();
	const catalog = trpc.assignedMailbox.catalog.useQuery(undefined, { enabled: open });
	const options = trpc.mailboxAssignment.listAssigneeOptions.useQuery(
		{ siteId, teamId },
		{ enabled: open && Boolean(mailName) },
	);
	const assignments = trpc.mailboxAssignment.listForSite.useQuery(
		{ siteId, teamId, mailName },
		{ enabled: open && Boolean(mailName) },
	);
	const [pickerOpen, setPickerOpen] = React.useState(false);
	const [selectedUserId, setSelectedUserId] = React.useState<string | null>(null);
	const [grants, setGrants] = React.useState<Grants>(EMPTY_GRANTS);
	const [removeId, setRemoveId] = React.useState<string | null>(null);

	React.useEffect(() => {
		if (!open) {
			setPickerOpen(false);
			setSelectedUserId(null);
			setGrants(EMPTY_GRANTS);
			setRemoveId(null);
		}
	}, [open]);

	const save = trpc.mailboxAssignment.save.useMutation({
		onSuccess: async () => {
			toast.success("Mailbox assignment saved.");
			setSelectedUserId(null);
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

	const users = options.data?.users ?? [];
	const selected = users.find((user) => user.id === selectedUserId) ?? null;
	const address = mailName && domainName ? `${mailName}@${domainName}` : mailName;
	const removing = assignments.data?.find((row) => row.id === removeId);
	const teamScope = options.data?.scope !== "all";

	return (
		<>
			<Dialog open={open} onOpenChange={onOpenChange}>
				<DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
					<DialogHeader>
						<DialogTitle>Assign email</DialogTitle>
						<DialogDescription>
							Choose who can manage {address}. Each permission is separate.
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-5">
						<div className="space-y-2">
							<p className="text-sm font-medium">Person</p>
							<Popover modal open={pickerOpen} onOpenChange={setPickerOpen}>
								<PopoverTrigger asChild>
									<Button
										type="button"
										variant="outline"
										role="combobox"
										aria-expanded={pickerOpen}
										className="min-h-11 w-full justify-between font-normal"
										disabled={options.isLoading || options.isError}
									>
										{selected ? (
											<span className="min-w-0 text-left">
												<span className="block truncate">{selected.name}</span>
												<span className="block truncate text-xs text-muted-foreground">{selected.email}</span>
											</span>
										) : (
											<span className="text-muted-foreground">
												{options.isLoading
													? "Loading people…"
													: teamScope
														? "Select someone on this team"
														: "Select an account"}
											</span>
										)}
										<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
									</Button>
								</PopoverTrigger>
								<PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
									<Command>
										<CommandInput placeholder="Search by name or email" />
										<CommandList className="max-h-64 overflow-auto">
											<CommandEmpty>
												{teamScope ? "No one on this team matches." : "No account matches."}
											</CommandEmpty>
											<CommandGroup>
												{users.map((user) => (
													<CommandItem
														key={user.id}
														value={`${user.name} ${user.email}`}
														onSelect={() => {
															setSelectedUserId(user.id);
															setPickerOpen(false);
														}}
													>
														<Check
															className={cn(
																"mr-2 h-4 w-4",
																selectedUserId === user.id ? "opacity-100" : "opacity-0",
															)}
														/>
														<span className="min-w-0">
															<span className="block truncate">{user.name}</span>
															<span className="block truncate text-xs text-muted-foreground">{user.email}</span>
														</span>
													</CommandItem>
												))}
											</CommandGroup>
										</CommandList>
									</Command>
								</PopoverContent>
							</Popover>
							{options.isError ? (
								<p className="text-sm text-destructive">{options.error.message}</p>
							) : (
								<p className="text-xs text-muted-foreground">
									{teamScope
										? "People on the team you are in."
										: "Every account."}
								</p>
							)}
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
							<h3 className="text-sm font-medium">Already assigned</h3>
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
														const match = users.find(
															(user) => user.email.toLowerCase() === row.accountEmail.toLowerCase(),
														);
														if (match) setSelectedUserId(match.id);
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

					<DialogFooter>
						<Button
							type="button"
							className="min-h-11 w-full"
							disabled={!selected || save.isPending}
							onClick={() => {
								if (!selected) return;
								save.mutate({
									siteId,
									teamId,
									mailName,
									domainName,
									accountEmail: selected.email,
									capabilities: grants,
								});
							}}
						>
							{save.isPending ? "Saving…" : "Save assignment"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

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
