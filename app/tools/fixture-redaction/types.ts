export type ToolErrorCode = "invalid_input" | "empty_result" | "incomplete_evidence";
export interface ToolError { code: ToolErrorCode; message: string; field?: string }
export interface RedactionRequest { document: unknown; fields: string[]; integers: string[] }
export interface Finding { path: string; kind: "account" | "memo" | "selected"; replacement: string }
export interface RedactionResult { output: string; findings: Finding[]; count: number }
