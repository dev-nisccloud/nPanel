"use client";

import { useRef, useState, type PointerEvent } from "react";
import { useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { useObjectStorageUpload } from "@/hooks/use-object-storage-upload";
import { useFieldLocked } from "@/routes/agency.sales.service-orders/create/field-access";
import { trpc } from "@/utils/trpc";

const MAX_BYTES = 200_000;

type Party = "client" | "nisc";

function localPoint(canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>) {
	const rect = canvas.getBoundingClientRect();
	return {
		x: ((event.clientX - rect.left) / rect.width) * canvas.width,
		y: ((event.clientY - rect.top) / rect.height) * canvas.height,
	};
}

async function fileToBase64(file: File) {
	const bytes = new Uint8Array(await file.arrayBuffer());
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}

function canvasFile(canvas: HTMLCanvasElement) {
	return new Promise<File>((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (!blob) {
				reject(new Error("Could not read the signature"));
				return;
			}
			resolve(new File([blob], "signature.png", { type: "image/png" }));
		}, "image/png");
	});
}

export function SignaturePad({
	label,
	party,
	publicToken,
}: {
	label: string;
	party: Party;
	publicToken?: string;
}) {
	const field = party === "client" ? "clientSignature" : "niscSignature";
	const keyField = party === "client" ? "clientSignatureKey" : "niscSignatureKey";
	const atField = party === "client" ? "clientSignedAt" : "niscSignedAt";
	const dateField = party === "client" ? "clientSignatoryDate" : "niscSignatoryDate";
	const { setValue, watch } = useFormContext();
	const signature = (watch(field) as string | undefined) ?? "";
	const locked = useFieldLocked(field);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const fileRef = useRef<HTMLInputElement>(null);
	const drawing = useRef(false);
	const moved = useRef(false);
	const [inking, setInking] = useState(false);
	const [busy, setBusy] = useState(false);
	const { upload } = useObjectStorageUpload();
	const uploadPublic = trpc.salesServiceOrders.uploadSignature.useMutation();

	const store = async (file: File) => {
		if (locked) return;
		if (file.size > MAX_BYTES || !["image/png", "image/jpeg"].includes(file.type)) {
			toast.error("Use a PNG or JPEG signature under 200KB");
			return;
		}
		setBusy(true);
		try {
			const saved = publicToken
				? await uploadPublic.mutateAsync({
						token: publicToken,
						party,
						imageBase64: await fileToBase64(file),
					})
				: await upload(file, { prefix: "uploads/images" });
			setValue(field, saved.publicUrl, { shouldDirty: true });
			setValue(keyField, saved.key, { shouldDirty: true });
			setValue(atField, new Date().toISOString(), { shouldDirty: true });
			if (!watch(dateField)) setValue(dateField, new Date().toISOString(), { shouldDirty: true });
			setInking(false);
		} catch (error) {
			toast.error("Could not save the signature", {
				description: error instanceof Error ? error.message : "Try again.",
			});
		} finally {
			setBusy(false);
		}
	};

	const clear = () => {
		setValue(field, "", { shouldDirty: true });
		setValue(keyField, "", { shouldDirty: true });
		setValue(atField, "", { shouldDirty: true });
		setInking(false);
		const canvas = canvasRef.current;
		if (!canvas) return;
		canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
	};

	const prepare = (canvas: HTMLCanvasElement) => {
		const rect = canvas.getBoundingClientRect();
		const width = Math.max(1, Math.round(rect.width));
		const height = Math.max(1, Math.round(rect.height));
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width;
			canvas.height = height;
		}
	};

	const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
		if (locked || busy) return;
		const canvas = event.currentTarget;
		prepare(canvas);
		canvas.setPointerCapture(event.pointerId);
		drawing.current = true;
		moved.current = false;
		setInking(true);
		const context = canvas.getContext("2d");
		if (!context) return;
		const point = localPoint(canvas, event);
		context.strokeStyle = "#111827";
		context.lineWidth = 2.25;
		context.lineCap = "round";
		context.lineJoin = "round";
		context.beginPath();
		context.moveTo(point.x, point.y);
	};

	const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
		if (!drawing.current) return;
		moved.current = true;
		const canvas = event.currentTarget;
		const context = canvas.getContext("2d");
		if (!context) return;
		const point = localPoint(canvas, event);
		context.lineTo(point.x, point.y);
		context.stroke();
	};

	const onPointerUp = async (event: PointerEvent<HTMLCanvasElement>) => {
		if (!drawing.current) return;
		drawing.current = false;
		if (!moved.current) return;
		try {
			await store(await canvasFile(event.currentTarget));
		} catch (error) {
			toast.error("Could not save the signature", {
				description: error instanceof Error ? error.message : "Try again.",
			});
		}
	};

	return (
		<div className="pt-3">
			<p className="pb-2 text-sm font-medium text-gray-900">{label}</p>
			<div className="relative h-32 w-full overflow-hidden rounded-md border border-dashed border-neutral-300 bg-white">
				{signature ? (
					<img src={signature} alt="" className="h-full w-full object-contain" />
				) : (
					<canvas
						ref={canvasRef}
						aria-label={label}
						className={`h-full w-full touch-none ${locked ? "cursor-not-allowed" : "cursor-crosshair"}`}
						onPointerDown={onPointerDown}
						onPointerMove={onPointerMove}
						onPointerUp={onPointerUp}
						onPointerCancel={onPointerUp}
					/>
				)}
				{!signature && !inking ? (
					<span className="pointer-events-none absolute inset-x-0 top-3 text-center text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
						{locked ? "Signature" : busy ? "Saving signature" : "Draw here"}
					</span>
				) : null}
			</div>
			{!locked ? (
				<div className="flex gap-2 pt-3">
					<Button
						type="button"
						variant="outline"
						className="min-h-11"
						disabled={busy}
						onClick={() => fileRef.current?.click()}
					>
						Upload
					</Button>
					<Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={clear}>
						Clear
					</Button>
					<input
						ref={fileRef}
						type="file"
						accept="image/png,image/jpeg"
						className="sr-only"
						onChange={(event) => {
							const file = event.target.files?.[0];
							event.target.value = "";
							if (file) void store(file);
						}}
					/>
				</div>
			) : null}
		</div>
	);
}
