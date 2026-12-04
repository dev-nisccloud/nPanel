"use client";

import * as React from "react";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { formatMailboxBytes } from "@/components/hosting/mail/mailbox-usage";
import { trpc } from "@/utils/trpc";

type Mailbox = {
	emailAddress: string;
	capabilities: {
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
	mailbox: { enabled: boolean; quota: number | null; usage: number | null };
	forwarding: { enabled: boolean; addresses: string[] };
	aliases: string[];
	autoresponder: {
		enabled: boolean;
		subject: string;
		content: string;
		contentType: string;
		charset: string;
		endDate: string;
	};
	antivir: "off" | "inout" | "in" | "out" | null;
	description: string;
	outgoingMessagesLimit: number | null;
};

function mbFromBytes(bytes: number | null): string {
	if (bytes == null || bytes <= 0) return "";
	return String(Math.round(bytes / (1024 * 1024)));
}

function splitList(value: string): string[] {
	return value
		.split(/\n|,/)
		.map((item) => item.trim())
		.filter(Boolean);
}

function passwordProblem(value: string): string | null {
	if (!value) return null;
	if (value.length < 12 || value.length > 64) return "Password must be 12 to 64 characters.";
	if (!/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/\d/.test(value) || !/[^\w\s]/.test(value)) {
		return "Password needs a lowercase letter, an uppercase letter, a digit, and a special character.";
	}
	return null;
}

function MailboxForm({ mailbox }: { mailbox: Mailbox }) {
	const utils = trpc.useUtils();
	const { capabilities } = mailbox;
	const [password, setPassword] = React.useState("");
	const [forwardingEnabled, setForwardingEnabled] = React.useState(mailbox.forwarding.enabled);
	const [forwardingAddresses, setForwardingAddresses] = React.useState(mailbox.forwarding.addresses.join("\n"));
	const [aliases, setAliases] = React.useState(mailbox.aliases.join("\n"));
	const [replyEnabled, setReplyEnabled] = React.useState(mailbox.autoresponder.enabled);
	const [replySubject, setReplySubject] = React.useState(mailbox.autoresponder.subject);
	const [replyContent, setReplyContent] = React.useState(mailbox.autoresponder.content);
	const [replyEnd, setReplyEnd] = React.useState(mailbox.autoresponder.endDate);
	const [sizeMb, setSizeMb] = React.useState(mbFromBytes(mailbox.mailbox.quota));
	const [outgoing, setOutgoing] = React.useState(
		mailbox.outgoingMessagesLimit == null ? "" : String(mailbox.outgoingMessagesLimit),
	);
	const [description, setDescription] = React.useState(mailbox.description);
	const [antivir, setAntivir] = React.useState(mailbox.antivir ?? "off");
	const [enabled, setEnabled] = React.useState(mailbox.mailbox.enabled);
	const [formError, setFormError] = React.useState<string | null>(null);

	const update = trpc.assignedMailbox.update.useMutation({
		onSuccess: async (result) => {
			toast.success(result.message || "Mailbox updated.");
			setPassword("");
			await utils.assignedMailbox.get.invalidate({ emailAddress: mailbox.emailAddress });
		},
		onError: (error) => setFormError(error.message || "The mailbox could not be updated."),
	});

	const canEdit = Object.values(capabilities).some(Boolean);

	function save() {
		setFormError(null);
		const problem = capabilities.password ? passwordProblem(password) : null;
		if (problem) {
			setFormError(problem);
			return;
		}
		const quotaMb = Number(sizeMb);
		if (capabilities.quota && sizeMb.trim() && (!Number.isInteger(quotaMb) || quotaMb < 1)) {
			setFormError("Mailbox size must be a whole number of megabytes.");
			return;
		}
		const outgoingLimit = Number(outgoing);
		if (
			capabilities.outgoing &&
			outgoing.trim() &&
			(!Number.isInteger(outgoingLimit) || outgoingLimit < 0 || outgoingLimit > 120)
		) {
			setFormError("Outgoing messages must be a whole number from 0 to 120.");
			return;
		}
		const mailboxUpdate =
			capabilities.mailbox || (capabilities.quota && sizeMb.trim())
				? {
						...(capabilities.mailbox ? { enabled } : {}),
						...(capabilities.quota && sizeMb.trim() ? { quota: quotaMb * 1024 * 1024 } : {}),
					}
				: undefined;

		update.mutate({
			emailAddress: mailbox.emailAddress,
			...(capabilities.password && password.trim() ? { password: password.trim() } : {}),
			...(capabilities.forwarding
				? { forwarding: { enabled: forwardingEnabled, addresses: splitList(forwardingAddresses) } }
				: {}),
			...(capabilities.aliases
				? { aliases: splitList(aliases), previousAliases: mailbox.aliases }
				: {}),
			...(capabilities.autoresponder
				? {
						autoresponder: {
							enabled: replyEnabled,
							subject: replySubject,
							content: replyContent,
							contentType: mailbox.autoresponder.contentType || "text/plain",
							charset: mailbox.autoresponder.charset || "UTF-8",
							endDate: replyEnd,
						},
					}
				: {}),
			...(mailboxUpdate ? { mailbox: mailboxUpdate } : {}),
			...(capabilities.outgoing && outgoing.trim() ? { outgoingMessagesLimit: outgoingLimit } : {}),
			...(capabilities.description ? { description } : {}),
			...(capabilities.antivirus && antivir !== (mailbox.antivir ?? "off") ? { antivir } : {}),
		});
	}

	return (
		<div className="space-y-6">
			<div>
				<h2 className="text-sm font-medium">{mailbox.emailAddress}</h2>
				<p className="mt-1 text-xs text-muted-foreground">
					{formatMailboxBytes(mailbox.mailbox.usage ?? undefined)} used
					{mailbox.mailbox.quota && mailbox.mailbox.quota > 0
						? ` of ${formatMailboxBytes(mailbox.mailbox.quota)}`
						: ""}
				</p>
			</div>

			{capabilities.password ? (
				<div className="space-y-2">
					<Label htmlFor="mailbox-password">New password</Label>
					<Input
						id="mailbox-password"
						type="password"
						autoComplete="new-password"
						className="min-h-11"
						value={password}
						onChange={(event) => setPassword(event.target.value)}
					/>
				</div>
			) : null}

			{capabilities.mailbox ? (
				<label className="flex min-h-11 items-center justify-between gap-3">
					<span className="text-sm font-medium">Mailbox on</span>
					<Switch checked={enabled} onCheckedChange={setEnabled} />
				</label>
			) : null}

			{capabilities.quota ? (
				<div className="space-y-2">
					<Label htmlFor="mailbox-size">Mailbox size (MB)</Label>
					<Input
						id="mailbox-size"
						inputMode="numeric"
						className="min-h-11"
						placeholder={mailbox.mailbox.quota && mailbox.mailbox.quota > 0 ? undefined : "Unlimited until you set a size"}
						value={sizeMb}
						onChange={(event) => setSizeMb(event.target.value)}
					/>
				</div>
			) : null}

			{capabilities.outgoing ? (
				<div className="space-y-2">
					<Label htmlFor="mailbox-outgoing">Outgoing messages per day</Label>
					<Input
						id="mailbox-outgoing"
						inputMode="numeric"
						className="min-h-11"
						placeholder="Up to 120"
						value={outgoing}
						onChange={(event) => setOutgoing(event.target.value)}
					/>
				</div>
			) : null}

			{capabilities.forwarding ? (
				<div className="space-y-2">
					<label className="flex min-h-11 items-center justify-between gap-3">
						<span className="text-sm font-medium">Forwarding</span>
						<Switch checked={forwardingEnabled} onCheckedChange={setForwardingEnabled} />
					</label>
					<Label htmlFor="mailbox-forwarding">Forward to</Label>
					<Textarea
						id="mailbox-forwarding"
						className="min-h-24"
						placeholder="One address per line"
						value={forwardingAddresses}
						onChange={(event) => setForwardingAddresses(event.target.value)}
					/>
				</div>
			) : null}

			{capabilities.autoresponder ? (
				<div className="space-y-2">
					<label className="flex min-h-11 items-center justify-between gap-3">
						<span className="text-sm font-medium">Auto-reply</span>
						<Switch checked={replyEnabled} onCheckedChange={setReplyEnabled} />
					</label>
					<Label htmlFor="mailbox-reply-subject">Subject</Label>
					<Input
						id="mailbox-reply-subject"
						className="min-h-11"
						value={replySubject}
						onChange={(event) => setReplySubject(event.target.value)}
					/>
					<Label htmlFor="mailbox-reply-body">Message</Label>
					<Textarea
						id="mailbox-reply-body"
						className="min-h-24"
						value={replyContent}
						onChange={(event) => setReplyContent(event.target.value)}
					/>
					<Label htmlFor="mailbox-reply-end">End date</Label>
					<Input
						id="mailbox-reply-end"
						type="date"
						className="min-h-11"
						value={replyEnd}
						onChange={(event) => setReplyEnd(event.target.value)}
					/>
				</div>
			) : null}

			{capabilities.aliases ? (
				<div className="space-y-2">
					<Label htmlFor="mailbox-aliases">Aliases</Label>
					<Textarea
						id="mailbox-aliases"
						className="min-h-24"
						placeholder="One name per line, without the domain"
						value={aliases}
						onChange={(event) => setAliases(event.target.value)}
					/>
				</div>
			) : null}

			{capabilities.antivirus ? (
				<div className="space-y-2">
					<Label>Virus filter</Label>
					<Select value={antivir} onValueChange={(value) => setAntivir(value as Mailbox["antivir"] & string)}>
						<SelectTrigger className="min-h-11 w-full">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="off">Off</SelectItem>
							<SelectItem value="in">Incoming</SelectItem>
							<SelectItem value="out">Outgoing</SelectItem>
							<SelectItem value="inout">Incoming and outgoing</SelectItem>
						</SelectContent>
					</Select>
				</div>
			) : null}

			{capabilities.description ? (
				<div className="space-y-2">
					<Label htmlFor="mailbox-description">Description</Label>
					<Input
						id="mailbox-description"
						className="min-h-11"
						value={description}
						onChange={(event) => setDescription(event.target.value)}
					/>
				</div>
			) : null}

			{formError ? <p className="text-sm text-destructive">{formError}</p> : null}

			{canEdit ? (
				<Button type="button" className="min-h-11" disabled={update.isPending} onClick={save}>
					{update.isPending ? "Saving…" : "Save changes"}
				</Button>
			) : (
				<p className="text-sm text-muted-foreground">
					You can view this mailbox. Changes are not included in this assignment.
				</p>
			)}
		</div>
	);
}

function MailboxEditor({ emailAddress, onBack }: { emailAddress: string; onBack: (() => void) | null }) {
	const query = trpc.assignedMailbox.get.useQuery({ emailAddress });
	if (query.isLoading) {
		return (
			<div className="space-y-3">
				<Skeleton className="h-5 w-56" />
				<Skeleton className="h-11 w-full" />
				<Skeleton className="h-11 w-32" />
			</div>
		);
	}
	if (query.isError || !query.data) {
		return <p className="text-sm text-destructive">{query.error?.message || "This mailbox could not be loaded."}</p>;
	}
	return (
		<div className="space-y-4">
			{onBack ? (
				<Button type="button" variant="outline" className="min-h-11" onClick={onBack}>
					All mailboxes
				</Button>
			) : null}
			<MailboxForm key={query.dataUpdatedAt} mailbox={query.data} />
		</div>
	);
}

export function AssignedMailboxes() {
	const list = trpc.assignedMailbox.list.useQuery();
	const [picked, setPicked] = React.useState<string | null>(null);

	if (list.isLoading) {
		return (
			<div className="space-y-2">
				<Skeleton className="h-11 w-full" />
				<Skeleton className="h-11 w-full" />
			</div>
		);
	}
	if (list.isError) {
		return <p className="text-sm text-destructive">{list.error.message}</p>;
	}

	const items = list.data ?? [];
	if (items.length === 0) {
		return <p className="text-sm text-muted-foreground">No mailboxes are assigned to this account yet.</p>;
	}

	const active = items.length === 1 ? items[0]!.emailAddress : picked;
	if (active) {
		return <MailboxEditor emailAddress={active} onBack={items.length === 1 ? null : () => setPicked(null)} />;
	}

	return (
		<div className="space-y-2">
			<h2 className="text-sm font-medium">Mailboxes</h2>
			<ul className="space-y-2">
				{items.map((item) => (
					<li key={item.id}>
						<button
							type="button"
							className="flex min-h-11 w-full items-center rounded-md border px-3 text-left text-sm font-medium"
							onClick={() => setPicked(item.emailAddress)}
						>
							{item.emailAddress}
						</button>
					</li>
				))}
			</ul>
		</div>
	);
}
