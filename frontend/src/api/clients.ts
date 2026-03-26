import api from "./axiosInstance";
import type { Client, ClientRequest } from "../types";

export const getClients = (search?: string): Promise<Client[]> =>
  api.get("/clients", { params: search ? { search } : {} }).then((r) => r.data);

export const getClient = (id: number): Promise<Client> =>
  api.get(`/clients/${id}`).then((r) => r.data);

export const createClient = (data: ClientRequest): Promise<Client> =>
  api.post("/clients", data).then((r) => r.data);

export const updateClient = (id: number, data: ClientRequest): Promise<Client> =>
  api.put(`/clients/${id}`, data).then((r) => r.data);

export const deleteClient = (id: number): Promise<void> =>
  api.delete(`/clients/${id}`).then(() => undefined);
