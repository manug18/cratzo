import ClientTable from "../components/ClientTable";

export default function ClientsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Clients</h1>
      <p className="text-sm text-gray-500 mb-6">Manage your client organisations</p>
      <ClientTable />
    </div>
  );
}
