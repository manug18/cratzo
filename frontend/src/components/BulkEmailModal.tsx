import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendBulkEmail } from "../api/members";
import type { EmailType } from "../types";
import { X, Mail } from "lucide-react";

interface Props {
  clientId: number;
  memberIds: number[];
  onClose: () => void;
  onSent: () => void;
}

export default function BulkEmailModal({ clientId, memberIds, onClose, onSent }: Props) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [emailType, setEmailType] = useState<EmailType>("INITIAL");
  const [success, setSuccess] = useState<{ sent: number; recipients: string[]; failed: { email: string; reason: string }[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const mut = useMutation({
    mutationFn: () => sendBulkEmail(memberIds, subject, body, emailType),
    onSuccess: (data) => {
      setSuccess(data);
      queryClient.invalidateQueries({ queryKey: ["members", clientId] });
    },
    onError: () => setError("Failed to send emails. Check your mail configuration."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!subject.trim() || !body.trim()) {
      setError("Subject and body are required.");
      return;
    }
    mut.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-300 dark:hover:text-gray-200">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
            <Mail className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Send Email</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">To {memberIds.length} selected member{memberIds.length !== 1 ? "s" : ""}</p>
          </div>
        </div>

        {success ? (
          <div className="space-y-4">
            {success.sent > 0 && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                <p className="text-sm font-medium text-green-700 dark:text-green-400">
                  ✓ Sent to {success.sent} recipient{success.sent !== 1 ? "s" : ""}
                </p>
                <ul className="mt-2 space-y-0.5">
                  {success.recipients.map((r) => (
                    <li key={r} className="text-xs text-green-600 dark:text-green-500">{r}</li>
                  ))}
                </ul>
              </div>
            )}
            {success.failed.length > 0 && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                <p className="text-sm font-medium text-red-700 dark:text-red-400">
                  ✗ Failed for {success.failed.length} recipient{success.failed.length !== 1 ? "s" : ""}
                </p>
                <ul className="mt-2 space-y-1">
                  {success.failed.map((f) => (
                    <li key={f.email} className="text-xs text-red-600 dark:text-red-400">
                      <span className="font-medium">{f.email}</span>: {f.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex justify-end">
              <button onClick={onSent}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition">
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Email Type *</label>
              <select
                value={emailType}
                onChange={(e) => setEmailType(e.target.value as EmailType)}
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="INITIAL">Initial</option>
                <option value="FOLLOW_UP">Follow-up</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Subject *</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="Quick follow-up…"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Message *</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                rows={6}
                placeholder="Hi there,&#10;&#10;Just wanted to reach out…"
              />
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <div className="flex justify-end gap-3 pt-1">
              <button type="button" onClick={onClose}
                className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
                Cancel
              </button>
              <button type="submit" disabled={mut.isPending}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-60 transition">
                <Mail className="w-4 h-4" />
                {mut.isPending ? "Sending…" : `Send to ${memberIds.length}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
