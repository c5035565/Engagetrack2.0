import { ApiError } from "../../api/client";

export type FieldErrors = Record<string, string>;

export function describeError(err: unknown): { fieldErrors: FieldErrors; formError: string | null } {
    if (!(err instanceof ApiError)) {
        return { fieldErrors: {}, formError: "Unexpected error occurred. Please try again!" };
    }
    switch (err.code) {
        case "VALIDATION_FAILED":
            return {
                fieldErrors: Object.fromEntries(err.details.map((d) => [d.field, d.message])),
                formError: "Please fix the errors below.",
            };
        case "DUPLICATE_PROJECT":
            return { fieldErrors: { name: "A project with this name already exists. Choose a different name." }, formError: null };
        case "DUPLICATE_GROUP":
            return { fieldErrors: { name: "A group with this name already exists in this project. Choose a different name." }, formError: null };
        case "NOT_FOUND":
            return { fieldErrors: {}, formError: "This project no longer exists. It may have been removed." };
        case "UNAUTHENTICATED":
            return { fieldErrors: {}, formError: "Please log in first." };
        case "FORBIDDEN":
            return { fieldErrors: {}, formError: "You are not allowed to do this." };
        default:
            return { fieldErrors: {}, formError: `Unexpected Error: (error ${err.status}). Please try again.` };
    }
}