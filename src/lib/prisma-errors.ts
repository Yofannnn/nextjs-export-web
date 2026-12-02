const hasCode = (error: unknown, code: string) => typeof error === "object" && error !== null && "code" in error && (error as { code: unknown }).code === code;

export const isUniqueViolation = (error: unknown) => hasCode(error, "P2002");

export const isForeignKeyViolation = (error: unknown) => hasCode(error, "P2003");

export const isRecordNotFound = (error: unknown) => hasCode(error, "P2025");
