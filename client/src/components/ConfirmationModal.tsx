import Modal from "../components/Modal";

export default function ConfirmationModal({ 
    isOpen, title = "", content, confirmText = "Yes", cancelText = "Cancel", onConfirm, onCancel, isLoading = false
    } : {
    isOpen: boolean;
    title?: string;
    content: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onCancel: () => void;
    isLoading?: boolean;
}) {
    return (
        <Modal isOpen={isOpen} title={title} onClose={onCancel}>
            <p>{content}</p>
            <div className="btns">
                <button type="button" className="button-danger" onClick={onConfirm} disabled={isLoading}>
                    {isLoading ? "Working..." : confirmText}
                </button>
                <button type="button" className="button-secondary" onClick={onCancel} disabled={isLoading}>{cancelText}</button>
            </div>
        </Modal>
    );
}