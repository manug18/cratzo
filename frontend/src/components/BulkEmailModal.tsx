import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { sendBulkEmail } from "../api/members";
import { X, Mail } from "lucide-react";

interface Props {
  memberIds: number[];
  onClose: () => void;
  onSent: () => void;
}

export default function BulkEmailModal({ memberIds, onClose, onSent }: Props) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [success, setSuccess] = useState<{ sent: number; recipients: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: () => sendBulkEmail(memberIds, subject, body),
    onSuccess: (data) => setSuccess(data),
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
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-sm font-medium text-green-700">
                ✓ Sent to {success.sent} recipient{success.sent !== 1 ? "s" : ""}
              </p>
              <ul className="mt-2 space-y-0.5">
                {success.recipients.map((r) => (
                  <li key={r} className="text-xs text-green-600">{r}</li>
                ))}
              </ul>
            </div>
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
