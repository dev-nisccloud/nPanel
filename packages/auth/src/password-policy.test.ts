import { describe, expect, test } from "bun:test";

import {
  PASSWORD_COMMON_MESSAGE,
  PASSWORD_PERSONAL_MESSAGE,
  PASSWORD_QUALITY_MESSAGE,
  PASSWORD_TOO_LONG_MESSAGE,
  generatePassword,
  passwordChoiceIsReady,
  passwordQualityMessage,
  passwordRuleResults,
  passwordStrength,
} from "./password-policy";

describe("password quality", () => {
  test("a short password fails", () => {
    expect(passwordQualityMessage("Ab1!")).toBe(PASSWORD_QUALITY_MESSAGE);
  });

  test("letters and a number without a symbol fail", () => {
    expect(passwordQualityMessage("Kitebranch1234")).toBe(PASSWORD_QUALITY_MESSAGE);
  });

  test("eleven characters fail even with a mix", () => {
    expect(passwordQualityMessage("Kite7#branc")).toBe(PASSWORD_QUALITY_MESSAGE);
  });

  test("twelve characters with a mix pass", () => {
    expect(passwordQualityMessage("Kite7#branch")).toBeNull();
  });

  test("a common word dressed up with a capital, number and symbol fails", () => {
    expect(passwordQualityMessage("Password1234!")).toBe(PASSWORD_COMMON_MESSAGE);
    expect(passwordQualityMessage("P@ssw0rd2026!")).toBe(PASSWORD_COMMON_MESSAGE);
    expect(passwordQualityMessage("Qwerty12345!")).toBe(PASSWORD_COMMON_MESSAGE);
    expect(passwordQualityMessage("Welcome2026!x")).toBe(PASSWORD_COMMON_MESSAGE);
    expect(passwordQualityMessage("Nisccloud#2026")).toBe(PASSWORD_COMMON_MESSAGE);
  });

  test("repeated characters fail", () => {
    expect(passwordQualityMessage("Aaaaaaaa1!aa")).toBe(PASSWORD_COMMON_MESSAGE);
  });

  test("the person's name or email fails, even when the mix is also missing", () => {
    const owner = { name: "Jane Wanjiku", email: "jane.wanjiku@example.com" };
    expect(passwordQualityMessage("jane wanjiku", owner)).toBe(PASSWORD_PERSONAL_MESSAGE);
    expect(passwordQualityMessage("Wanjiku#2026x", owner)).toBe(PASSWORD_PERSONAL_MESSAGE);
    expect(passwordQualityMessage("J@ne!Wanj1ku9", owner)).toBe(PASSWORD_PERSONAL_MESSAGE);
    expect(passwordQualityMessage("Kite7#branch", owner)).toBeNull();
  });

  test("over 128 characters fails", () => {
    expect(passwordQualityMessage(`Kite7#branch${"x".repeat(120)}`)).toBe(PASSWORD_TOO_LONG_MESSAGE);
  });

  test("each rule turns on only when that part is present", () => {
    const results = Object.fromEntries(passwordRuleResults("Kite7#branch").map((rule) => [rule.id, rule.met]));
    expect(results).toEqual({ length: true, lower: true, upper: true, number: true, symbol: true });
    expect(passwordRuleResults("kitebranches").find((rule) => rule.id === "upper")?.met).toBe(false);
  });

  test("the bar is green only for a password that can be saved", () => {
    expect(passwordStrength("Kite7#branch").tone).toBe("strong");
    expect(passwordStrength("Kite7#branc").tone).not.toBe("strong");
    expect(passwordStrength("Password1234!").tone).toBe("weak");
    expect(passwordStrength("abc").tone).toBe("weak");
  });

  test("create account is ready only when both entries match and pass", () => {
    expect(passwordChoiceIsReady("Kite7#branch", "Kite7#branch")).toBe(true);
    expect(passwordChoiceIsReady("Kite7#branch", "Kite7#branc")).toBe(false);
    expect(passwordChoiceIsReady("Password1234!", "Password1234!")).toBe(false);
  });

  test("a generated password always passes", () => {
    const owner = { name: "Jane Wanjiku", email: "jane@example.com" };
    for (let i = 0; i < 50; i++) {
      const password = generatePassword(owner);
      expect(password).toHaveLength(16);
      expect(passwordQualityMessage(password, owner)).toBeNull();
    }
  });
});
