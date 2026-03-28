export type TrustLevel = "LOW" | "MEDIUM" | "HIGH";
export type EmailType = "INITIAL" | "FOLLOW_UP";

// ── Client (company / organisation) ──────────────────────────────────────────
export interface Client {
  id: number;
  name: string;
  industry: string | null;
  website: string | null;
  phone: string | null;
  address: string | null;
  description: string | null;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ClientRequest {
  name: string;
  industry: string;
  website: string;
  phone: string;
  address: string;
  description: string;
}

// ── Client Member (person inside a client) ────────────────────────────────────
export interface ClientMember {
  id: number;
  clientId: number;
  clientName: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string | null;
  domain: string | null;
  title: string | null;
  trustLevel: TrustLevel;
  needContact: boolean;
  lastContactedAt: string | null;
  notes: string | null;
  emailSent: boolean;
  emailType: EmailType | null;
  emailSentAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClientMemberRequest {
  clientId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  domain: string;
  title: string;
  trustLevel: TrustLevel;
  needContact: boolean;
  lastContactedAt: string | null;
  notes: string;
  emailSent: boolean;
  emailType: EmailType | null;
  emailSentAt: string | null;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export interface AuthUser {
  username: string;
  role: string;
}
