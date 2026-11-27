import { z } from "zod";
import { AppError } from "../error/AppError/AppError.js";

const parse = <T extends z.ZodType>(schema: T, input: unknown): z.output<T> => {
    const result = schema.safeParse(input);
    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
            field: String(issue.path[0] ?? ""),
            message: issue.message,
        }));
        const first = errors[0];
        const text = first
            ? first.field
                ? `${first.field}: ${first.message}`
                : first.message
            : "Invalid input";
        throw new AppError(text, 400);
    }
    return result.data;
};

export const validationBody = parse;
export const validationParams = parse;
export const validationQuery = parse;