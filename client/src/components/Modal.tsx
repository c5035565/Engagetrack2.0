import { useEffect, useId, useRef, type ReactNode } from "react";

export default function Modal({ isOpen, title, onClose, children }: {
    isOpen: boolean;
    title: string;
    onClose: () => void;     
    children: ReactNode;
}) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (isOpen && !dialog.open) dialog.showModal(); 
        if (!isOpen && dialog.open) dialog.close();     
    }, [isOpen]);

    return (
        <dialog ref={dialogRef} onClose={onClose} aria-labelledby={titleId} className="modal">
            <h2 id={titleId}>{title}</h2>
            {isOpen && children}
        </dialog>
    );
}