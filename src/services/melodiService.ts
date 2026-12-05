// Public service entry point. Keep imports stable while implementation is split by domain.
export type { LocalDatabaseState, RealtimePayloadInfo, WorkspaceBundle } from "./melodi/types";
export * from "./melodi/auth";
export * from "./melodi/workspace";
export * from "./melodi/transactions";
export * from "./melodi/budgets";
export * from "./melodi/savings";
export * from "./melodi/categories";
export * from "./melodi/recurringBills";
export * from "./melodi/realtime";
