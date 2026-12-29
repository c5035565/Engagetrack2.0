import { useEffect, useId, useRef, useState } from "react";

export interface ActionItem {
    label: string;
    onClick: () => void;
    danger?: boolean; //for remove btn
}

export function ActionMenu({ label, items, className = "" }: {
    label: string; //for screen reader
    items: ActionItem[];
    className?: string;
}) {
    const [open, setOpen] = useState(false);
    const listId = useId();
    const wrapperRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    //click outside => close the menu
    useEffect(() => {
        if (!open) return;

        function handleClickOutside(e: MouseEvent) {
            if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
        }
        function handleKey(e: KeyboardEvent) {
            if (e.key === "Escape") {
                setOpen(false);
                buttonRef.current?.focus(); 
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKey);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKey);
        };
    }, [open]);

    function choose(item: ActionItem) {
        setOpen(false);
        buttonRef.current?.focus();
        item.onClick();
    }

    return (
        <div ref={wrapperRef} className={`action-menu ${className}`}>
            <button ref={buttonRef} type="button" className="side-menu" aria-label={label}
                aria-expanded={open}  aria-controls={listId} onClick={() => setOpen((o) => !o)}>
                <span>⋮</span>
            </button>

            {open && (
                <ul id={listId} className="action-menu-list">
                    {items.map((item) => (
                        <li key={item.label}>
                            <button type="button"
                                className={item.danger ? "action-menu-item danger" : "action-menu-item"}
                                onClick={() => choose(item)}>
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}