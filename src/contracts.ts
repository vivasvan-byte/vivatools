/** Future engine boundary only; no processing implementation in Phase 01. */
export interface ToolJob<TOptions = unknown> { id: string; toolId: string; inputs: readonly File[]; options: TOptions; signal: AbortSignal }
export type JobProgress = { jobId: string; stage: string; completed?: number; total?: number };
export interface ToolResult { blob: Blob; filename: string; mimeType: string; warnings: string[] }
