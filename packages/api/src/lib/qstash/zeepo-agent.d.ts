import type { ZeepoAgentJobResult } from "./types";
export declare function enqueueZeepoAgentGeneration(generationId: string, options?: {
    delaySeconds?: number;
}): Promise<ZeepoAgentJobResult>;
