import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMembersByClient, deleteMember, markMemberContacted } from "../api/members";
import type { ClientMember, EmailType, TrustLevel } from "../types";
import MemberFormModal from './MemberFormModal';
import BulkEmailModal from './BulkEmailModal';
import {
  Plus, Search, Pencil, Trash2, UserCheck, Mail, CheckSquare, Square,
} from "lucide-react";

const trustColors: Record<TrustLevel, string> = {
  LOW: "bg-red-100 text-red-700",
  MEDIUM: "bg-yellow-100 text-yellow-700",
  HIGH: "bg-green-100 text-green-700",
};

interface Props {
  clientId: number;
}

type EmailSentFilter = "all" | "sent" | "not_sent";
type EmailTypeFilter = "all" | "INITIAL" | "FOLLOW_UP";

export default function MemberTable({ clientId }: Props) {
  const [search, setSearch] = useState("");
  const [emailSentFilter, setEmailSentFilter] = useState<EmailSentFilter>("all");
  const [emailTypeFilter, setEmailTypeFilter] = useState<EmailTypeFilter>("all");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [editing, setEditing] = useState<ClientMember | null>(null);
  const [creating, setCreating] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const queryClient = useQueryClient();

  const emailSentParam = emailSentFilter === "sent" ? true : emailSentFilter === "not_sent" ? false : undefined;
  const emailTypeParam = emailTypeFilter !== "all" ? (emailTypeFilter as EmailType) : undefined;

  const { data: members = [], isLoading } = useQuery({
    queryKey: ["members", clientId, search, emailSentFilter, emailTypeFilter],
    queryFn: () => getMembersByClient(clientId, search || undefined, emailSentParam, emailTypeParam),
  });

  const deleteMut = useMutation({
    mutationFn: deleteMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", clientId] });
      queryClient.invalidateQueries({ queryKey: ["client", clientId] });
    },
  });

  const contactMut = useMutation({
    mutationFn: markMemberContacted,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["members", clientId] }),
  });

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === members.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(members.map((m) => m.id)));
    }
  };

  const allSelected = members.length > 0 && selected.size === members.length;

  if (isLoading) {
    return <div className="text-gray-400 text-sm py-8 text-center">Loading members…</div>;
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search members…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:placeholder-gray-400"
          />
        </div>

        <select
          value={emailSentFilter}
          onChange={(e) => { setEmailSentFilter(e.target.value as EmailSentFilter); setEmailTypeFilter("all"); }}
          className="px-3 py-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <option value="all">All (email status)</option>
          <option value="sent">Email sent</option>
          <option value="not_sent">Email not sent</option>
        </select>

        <select
          value={emailTypeFilter}
          onChange={(e) => { setEmailTypeFilter(e.target.value as EmailTypeFilter); setEmailSentFilter("all"); }}
          className="px-3 py-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <option value="all">All (email type)</option>
          <option value="INITIAL">Initial email</option>
          <option value="FOLLOW_UP">Follow-up email</option>
        </select>

        {selected.size > 0 && (
          <button
            onClick={() => setShowEmail(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition"
          >
            <Mail className="w-4 h-4" />
            Email {selected.size} selected
          </button>
        )}

        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
            <tr>
              <th className="px-4 py-3 w-10">
                <button onClick={toggleAll} className="text-gray-400 hover:text-indigo-600 transition">
                  {allSelected ? (
                    <CheckSquare className="w-4 h-4 text-indigo-600" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </th>
              {["Name", "Email", "Phone", "Domain", "Title", "Trust", "Follow-up", "Last Contact", "Email Sent", "Email Type", "Actions"].map(
                (h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700 bg-white dark:bg-gray-800">
            {members.length === 0 && (
              <tr>
                <td colSpan={12} className="text-center py-12 text-gray-400 dark:text-gray-500">
                  No members yet. Add the first one.
                </td>
              </tr>
            )}
            {members.map((m) => (
              <tr key={m.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition ${selected.has(m.id) ? "bg-indigo-50/50 dark:bg-indigo-900/20" : ""}`}>
                <td className="px-4 py-3">
                  <button onClick={() => toggleSelect(m.id)} className="text-gray-400 hover:text-indigo-600 transition">
                    {selected.has(m.id) ? (
                      <CheckSquare className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-800 dark:text-gray-100 whitespace-nowrap">{m.fullName}</div>
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{m.email}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{m.phone || "—"}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                  {m.domain ? (
                    <span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 dark:text-gray-300 px-2 py-0.5 rounded">{m.domain}</span>
                  ) : "—"}
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{m.title || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${trustColors[m.trustLevel]}`}>
                    {m.trustLevel}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {m.needContact ? (
                    <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">Yes</span>
                  ) : (
                    <span className="text-gray-400 text-xs">No</span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap text-xs">
                  {m.lastContactedAt ? new Date(m.lastContactedAt).toLocaleDateString() : "—"}
                </td>
                <td className="px-4 py-3">
                  {m.emailSent ? (
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">Sent</span>
                  ) : (
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs font-semibold dark:bg-gray-700 dark:text-gray-400">Not sent</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {m.emailType === "INITIAL" && (
                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold">Initial</span>
                  )}
                  {m.emailType === "FOLLOW_UP" && (
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">Follow-up</span>
                  )}
                  {!m.emailType && <span className="text-gray-400 text-xs">—</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => contactMut.mutate(m.id)} title="Mark contacted"
                      className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 transition">
                      <UserCheck className="w-4 h-4" />
                    </button>
                    <button onClick={() => setEditing(m)} title="Edit"
                      className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete ${m.fullName}?`)) deleteMut.mutate(m.id);
                      }}
                      title="Delete"
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400">
        {members.length} member{members.length !== 1 ? "s" : ""}
        {selected.size > 0 && ` · ${selected.size} selected`}
      </p>

      {(creating || editing) && (
        <MemberFormModal
          clientId={clientId}
          member={editing ?? undefined}
          onClose={() => { setCreating(false); setEditing(null); }}
        />
      )}

      {showEmail && (
        <BulkEmailModal
          clientId={clientId}
          memberIds={Array.from(selected)}
          onClose={() => setShowEmail(false)}
          onSent={() => { setShowEmail(false); setSelected(new Set()); }}
        />
      )}
    </div>
  );
}
