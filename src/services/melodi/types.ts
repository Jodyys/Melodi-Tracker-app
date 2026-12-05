import type {
  Budget, Category, Couple, CoupleMember, DreamPlannerSettings, Invitation,
  InvitationPreview, Profile, SavingsGoal, Transaction,
} from "@/types/database";

export interface RealtimePayloadInfo {
  table: "transactions" | "budgets" | "savings_goals" | "dream_planner_settings" | "recurring_bills" | "couple_members" | "invitations" | "categories";
  eventType: "INSERT" | "UPDATE" | "DELETE";
  coupleId: string;
  timestamp: string;
}

export interface WorkspaceBundle {
  couple: Couple | null;
  members: CoupleMember[];
  invitations: Invitation[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  dreamPlannerSettings: DreamPlannerSettings;
}

interface LocalAuthRecord {
  id: string;
  email: string;
  passwordHash: string;
}

export interface LocalDatabaseState {
  deletedTransactionIds?: string[];
  deletedCategoryIds?: string[];
  users: LocalAuthRecord[];
  profiles: Profile[];
  couples: Couple[];
  couple_members: CoupleMember[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savings_goals: SavingsGoal[];
  dream_planner_settings: DreamPlannerSettings[];
  invitations: Invitation[];
}
