import { useState, useRef, useEffect, type SubmitEvent } from "react";
import { describeError, type FieldErrors } from "./projectFormErrors";
import { updateProject, type Project } from "../../api/projects";
import { ApiError } from "../../api/client";

export function EditProjectForm({ project, whenSaved, whenCancel }: {
    project: Project;
    whenSaved: (project: Project) => void;
    whenCancel: () => void;
}) {
    const [name, setName] = useState(project.name);
    const [description, setDescription] = useState(project.description ?? "");
    const [startDate, setStartDate] = useState(project.startDate.slice(0, 10));
    const [deadline, setDeadline] = useState(project.deadline.slice(0, 10));
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const nameInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (fieldErrors.name) nameInput.current?.focus();
    }, [fieldErrors]);

    async function handleSubmit(e:SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        if (saving) return;
        setSaving(true);
        setFormError(null);
        setFieldErrors({});

        try {
            const updated = await updateProject(project.id, {
                name,
                description: description || undefined,
                startDate,
                deadline,
            });

            whenSaved(updated);
        } catch(err) {
             if (!(err instanceof ApiError)) console.error(err);
            const result = describeError(err);
            setFieldErrors(result.fieldErrors);
            setFormError(result.formError);
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="form-card">
            <h3>Edit project '{project.name}'</h3>

            <div>
                <label htmlFor="edit-name">Project Name</label>
                <input id="edit-name" ref={nameInput} value={name} maxLength={100} 
                    onChange={(e) => setName(e.target.value)} 
                    aria-invalid={fieldErrors.name ? true : undefined}
                    aria-describedby={fieldErrors.name ? "edit-project-name-error" : undefined} required/>
                
                {fieldErrors.name && (
                    <p id="edit-project-name-error" style={{ color: "#b00020" }}>
                        {fieldErrors.name}
                    </p>
                )}
            </div>
            <div>
                <label htmlFor="edit-description">Description (Optional)</label>
                <textarea id="edit-description" value={description} maxLength={1000} 
                    onChange={(e) => setDescription(e.target.value)} 
                    aria-invalid={fieldErrors.description ? true : undefined}
                    aria-describedby={fieldErrors.description ? "edit-project-description-error" : undefined} />

                {fieldErrors.description && (
                    <p id="edit-project-description-error" style={{ color: "#b00020" }}>
                        {fieldErrors.description}
                    </p>
                )}
            </div>

            <div>
                <label htmlFor="edit-start-date">Start Date</label>
                <input id="edit-start-date" type="date" value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)} 
                    aria-invalid={fieldErrors.startDate ? true : undefined}
                    aria-describedby={fieldErrors.startDate ? "edit-start-date-error" : undefined} required />
                
                {fieldErrors.startDate && (
                    <p id="edit-start-date-error" style={{ color: "#b00020" }}>
                        {fieldErrors.startDate}
                    </p>
                )}
            </div>

            <div>
                <label htmlFor="edit-deadline">Deadline</label>
                <input id="edit-deadline" type="date" value={deadline} 
                    onChange={(e) => setDeadline(e.target.value)} 
                    aria-invalid={fieldErrors.deadline ? true : undefined}
                    aria-describedby={fieldErrors.deadline ? "edit-deadline-error" : undefined} required />
                
                {fieldErrors.deadline && (
                    <p id="edit-deadline-error" className="error-text">
                        {fieldErrors.deadline}
                    </p>
                )}
            </div>

            {formError && (
                <p role="alert" className="error-text">
                    Error: {formError}
                </p>
            )}

            <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
            <button type="button" className="button-secondary" onClick={whenCancel}>Cancel</button>
        </form>
    );
}