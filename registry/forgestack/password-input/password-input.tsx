"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

/** 0 to 4. Length counts most; mixing cases, digits and symbols adds the rest. */
export function passwordScore(pw: string) {
  if (!pw) return 0;
  let score = pw.length >= 8 ? 1 : 0;
  if (pw.length >= 12) score++;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
  if (kinds >= 3) score++;
  if (kinds === 4 && pw.length >= 10) score++;
  return Math.max(1, Math.min(4, score));
}

const WORDS = ["", "Weak", "Okay", "Good", "Strong"];
const BAR = ["", "bg-flame", "bg-ember", "bg-gold", "bg-emerald-500"];

export interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Show the four-step strength meter under the field. */
  meter?: boolean;
}

export function PasswordInput({ meter = false, className, value, defaultValue, onChange, ...props }: PasswordInputProps) {
  const [show, setShow] = React.useState(false);
  const [inner, setInner] = React.useState(String(defaultValue ?? ""));
  const current = value !== undefined ? String(value) : inner;
  const score = passwordScore(current);
  const meterId = React.useId();

  return (
    <div data-slot="password-input" className="w-full">
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          autoComplete="current-password"
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          onChange={(e) => {
            setInner(e.target.value);
            onChange?.(e);
          }}
          aria-describedby={meter ? meterId : undefined}
          className={cn(
            "h-10 w-full rounded-xl border border-input bg-background pl-3 pr-11 text-sm text-foreground shadow-xs outline-none transition placeholder:text-muted-foreground focus-visible:border-ember focus-visible:ring-3 focus-visible:ring-ember/20 disabled:opacity-50 aria-invalid:border-flame",
            className,
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className="absolute inset-y-0 right-1 my-auto grid size-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {meter && (
        <div className="mt-2 flex items-center gap-3" id={meterId}>
          <div className="grid flex-1 grid-cols-4 gap-1" aria-hidden>
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={cn("h-1 rounded-full bg-muted transition-colors duration-300", score >= n && BAR[score])}
              />
            ))}
          </div>
          <span className="w-12 text-right text-xs text-muted-foreground" aria-live="polite">
            {current ? WORDS[score] : ""}
            {current && <span className="sr-only"> password</span>}
          </span>
        </div>
      )}
    </div>
  );
}
