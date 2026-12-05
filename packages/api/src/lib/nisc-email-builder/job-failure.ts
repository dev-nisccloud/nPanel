import { and, db, desc, eq, inArray } from "@npanel/db";
import { nebDesign, nebGenerationJob } from "@npanel/db/schema/nisc-email-builder";
import { buildNebFailureMessage } from "./job-failure-text";

export { buildNebFailureMessage, describeNebFailure } from "./job-failure-text";

/**
 * Mark a job and its design as failed, unless the job already finished.
 * Safe to call from a worker `catch` or from an enqueue error path.
 */
export async function failNebJob(params: {
	jobId: string;
	designId: string;
	rawMessage: string;
}): Promise<string> {
	const stored = buildNebFailureMessage(params.rawMessage);

	await db
		.update(nebGenerationJob)
		.set({ status: "FAILED", errorMessage: stored, completedAt: new Date() })
		.where(
			and(
				eq(nebGenerationJob.id, params.jobId),
				inArray(nebGenerationJob.status, ["QUEUED", "RUNNING"]),
			),
		);

	await db
		.update(nebDesign)
		.set({ aiStatus: "FAILED", workflowPhase: "FAILED", updatedAt: new Date() })
		.where(eq(nebDesign.id, params.designId));

	return stored;
}

/** The reason on the latest failed job for a design, or null. */
export async function getLatestNebFailure(
	designId: string,
): Promise<{ message: string; at: Date | null } | null> {
	const [job] = await db
		.select({
			status: nebGenerationJob.status,
			errorMessage: nebGenerationJob.errorMessage,
			completedAt: nebGenerationJob.completedAt,
		})
		.from(nebGenerationJob)
		.where(eq(nebGenerationJob.designId, designId))
		.orderBy(desc(nebGenerationJob.createdAt))
		.limit(1);

	if (!job || job.status !== "FAILED") return null;
	return {
		message: job.errorMessage?.trim() || "The build stopped before an email could be produced.",
		at: job.completedAt ?? null,
	};
}
