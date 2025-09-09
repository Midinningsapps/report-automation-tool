import React from 'react';
import { Plus, Trash2, Users } from 'lucide-react';

type Client = {
  id: string;
  name: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    googleBusiness?: string;
    youtube?: string;
  };
};

interface CustomDropdownProps {
  clients: Client[];
  selectedClientId: string;
  onClientSelect: (id: string) => void;
  onAddNewClient: () => void;
  onClientDelete: (id: string) => void;
  /** When true, disables the "Add New Client" button */
  addDisabled?: boolean;
}

export const CustomDropdown: React.FC<CustomDropdownProps> = ({
  clients,
  selectedClientId,
  onClientSelect,
  onAddNewClient,
  onClientDelete,
  addDisabled = false,
}) => {
  const handleDelete = () => {
    if (!selectedClientId || selectedClientId === 'all') return;
    onClientDelete(selectedClientId);
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 p-5 bg-slate-50">
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-end">
        <div className="flex-1">
          <label className="block text-sm font-semibold text-slate-700 uppercase tracking-wide mb-2">
            Choose Client
          </label>
          <div className="relative">
            <select
              value={selectedClientId}
              onChange={(e) => onClientSelect(e.target.value)}
              className="w-full appearance-none p-4 pr-10 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all"
            >
              <option value="">Select a client</option>
              {/* <option value="all">All Clients</option> */}
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Users className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Total clients: <span className="font-semibold">{clients.length}</span>
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onAddNewClient}
            disabled={addDisabled}
            title={addDisabled ? 'Client limit reached' : 'Add New Client'}
            className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold shadow-md transition
              ${addDisabled
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
          >
            <Plus size={16} />
            Add New Client
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={!selectedClientId || selectedClientId === 'all'}
            title="Delete selected client"
            className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold shadow-md transition
              ${!selectedClientId || selectedClientId === 'all'
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-rose-600 text-white hover:bg-rose-700'}`}
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};
