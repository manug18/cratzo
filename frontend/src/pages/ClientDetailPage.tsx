import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getClient } from "../api/clients";
import MemberTable from '../components/MemberTable';
import { ArrowLeft, Globe, Phone, MapPin, Building2 } from "lucide-react";

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const clientId = Number(id);

  const { data: client, isLoading } = useQuery({
    queryKey: ["client", clientId],
    queryFn: () => getClient(clientId),
    enabled: !!clientId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-400 dark:text-gray-500">
        Loading…
      </div>
    );
  }

  if (!client) {
    return <p className="text-red-500">Client not found.</p>;
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        All Clients
      </button>

      {/* Client header card */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{client.name}</h1>
            {client.industry && (
              <p className="text-sm text-indigo-500 font-medium mt-0.5">{client.industry}</p>
            )}
            {client.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{client.description}</p>
            )}
          </div>
        </div>

        {/* Meta row */}
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
          {client.website && (
            <a
              href={client.website.startsWith("http") ? client.website : `https://${client.website}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-indigo-600 transition"
              onClick={(e) => e.stopPropagation()}
            >
              <Globe className="w-4 h-4" />
              {client.website}
            </a>
          )}
          {client.phone && (
            <span className="flex items-center gap-1.5">
              <Phone className="w-4 h-4" />
              {client.phone}
            </span>
          )}
          {client.address && (
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {client.address}
            </span>
          )}
        </div>
      </div>

      {/* Members section */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Members</h2>
        <MemberTable clientId={clientId} />
      </div>
    </div>
  );
}
