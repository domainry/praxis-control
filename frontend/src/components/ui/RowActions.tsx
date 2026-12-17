import { MoreHorizontal } from "lucide-react";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface RowActionItem {
  key: string;
  label: string;
  ariaLabel?: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
  hidden?: boolean;
}

export interface RowActionsProps {
  actions: RowActionItem[];
  moreLabel: string;
  maxInline?: number;
  className?: string;
}

export function RowActions({ actions, moreLabel, maxInline = 3, className = "" }: RowActionsProps) {
  const visible = actions.filter((action) => !action.hidden);
  const inline = visible.slice(0, maxInline);
  const overflow = visible.slice(maxInline);

  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; maxHeight: number }>();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuWidth = menuRef.current?.offsetWidth ?? 156;
    const menuHeight = menuRef.current ? menuRef.current.scrollHeight + 2 : overflow.length * 34 + 10;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const left = Math.max(8, Math.min(rect.right - menuWidth, viewportWidth - menuWidth - 8));
    const below = viewportHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const openBelow = menuHeight <= below || below >= above;
    const maxHeight = Math.max(0, openBelow ? below : above);
    const top = openBelow ? rect.bottom + 4 : rect.top - Math.min(menuHeight, maxHeight) - 4;
    setPosition({ top, left, maxHeight });
  }, [open, overflow.length]);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node | null;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    function handleScroll(event: Event) {
      if (event.target instanceof Node && menuRef.current?.contains(event.target)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [open]);

  if (visible.length === 0) return null;

  return (
    <div
      className={`pc-row-actions ${className}`.trim()}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {inline.map((action) => (
        <button
          key={action.key}
          type="button"
          className={`pc-row-action${action.danger ? " pc-row-action--danger" : ""}`}
          aria-label={action.ariaLabel}
          disabled={action.disabled}
          onClick={(event) => {
            event.stopPropagation();
            action.onClick();
          }}
        >
          {action.label}
        </button>
      ))}
      {overflow.length > 0 ? (
        <>
          <button
            ref={triggerRef}
            type="button"
            className="pc-row-action pc-row-action--more"
            aria-label={moreLabel}
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={(event) => {
              event.stopPropagation();
              setOpen((current) => !current);
            }}
          >
            <MoreHorizontal aria-hidden="true" size={15} />
          </button>
          {open && typeof document !== "undefined"
            ? createPortal(
                <div
                  ref={menuRef}
                  role="menu"
                  className="pc-row-actions__menu"
                  style={position ?? { visibility: "hidden" }}
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => event.stopPropagation()}
                >
                  {overflow.map((action) => (
                    <button
                      key={action.key}
                      type="button"
                      role="menuitem"
                      className={`pc-row-actions__item${action.danger ? " pc-row-actions__item--danger" : ""}`}
                      aria-label={action.ariaLabel}
                      disabled={action.disabled}
                      onClick={(event) => {
                        event.stopPropagation();
                        setOpen(false);
                        action.onClick();
                      }}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>,
                document.body,
              )
            : null}
        </>
      ) : null}
    </div>
  );
}
