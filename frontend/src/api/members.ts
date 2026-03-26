import api from "./axiosInstance";
import type { ClientMember, ClientMemberRequest } from "../types";

export const getMembersByClient = (clientId: number, search?: string): Promise<ClientMember[]> =>
  api.get("/members", { params: { clientId, ...(search ? { search } : {}) } }).then((r) => r.data);

export const getMember = (id: number): Promise<ClientMember> =>
  api.get(`/members/${id}`).then((r) => r.data);

export const createMember = (data: ClientMemberRequest): Promise<ClientMember> =>
  api.post("/members", data).then((r) => r.data);

export const updateMember = (id: number, data: ClientMemberRequest): Promise<ClientMember> =>
  api.put(`/members/${id}`, data).then((r) => r.data);

export const deleteMember = (id: number): Promise<void> =>
  api.delete(`/members/${id}`).then(() => undefined);

export const markMemberContacted = (id: number): Promise<ClientMember> =>
  api.patch(`/members/${id}/contact`).then((r) => r.data);

export const sendBulkEmail = (
  memberIds: number[],
  subject: string,
  body: string
): Promise<{ sent: number; recipients: string[] }> =>
  api.post("/members/bulk-email", { memberIds, subject, body }).then((r) => r.data);
