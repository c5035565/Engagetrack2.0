export default function ConfirmationModal({ 
    isOpen, title, content, confirmText = "Yes", cancelText = "Cancel", onConfirm, onCancel, isLoading = false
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
    if (!isOpen) return null;

    return (
        <div className="modalForm">
            <div className="confirmationContainer">
                <h3>{title}</h3>        
                <p>{content}</p>

                <div className="buttons">
                    <button onClick={onConfirm} disabled={isLoading}>
                        {isLoading ? "Loading..." : confirmText}
                    </button>

                    <button onClick={onCancel} disabled={isLoading}>{cancelText}</button>
                </div>    
            </div>
        </div>
    );
}