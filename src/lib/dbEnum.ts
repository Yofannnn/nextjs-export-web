export const toDbEnum = (value: string): string => value.toUpperCase().replace(/-/g, "_");

export const fromDbEnum = (value: string): string => value.toLowerCase().replace(/_/g, "-");
