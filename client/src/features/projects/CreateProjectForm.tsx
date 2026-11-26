import { useState, useRef, useEffect, type SubmitEvent} from "react";
import { createProject } from "../../api/projects";
import { ApiError } from "../../api/client";

type EachFieldErrors = Record<string, string>;

function showFieldError(error: unknown): { fieldErrors: EachFieldErrors; generalError: string | null } {
    if (!(error instanceof ApiError)) {
        return { fieldErrors: {}, generalError: "An unexpected error occurred. Please try again." };
    }

    if (error.code === "VALIDATION_FAILED") {
        return {
            fieldErrors: Object.fromEntries(error.details.map((d) => [d.field, d.message])),
            generalError: "Please fix the errors below."
        }
    }

    if (error.code === "DUPLICATE_PROJECT") {
        return {
            fieldErrors: { name: "A project with this name already exists." },
            generalError: null,
        }
    }

    if (error.code === "UNAUTHENTICATED") {
        return {
            fieldErrors: {},
            generalError: "You must be logged in to create a project.",
        }
    }

    if (error.code === "FORBIDDEN") {
        return {
            fieldErrors: {},
            generalError: "You do not have permission to create a project.",
        }
    }

    return { fieldErrors: {}, generalError: "An unexpected error occurred. Please try again." };
}

export function CreateProjectForm({ onCreated }: { onCreated: () => void }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [fieldErrors, setFieldErrors] = useState<EachFieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const nameInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (fieldErrors.name) {
            nameInput.current?.focus();
        }
    }, [fieldErrors]);

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (submitting) return;

        setSubmitting(true);
        setFieldErrors({});
        setFormError(null);
        setSuccessMessage("");

        try {
            const project = await createProject({ name, description: description || undefined });
            setSuccessMessage(`Project "${project.name}" created.`);
            onCreated();
            setName("");
            setDescription("");
            nameInput.current?.focus();
        } 
        catch (err) {
            if (!(err instanceof ApiError)) console.error(err);
            const errors = showFieldError(err);
            setFieldErrors(errors.fieldErrors);
            setFormError(errors.generalError);
        } 
        finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} aria-labelledby="create-project-form">
            <h2>Create Project</h2>
            <div>
                <label htmlFor="name">Project Name</label>
                <input id="name" ref={nameInput} value={name} maxLength={100} 
                    onChange={(e) => setName(e.target.value)} 
                    aria-invalid={fieldErrors.name ? true : undefined}
                    aria-describedby={fieldErrors.name ? "project-name-error" : undefined} />
                
                {fieldErrors.name && (
                    <p id="project-name-error" role="alert" style={{ color: "#b00020" }}>
                        {fieldErrors.name}
                    </p>
                )}
            </div>
            <div>
                <label htmlFor="description">Description (Optional)</label>
                <textarea id="description" value={description} maxLength={1000} 
                    onChange={(e) => setDescription(e.target.value)} disabled={submitting} 
                    aria-invalid={fieldErrors.description ? true : undefined}
                    aria-describedby={fieldErrors.description ? "project-description-error" : undefined} />

                {fieldErrors.description && (
                    <p id="project-description-error" role="alert" style={{ color: "#b00020" }}>
                        {fieldErrors.description}
                    </p>
                )}
            </div>

            <button type="submit" disabled={submitting}>{submitting ? "Creating..." : "Create project"}</button>

            {formError && (
                <p role="alert" style={{ color: "#b00020" }}>
                    Error: {formError}
                </p>
            )}

            {successMessage && <div style={{ color: "green" }}>{successMessage}</div>}
        </form>
    );
}
