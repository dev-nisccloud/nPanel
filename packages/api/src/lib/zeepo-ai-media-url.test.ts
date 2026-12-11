import { describe, expect, test } from "bun:test";
import { isAllowedZeepoAiMediaUrl } from "./zeepo-ai-media-url";

describe("Zeepo AI image URLs", () => {
	test("allows an image on our storage host and an in-browser mask", () => {
		expect(
			isAllowedZeepoAiMediaUrl("https://storage.nisccloud.com/npanel-uploads/zeepo/photo.webp"),
		).toBe(true);
		expect(isAllowedZeepoAiMediaUrl("https://STORAGE.nisccloud.com./photo.png")).toBe(true);
		expect(isAllowedZeepoAiMediaUrl("data:image/png;base64,aaaa")).toBe(true);
	});

	test("rejects any other host, even one that only mentions our storage host", () => {
		expect(isAllowedZeepoAiMediaUrl("https://evil.example/photo.png")).toBe(false);
		expect(isAllowedZeepoAiMediaUrl("https://storage.nisccloud.com.evil.example/photo.png")).toBe(false);
		expect(isAllowedZeepoAiMediaUrl("https://evil.example/?x=storage.nisccloud.com")).toBe(false);
		expect(isAllowedZeepoAiMediaUrl("http://storage.nisccloud.com/photo.png")).toBe(false);
		expect(isAllowedZeepoAiMediaUrl("https://user:pass@storage.nisccloud.com/photo.png")).toBe(false);
		expect(isAllowedZeepoAiMediaUrl("https://storage.nisccloud.com:8443/photo.png")).toBe(false);
		expect(isAllowedZeepoAiMediaUrl("https://utfs.io/f/photo.png")).toBe(false);
		expect(isAllowedZeepoAiMediaUrl("https://res.cloudinary.com/demo/image/upload/photo.png")).toBe(false);
		expect(isAllowedZeepoAiMediaUrl("http://127.0.0.1/photo.png")).toBe(false);
		expect(isAllowedZeepoAiMediaUrl("https://169.254.169.254/latest/meta-data")).toBe(false);
	});
});
