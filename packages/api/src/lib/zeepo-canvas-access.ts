import { TRPCError } from "@trpc/server";
import { and, eq } from "@npanel/db";
import { db } from "@npanel/db";
import { zeepoCanvasGeneration, zeepoCanvasProject } from "@npanel/db/schema/zeepo-canvas";
import { getUserTeamIds, orUserOrTeamMember } from "../routers/imagegen-studio/team-scope";

const AGENCY_ROLES = ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"];

function isAgencyUserRole(role: string | null | undefined): boolean {
	return AGENCY_ROLES.includes(role ?? "");
}

/**
 * Same rule as opening a canvas: HQ staff, the person who created it, or a member
 * of the team it belongs to. Anyone else gets "not found", including when the id is real.
 */
export async function assertCanReadZeepoProject(params: {
	projectId: string;
	userId: string;
	role: string | null | undefined;
}): Promise<{ id: string; teamId: string | null }> {
	const userTeamIds = isAgencyUserRole(params.role) ? [] : await getUserTeamIds(params.userId);
	const project = await db.query.zeepoCanvasProject.findFirst({
		where: isAgencyUserRole(params.role)
			? eq(zeepoCanvasProject.id, params.projectId)
			: and(
					eq(zeepoCanvasProject.id, params.projectId),
					orUserOrTeamMember(
						zeepoCanvasProject.userId,
						zeepoCanvasProject.teamId,
						params.userId,
						userTeamIds,
					),
				),
		columns: { id: true, teamId: true },
	});
	if (!project) {
		throw new TRPCError({ code: "NOT_FOUND", message: "Canvas project not found" });
	}
	return { id: project.id, teamId: project.teamId };
}

export async function assertCanReadZeepoGeneration(params: {
	generationId: string;
	userId: string;
	role: string | null | undefined;
}): Promise<{ id: string; projectId: string }> {
	const generation = await db.query.zeepoCanvasGeneration.findFirst({
		where: eq(zeepoCanvasGeneration.id, params.generationId),
		columns: { id: true, projectId: true },
	});
	if (!generation) {
		throw new TRPCError({ code: "NOT_FOUND", message: "Generation not found" });
	}
	try {
		await assertCanReadZeepoProject({
			projectId: generation.projectId,
			userId: params.userId,
			role: params.role,
		});
	} catch (error) {
		if (error instanceof TRPCError && error.code === "NOT_FOUND") {
			throw new TRPCError({ code: "NOT_FOUND", message: "Generation not found" });
		}
		throw error;
	}
	return { id: generation.id, projectId: generation.projectId };
}
