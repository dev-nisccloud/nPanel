"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { useWatch, type Control, type FieldValues, type UseFormSetValue } from "react-hook-form";

import {
  generatePassword,
  passwordQualityMessage,
  passwordRuleResults,
  passwordStrength,
  PASSWORD_QUALITY_MESSAGE,
  type PasswordContext,
} from "@npanel/auth/password-policy";
import { PasswordVisibilityToggle } from "@/routes/auth/_components/password-visibility-toggle";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const RULE_LABELS: Record<string, string> = {
  length: "12+ chars",
  lower: "Lowercase",
  upper: "Uppercase",
  number: "Number",
  symbol: "Symbol",
};

type NewPasswordFieldsProps<T extends FieldValues> = {
  control: Control<T>;
  setValue: UseFormSetValue<T>;
  passwordLabel?: string;
  passwordPlaceholder?: string;
  owner?: PasswordContext;
};

export function NewPasswordFields<T extends FieldValues>({
  control,
  setValue,
  passwordLabel = "Password",
  passwordPlaceholder = "Password",
  owner = {},
}: NewPasswordFieldsProps<T>) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const password = String(useWatch({ control, name: "password" as never }) ?? "");
  const rules = passwordRuleResults(password);
  const strength = passwordStrength(password, owner);
  const qualityMessage = passwordQualityMessage(password, owner);
  const blockedReason = qualityMessage && qualityMessage !== PASSWORD_QUALITY_MESSAGE ? qualityMessage : null;

  const fillGenerated = async () => {
    const next = generatePassword(owner);
    const options = { shouldValidate: true, shouldDirty: true, shouldTouch: true };
    setValue("password" as never, next as never, options);
    setValue("confirmPassword" as never, next as never, options);
    setShowPassword(true);
    setShowConfirmPassword(true);
    try {
      await navigator.clipboard.writeText(next);
      toast.success("Password generated and copied");
    } catch {
      toast.success("Password generated");
    }
  };

  return (
    <>
      <FormField
        control={control}
        name={"password" as never}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">{passwordLabel}</FormLabel>
            <FormControl>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={passwordPlaceholder}
                  autoComplete="new-password"
                  className="h-11 pr-12"
                  {...field}
                />
                <PasswordVisibilityToggle shown={showPassword} onToggle={() => setShowPassword((value) => !value)} />
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="flex justify-end">
        <button
          type="button"
          className="relative text-sm font-medium text-foreground underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']"
          onClick={() => void fillGenerated()}
        >
          Generate a password
        </button>
      </div>

      {password ? (
        <div className="space-y-1.5" aria-live="polite">
          <div className="flex items-center gap-2">
            <div className="flex flex-1 gap-1" aria-hidden>
              {rules.map((rule) => (
                <span
                  key={rule.id}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors",
                    rule.met
                      ? strength.tone === "strong"
                        ? "bg-green-600"
                        : strength.tone === "good"
                          ? "bg-amber-500"
                          : "bg-red-500"
                      : "bg-border",
                  )}
                />
              ))}
            </div>
            <span
              className={cn(
                "w-12 text-right text-xs font-medium",
                strength.tone === "strong"
                  ? "text-green-600 dark:text-green-400"
                  : strength.tone === "good"
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-red-600 dark:text-red-400",
              )}
            >
              {strength.tone === "strong" ? "Strong" : strength.tone === "good" ? "Good" : "Weak"}
            </span>
          </div>
          {blockedReason ? <p className="text-xs text-red-600 dark:text-red-400">{blockedReason}</p> : null}
          <ul className="flex flex-wrap gap-x-1.5 gap-y-0.5">
            {rules.map((rule) => (
              <li
                key={rule.id}
                className={cn(
                  "flex items-center gap-1 text-xs",
                  rule.met ? "text-green-600 dark:text-green-400" : "text-muted-foreground",
                )}
              >
                <Check aria-hidden className={cn("size-3.5 shrink-0", rule.met ? "opacity-100" : "opacity-30")} />
                <span className="whitespace-nowrap">{RULE_LABELS[rule.id] ?? rule.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <FormField
        control={control}
        name={"confirmPassword" as never}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">Confirm password</FormLabel>
            <FormControl>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  autoComplete="new-password"
                  className="h-11 pr-12"
                  {...field}
                />
                <PasswordVisibilityToggle
                  shown={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword((value) => !value)}
                />
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
