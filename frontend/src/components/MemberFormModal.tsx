import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createMember, updateMember } from "../api/members";
import type { ClientMember, ClientMemberRequest, EmailType, TrustLevel } from "../types";
import { X } from "lucide-react";

interface Props {
  clientId: number;
  member?: ClientMember;
  onClose: () => void;
}

const trustLevels: TrustLevel[] = ["LOW", "MEDIUM", "HIGH"];
const emailTypes: { value: EmailType; label: string }[] = [
  { value: "INITIAL", label: "Initial" },
  { value: "FOLLOW_UP", label: "Follow-up" },
];

export default function MemberFormModal({ clientId, member, onClose }: Props) {
  const queryClient = useQueryClient();
  const isEdit = !!member;

  const [form, setForm] = useState<ClientMemberRequest>({
    clientId,
    firstName: member?.firstName ?? "",
    lastName: member?.lastName ?? "",
    email: member?.email ?? "",
    phone: member?.phone ?? "",
    domain: member?.domain ?? "",
    title: member?.title ?? "",
    trustLevel: member?.trustLevel ?? "MEDIUM",
    needContact: member?.needContact ?? false,
    lastContactedAt: member?.lastContactedAt ?? null,
    notes: member?.notes ?? "",
    emailSent: member?.emailSent ?? false,
    emailType: member?.emailType ?? null,
    emailSentAt: member?.emailSentAt ?? null,
  });

  const [error, setError] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: () =>
      isEdit ? updateMember(member!.id, form) : createMember(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", clientId] });
      queryClient.invalidateQueries({ queryKey: ["client", clientId] });
      onClose();
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? "Failed to save. Please check the form.");
    },
  });

  const set = <K extends keyof ClientMemberRequest>(key: K, val: ClientMemberRequest[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("First and last name are required.");
      return;
    }
    if (!form.email.trim()) {
      setError("Email is required.");
      return;
    }
    mut.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-300 dark:hover:text-gray-200">
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
          {isEdit ? "Edit Member" : "Add Member"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name *">
              <input required value={form.firstName} onChange={(e) => set("firstName", e.target.value)}
                className={inp} placeholder="Jane" />
            </Field>
            <Field label="Last Name *">
              <input required value={form.lastName} onChange={(e) => set("lastName", e.target.value)}
                className={inp} placeholder="Doe" />
            </Field>
          </div>

          <Field label="Email *">
            <input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)}
              className={inp} placeholder="jane@acme.com" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone">
              <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)}
                className={inp} placeholder="+1 555 0100" />
            </Field>
            <Field label="Domain">
              <input value={form.domain} onChange={(e) => set("domain", e.target.value)}
                className={inp} placeholder="acme.com" />
            </Field>
          </div>

          <Field label="Title / Role">
            <input value={form.title} onChange={(e) => set("title", e.target.value)}
              className={inp} placeholder="VP of Engineering" />
          </Field>

          <Field label="Trust Level">
            <select value={form.trustLevel}
              onChange={(e) => set("trustLevel", e.target.value as TrustLevel)}
              className={inp}>
              {trustLevels.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Field>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.needContact}
              onChange={(e) => set("needContact", e.target.checked)}
              className="w-4 h-4 accent-indigo-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Needs follow-up contact</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.emailSent}
              onChange={(e) => set("emailSent", e.target.checked)}
              className="w-4 h-4 accent-indigo-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Email sent</span>
          </label>

          {form.emailSent && (
            <Field label="Email Type">
              <select
                value={form.emailType ?? ""}
                onChange={(e) => set("emailType", (e.target.value as EmailType) || null)}
                className={inp}
              >
                <option value="">— select type —</option>
                {emailTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Notes">
            <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)}
              className={inp + " resize-none"} rows={3} placeholder="Internal notes…" />
          </Field>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button type="submit" disabled={mut.isPending}
              className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition">
              {mut.isPending ? "Saving…" : isEdit ? "Update" : "Add Member"}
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
