import { afterEach, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { removeSourceMaps } from "./remove-source-maps";

let dir = "";
afterEach(() => {
	if (dir) rmSync(dir, { recursive: true, force: true });
});

test("removes .map files at any depth and keeps everything else", () => {
	dir = mkdtempSync(join(tmpdir(), "maps-"));
	mkdirSync(join(dir, "assets", "nested"), { recursive: true });
	writeFileSync(join(dir, "assets", "app.js"), "console.log(1)");
	writeFileSync(join(dir, "assets", "app.js.map"), "{}");
	writeFileSync(join(dir, "assets", "nested", "chunk.css.map"), "{}");
	writeFileSync(join(dir, "index.html"), "<html></html>");

	expect(removeSourceMaps(dir)).toBe(2);
	expect(existsSync(join(dir, "assets", "app.js"))).toBe(true);
	expect(existsSync(join(dir, "index.html"))).toBe(true);
	expect(existsSync(join(dir, "assets", "app.js.map"))).toBe(false);
	expect(existsSync(join(dir, "assets", "nested", "chunk.css.map"))).toBe(false);
});

test("a folder that does not exist is not an error", () => {
	expect(removeSourceMaps("/tmp/definitely-not-here-xyz")).toBe(0);
});
