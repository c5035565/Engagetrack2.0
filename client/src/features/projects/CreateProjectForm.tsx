// import { useState, type FormEvent} from "react";
// import { createProject } from "../../api/projects";
// import { ApiError } from "../../api/client";

// export function CreateProjectForm() {
//     const [name, setName] = useState("");
//     const [description, setDescription] = useState("");
//     const [error, setError] = useState<string | null>(null);
//     const [submitting, setSubmitting] = useState(false);
//     const [successMessage, setSuccessMessage] = useState("");

//     async function handleSubmit(e: FormEvent<HTMLFormElement>) {
//         e.preventDefault();
//         setSubmitting(true);
//         setError(null);
//         setSuccessMessage("");

//         try {
//             const project = await createProject({ name, description });
//             setSuccessMessage(`Project "${project.name}" created.`);
//             setName("");
//             setDescription("");
//         } 
//         catch (err) {
//             if (err instanceof ApiError && err.code === "DUPLICATE_PROJECT") {
//                 setError("A project with this name already exists.");
//             }
//         } 
//         finally {
//             setSubmitting(false);
//         }
//     } 
// }