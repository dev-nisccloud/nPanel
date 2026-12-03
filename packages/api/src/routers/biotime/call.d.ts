import { BioTimeClient } from "../../lib/biotime-client";
export declare function runBioTime<T>(work: (client: BioTimeClient) => Promise<T>): Promise<T>;
