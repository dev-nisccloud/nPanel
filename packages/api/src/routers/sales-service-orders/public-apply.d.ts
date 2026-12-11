import type { ServiceOrderCreateInput } from "./schemas";
import { type ServiceOrderPublicFieldKey } from "./public-fields";
export declare function applyPublicEdits(params: {
    current: ServiceOrderCreateInput;
    incoming: ServiceOrderCreateInput;
    allowed: ReadonlySet<ServiceOrderPublicFieldKey>;
    existingLineIds: ReadonlySet<string>;
    existingLineMetadata: ReadonlyMap<string, unknown>;
}): ServiceOrderCreateInput;
