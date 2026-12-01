import * as React from "react";
import { cn } from "@/lib/utils";

interface ChoiceCardProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  checked: boolean;
  icon?: React.ReactNode;
  label: string;
  description?: string;
}

/** Радиокнопка в виде карточки (доставка/самовывоз, время, оплата). */
export const ChoiceCard = React.forwardRef<HTMLInputElement, ChoiceCardProps>(
  ({ checked, icon, label, description, disabled, className, ...inputProps }, ref) => (
    <label
      className={cn(
        "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 bg-card px-4 py-2 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2",
        checked ? "border-primary bg-primary-soft" : "border-border hover:border-input",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <input ref={ref} type="radio" disabled={disabled} className="sr-only" {...inputProps} />
      {icon && <span className={cn("shrink-0", checked ? "text-primary-ink" : "text-muted-foreground")}>{icon}</span>}
      <span className="flex flex-col">
        <span className="font-semibold leading-tight">{label}</span>
        {description && <span className="text-sm text-muted-foreground">{description}</span>}
      </span>
    </label>
  ),
);
ChoiceCard.displayName = "ChoiceCard";
