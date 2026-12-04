import { Eye, EyeOff } from "lucide-react";

type PasswordVisibilityToggleProps = {
  shown: boolean;
  onToggle: () => void;
};

/** Eye control for a password field. The hit area is 44px wide. */
export function PasswordVisibilityToggle({ shown, onToggle }: PasswordVisibilityToggleProps) {
  return (
    <button
      type="button"
      className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
      aria-label={shown ? "Hide password" : "Show password"}
      aria-pressed={shown}
      onClick={onToggle}
    >
      {shown ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
    </button>
  );
}
