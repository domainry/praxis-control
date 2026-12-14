import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, X } from "lucide-react";
import React, { cloneElement, isValidElement, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";

const EMPTY_SELECT_VALUE = "__praxis_empty__";
const encodeSelectValue = (value: string) => (value === "" ? EMPTY_SELECT_VALUE : value);
const decodeSelectValue = (value: string) => (value === EMPTY_SELECT_VALUE ? "" : value);

interface ParsedSelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectOptionProps {
  value: string | number;
  disabled?: boolean;
  children?: ReactNode;
}

export function SelectOption(_props: SelectOptionProps): React.ReactElement | null {
  return null;
}

function extractSelectOptions(children: ReactNode): ParsedSelectOption[] {
  const options: ParsedSelectOption[] = [];
  React.Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === React.Fragment) {
      options.push(...extractSelectOptions((child.props as { children?: ReactNode }).children));
      return;
    }
    if (child.type === SelectOption || child.type === "option") {
      const props = child.props as SelectOptionProps;
      const rawValue = props.value === undefined ? "" : String(props.value);
      options.push({ value: rawValue, label: props.children ?? rawValue, disabled: props.disabled });
    }
  });
  return options;
}

export interface SelectProps {
  id?: string;
  name?: string;
  value?: string | number;
  defaultValue?: string | number;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  onValueChange?: (value: string) => void;
  onChange?: (event: { target: { value: string }; currentTarget: { value: string } }) => void;
  children?: ReactNode;
}

export interface CheckboxProps {
  id?: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  onCheckedChange?: (checked: boolean) => void;
  onChange?: (event: { target: { checked: boolean }; currentTarget: { checked: boolean } }) => void;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }>(
  function Button({ className = "", variant = "secondary", ...props }, ref) { return <button ref={ref} className={`pc-button pc-button--${variant} ${className}`} {...props} />; },
);
export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) { return <input className={`pc-input ${className}`} {...props} />; }
export function Checkbox({ className = "", onCheckedChange, onChange, ...props }: CheckboxProps) {
  function handleCheckedChange(value: CheckboxPrimitive.CheckedState) {
    const checked = value === true;
    onCheckedChange?.(checked);
    onChange?.({ target: { checked }, currentTarget: { checked } });
  }
  return <CheckboxPrimitive.Root className={`pc-checkbox__control ${className}`.trim()} onCheckedChange={handleCheckedChange} {...props}>
    <CheckboxPrimitive.Indicator className="pc-checkbox__indicator"><Check aria-hidden="true" size={12} strokeWidth={2.75} /></CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>;
}
export function Select({
  id, name, value, defaultValue, placeholder, disabled, required, className = "",
  "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid,
  onValueChange, onChange, children,
}: SelectProps) {
  const options = extractSelectOptions(children);
  const encodedValue = value === undefined ? undefined : encodeSelectValue(String(value));
  const encodedDefaultValue = defaultValue === undefined ? undefined : encodeSelectValue(String(defaultValue));
  function handleValueChange(next: string) {
    const decoded = decodeSelectValue(next);
    onValueChange?.(decoded);
    onChange?.({ target: { value: decoded }, currentTarget: { value: decoded } });
  }
  return <SelectPrimitive.Root name={name} value={encodedValue} defaultValue={encodedDefaultValue} disabled={disabled} required={required} onValueChange={handleValueChange}>
    <SelectPrimitive.Trigger
      id={id}
      className={`pc-input pc-select-trigger ${className}`.trim()}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid}
    >
      <SelectPrimitive.Value placeholder={placeholder} />
      <SelectPrimitive.Icon className="pc-select-icon"><ChevronDown aria-hidden="true" size={15} /></SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content className="pc-select-content" position="popper" sideOffset={4}>
        <SelectPrimitive.Viewport className="pc-select-viewport">
          {options.map((option) => {
            const encoded = encodeSelectValue(option.value);
            return <SelectPrimitive.Item key={encoded} value={encoded} disabled={option.disabled} className="pc-select-item">
              <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              <SelectPrimitive.ItemIndicator className="pc-select-item-indicator"><Check aria-hidden="true" size={14} /></SelectPrimitive.ItemIndicator>
            </SelectPrimitive.Item>;
          })}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  </SelectPrimitive.Root>;
}
export function Badge({ tone, children }: { tone: "success" | "warning" | "danger" | "neutral"; children: ReactNode }) { return <span className={`pc-badge pc-badge--${tone}`}>{children}</span>; }
export const Dialog = DialogPrimitive.Root;
export function Field({ label, help, error, htmlFor, children }: { label: string; help?: string; error?: string; htmlFor: string; children: ReactNode }) {
  const helpID = `${htmlFor}-help`; const errorID = `${htmlFor}-error`; const describedBy = error ? errorID : help ? helpID : undefined;
  const control = isValidElement<{ "aria-describedby"?: string }>(children) ? cloneElement(children, { "aria-describedby": [children.props["aria-describedby"], describedBy].filter(Boolean).join(" ") || undefined }) : children;
  return <div className="pc-field"><label htmlFor={htmlFor}>{label}</label>{control}{error ? <p id={errorID} role="alert">{error}</p> : help ? <p id={helpID}>{help}</p> : null}</div>;
}
export function DialogContent({ title, description, closeLabel, children }: { title: string; description?: string; closeLabel: string; children: ReactNode }) {
  return <DialogPrimitive.Portal><DialogPrimitive.Overlay className="pc-overlay" /><DialogPrimitive.Content className="pc-dialog">
    <header className="pc-dialog__header"><div><DialogPrimitive.Title>{title}</DialogPrimitive.Title>{description ? <DialogPrimitive.Description>{description}</DialogPrimitive.Description> : null}</div><DialogPrimitive.Close className="pc-icon-button" aria-label={closeLabel}><X aria-hidden="true" size={18} /></DialogPrimitive.Close></header>
    <div className="pc-dialog__body">{children}</div>
  </DialogPrimitive.Content></DialogPrimitive.Portal>;
}
export function SheetContent({ title, description, closeLabel, children }: { title: string; description: string; closeLabel: string; children: ReactNode }) {
  return <DialogPrimitive.Portal><DialogPrimitive.Overlay className="pc-overlay" /><DialogPrimitive.Content className="pc-sheet">
    <header className="pc-sheet__header"><div><DialogPrimitive.Title>{title}</DialogPrimitive.Title><DialogPrimitive.Description>{description}</DialogPrimitive.Description></div><DialogPrimitive.Close className="pc-icon-button" aria-label={closeLabel}><X aria-hidden="true" size={18} /></DialogPrimitive.Close></header>
    <div className="pc-sheet__body">{children}</div>
  </DialogPrimitive.Content></DialogPrimitive.Portal>;
}
