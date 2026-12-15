import { describe, expect, test } from "bun:test";
import { AUTH_CLIENT_IP_HEADER, ensureClientIpOnRequest } from "./request-client-ip";

describe("ensureClientIpOnRequest", () => {
  test("turns a Cloud Run forwarded chain into one address", async () => {
    const request = new Request("https://npanel.nisccloud.com/api/auth/sign-in/email", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "203.0.113.5, 35.191.0.1",
      },
      body: JSON.stringify({ email: "person@example.com", password: "secret" }),
    });

    const next = ensureClientIpOnRequest(request);

    expect(next.headers.get(AUTH_CLIENT_IP_HEADER)).toBe("203.0.113.5");
    expect(next.headers.get("x-forwarded-for")).toBe("203.0.113.5");
    expect(await next.json()).toEqual({
      email: "person@example.com",
      password: "secret",
    });
  });
});
