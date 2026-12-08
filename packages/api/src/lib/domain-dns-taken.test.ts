import { describe, expect, test } from "bun:test";
import { probeDnsTaken } from "./domain-dns-taken";

describe("probeDnsTaken", () => {
	test("marks a well-known live domain as taken", async () => {
		const map = await probeDnsTaken(["google.com"]);
		expect(map.get("google.com")).toBe(true);
	}, 5_000);

	test("does not invent availability for a nonsense name", async () => {
		const map = await probeDnsTaken([
			`never-registered-${Date.now()}-nisc-speed-test.example`,
		]);
		const value = [...map.values()][0];
		// Empty DNS must stay false so the registrar still gets asked.
		expect(value).toBe(false);
	}, 5_000);
});
