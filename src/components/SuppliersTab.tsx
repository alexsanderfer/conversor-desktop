import React, { useState } from "react";

interface SuppliersTabProps {
  profiles: string[];
  setProfiles: (p: string[]) => void;
  activeProfile: string;
  setActiveProfile: (p: string) => void;
  safeInvoke: <T>(cmd: string, args?: Record<string, unknown>) => Promise<T | null>;
  appLanguage: string;
}

export const SuppliersTab: React.FC<SuppliersTabProps> = ({
  profiles,
  setProfiles,
  activeProfile,
  setActiveProfile,
  safeInvoke,
  appLanguage,
}) => {
  const [newProfileName, setNewProfileName] = useState("");

  return (
    <div className="space-y-6 max-w-5xl pb-10">
      <div>
        <h2 className="text-sm font-bold text-[#1E3A8A]">Gestão de Fornecedores (Perfis Persistidos)</h2>
        <p className="text-xs text-[#64748B] mt-1">
          Adicione ou selecione o fornecedor ativo. Os perfis são guardados no storage local.
        </p>
      </div>

      <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-4 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold whitespace-nowrap">Novo Fornecedor:</span>
          <input
            type="text"
            value={newProfileName}
            onChange={(e) => setNewProfileName(e.target.value)}
            placeholder="Nome do novo fornecedor..."
            className="flex-1 bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          />
          <button
            onClick={async () => {
              if (newProfileName.trim() && !profiles.includes(newProfileName.trim())) {
                const updated = [...profiles, newProfileName.trim()];
                setProfiles(updated);
                setActiveProfile(newProfileName.trim());
                await safeInvoke("save_app_config", {
                  cfg: {
                    active_profile: newProfileName.trim(),
                    profiles: updated.reduce((acc, p) => ({ ...acc, [p]: { sku_prefix: "VIP-" } }), {}),
                    settings: { profit_margin: 1.4, profit_percentage: 40, iva_percentage: 23, shipping_cost: 0, price_formula: "margin", language: appLanguage },
                  },
                });
                setNewProfileName("");
              }
            }}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-1.5 rounded text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
          >
            Adicionar Fornecedor
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">Perfis de Fornecedores Registados</h3>
        <div className="border border-[#CBD5E1] rounded bg-[#F8FAFC] p-2 h-72 overflow-y-auto space-y-1">
          {profiles.map((p) => (
            <div
              key={p}
              onClick={() => setActiveProfile(p)}
              className={`flex items-center justify-between p-3 rounded cursor-pointer text-xs transition ${
                activeProfile === p ? "bg-[#EFF6FF] text-[#1E3A8A] font-bold border border-[#2563EB]" : "hover:bg-white text-[#1E293B]"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${activeProfile === p ? "bg-[#2563EB]" : "bg-gray-300"}`}></span>
                <span>{p}</span>
              </div>
              {activeProfile === p && (
                <span className="text-[10px] bg-[#2563EB] text-white px-2 py-0.5 rounded font-semibold uppercase tracking-wider">
                  Ativo
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
