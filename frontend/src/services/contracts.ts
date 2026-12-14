export type PlatformRole = "ADMIN" | "SUPER_ADMIN";
export type AccountRole = "USER" | "COMPANY_ADMIN" | PlatformRole;
export type WorkspaceRole = "OWNER" | "ADMIN" | "PRODUCT_MANAGER" | "MODERATOR" | "VIEWER";

export interface SessionAccount {
  id: number;
  name: string;
  email: string;
  role: AccountRole;
}

export interface SessionResponse {
  success: true;
  token: string;
  type: "Bearer";
  user: SessionAccount;
}

export interface SignInRequest {
  email: string;
  password: string;
  expectedRole?: PlatformRole;
}

export interface WorkspaceSummary {
  id: number;
  name: string;
  slug: string;
  role: WorkspaceRole;
}

export interface ApiFailure {
  success?: false;
  error: string;
}
