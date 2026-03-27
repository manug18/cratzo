import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { getClients, deleteClient } from "../api/clients";
import type { Client } from "../types";
import ClientFormModal from './ClientFormModal';
import { Pencil, Trash2, Search, Plus, ChevronRight, Users } from "lucide-react";

export default function ClientTable() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Client | null>(null);
  const [creating, setCreating] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["clients", search],
    queryFn: () => getClients(search || undefined),
  });

  const deleteMut = useMutation({
    mutationFn: deleteClient,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clients"] }),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-40 text-gray-400">
        Loading clients…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, industry…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:placeholder-gray-400"
          />
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition"
        >
          <Plus className="w-4 h-4" />
          Add Client
        </button>
      </div>

      {/* Cards grid */}
      {clients.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No clients yet. Add your first one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {clients.map((client) => (
            <div
              key={client.id}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm hover:shadow-md transition cursor-pointer group"
              onClick={() => navigate(`/clients/${client.id}`)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    {client.name}
                  </h3>
                  {client.industry && (
                    <p className="text-xs text-indigo-500 mt-0.5">{client.industry}</p>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-indigo-400 flex-shrink-0 mt-0.5 transition" />
              </div>

              <div className="mt-3 space-y-1 text-xs text-gray-500 dark:text-gray-400">
                {client.website && (
                  <p className="truncate">
                    <span className="text-gray-400">Web: </span>{client.website}
                  </p>
                )}
                {client.phone && (
                  <p>
                    <span className="text-gray-400">Ph: </span>{client.phone}
                  </p>
                )}
                {client.address && (
                  <p className="truncate">
                    <span className="text-gray-400">Addr: </span>{client.address}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
                  <Users className="w-3 h-3" />
                  {client.memberCount} member{client.memberCount !== 1 ? "s" : ""}
                </span>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => setEditing(client)}
                    title="Edit"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${client.name}"? This will also delete all its members.`)) {
                        deleteMut.mutate(client.id);
                      }
                    }}
                    title="Delete"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400">
        {clients.length} client{clients.length !== 1 ? "s" : ""}
      </p>

      {(creating || editing) && (
        <ClientFormModal
          client={editing ?? undefined}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
