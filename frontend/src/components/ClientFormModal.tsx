import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient, updateClient } from "../api/clients";
import type { Client, ClientRequest } from "../types";
import { X } from "lucide-react";

interface Props {
  client?: Client;
  onClose: () => void;
}

export default function ClientFormModal({ client, onClose }: Props) {
  const queryClient = useQueryClient();
  const isEdit = !!client;

  const [form, setForm] = useState<ClientRequest>({
    name: client?.name ?? "",
    industry: client?.industry ?? "",
    website: client?.website ?? "",
    phone: client?.phone ?? "",
    address: client?.address ?? "",
    description: client?.description ?? "",
  });

  const [error, setError] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: () =>
      isEdit ? updateClient(client!.id, form) : createClient(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      onClose();
    },
    onError: () => setError("Failed to save. Please try again."),
  });

  const set = (field: keyof ClientRequest, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim()) { setError("Name is required."); return; }
    mut.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-300 dark:hover:text-gray-200">
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
          {isEdit ? "Edit Client" : "New Client"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Company Name *">
            <input required value={form.name} onChange={(e) => set("name", e.target.value)}
              className={inp} placeholder="Acme Corp" />
          </Field>
          <Field label="Industry">
            <input value={form.industry} onChange={(e) => set("industry", e.target.value)}
              className={inp} placeholder="Technology, Finance…" />
          </Field>
          <Field label="Website">
            <input value={form.website} onChange={(e) => set("website", e.target.value)}
              className={inp} placeholder="https://acme.com" />
          </Field>
          <Field label="Phone">
            <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)}
              className={inp} placeholder="+1 555 0100" />
          </Field>
          <Field label="Address">
            <input value={form.address} onChange={(e) => set("address", e.target.value)}
              className={inp} placeholder="123 Main St, City, Country" />
          </Field>
          <Field label="Description">
            <textarea value={form.description} onChange={(e) => set("description", e.target.value)}
              className={inp + " resize-none"} rows={3} placeholder="Brief description…" />
          </Field>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button type="submit" disabled={mut.isPending}
              className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition">
              {mut.isPending ? "Saving…" : isEdit ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inp = "w-full px-3 py-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</label>
      {children}
    </div>
  );
}
