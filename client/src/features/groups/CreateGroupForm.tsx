import { useState, useRef, useEffect, type SubmitEvent } from "react";
import { createGroup } from "../../api/groups";
import { ApiError } from "../../api/client";
import { describeError, type FieldErrors } from "../projects/projectFormErrors";


export function CreateGroupForm({ projectId, onCreated, whenClose }: {
    projectId: number;
    onCreated: () => void;
    whenClose: () => void;
}) {
    const [name, setName] = useState("");
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const nameInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (fieldErrors.name) nameInput.current?.focus();
    }, [fieldErrors]);

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (submitting) return;

        setSubmitting(true);
        setFieldErrors({});
        setFormError(null);
        setSuccessMessage("");

        try {
            const group = await createGroup(projectId, name);
            setSuccessMessage(`Group "${group.name}" created.`);
            onCreated(); 
            setName("");
            nameInput.current?.focus();
        } catch (err) {
            if (!(err instanceof ApiError)) console.error(err);
            const errors = describeError(err);
            setFieldErrors(errors.fieldErrors);
            setFormError(errors.formError);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            <div>
                <label htmlFor="group-name">New group name</label>
                <input
                    id="group-name"  ref={nameInput} value={name} maxLength={100} required onChange={(e) => setName(e.target.value)}
                    aria-invalid={fieldErrors.name ? true : undefined}
                    aria-describedby={fieldErrors.name ? "group-name-error" : undefined}
                />
                {fieldErrors.name && <p id="group-name-error" className="error-text">{fieldErrors.name}</p>}
            </div>

            <button type="submit" disabled={submitting}>{submitting ? "Creating..." : "Create group"}</button>
            <button type="button" onClick={whenClose} disabled={submitting}>Cancel</button>

            {formError && <p role="alert" className="error-text">Error: {formError}</p>}
            <p role="status" style={{ color: "green" }}>{successMessage}</p>
        </form>
    );
}