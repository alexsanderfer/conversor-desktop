import React from "react";

interface SkuPrefixTabProps {
  activeProfile: string;
  profiles: string[];
  setActiveProfile: (p: string) => void;
  skuPrefix: string;
  setSkuPrefix: (val: string) => void;
  skuPrefixes: Record<string, string>;
  saveConfigToStorage: () => void;
}

export const SkuPrefixTab: React.FC<SkuPrefixTabProps> = ({
  activeProfile,
  profiles,
  setActiveProfile,
  skuPrefix,
  setSkuPrefix,
  skuPrefixes,
  saveConfigToStorage,
}) => {
  return (
    <div className="space-y-6 max-w-4xl pb-10">
      <div>
        <h2 className="text-sm font-bold text-[#1E3A8A]">Prefixo SKU por Fornecedor</h2>
        <p className="text-xs text-[#64748B] mt-1">
          O prefixo SKU é usado para certificar quem é o fornecedor dos produtos numa venda, quando há mais de 1 fornecedor e a encomenda pode ter produtos de vários fornecedores.
        </p>
      </div>

      <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold w-28">Fornecedor:</span>
            <select
              value={activeProfile}
              onChange={(e) => setActiveProfile(e.target.value)}
              className="flex-1 bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs font-semibold text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
            >
              {profiles.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold w-28">Prefixo SKU:</span>
            <input
              type="text"
              value={skuPrefix}
              onChange={(e) => setSkuPrefix(e.target.value)}
              className="flex-1 bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs font-mono font-bold text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button
            onClick={saveConfigToStorage}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-6 py-1.5 rounded text-xs font-bold transition shadow-xs cursor-pointer"
          >
            Salvar Prefixo
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">Lista de Prefixos por Fornecedor</h3>
        <div className="border border-[#CBD5E1] rounded overflow-hidden">
          <table className="w-full text-left text-xs text-[#1E293B]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F1F5F9]">
                <th className="p-2.5 font-semibold">Fornecedor / Perfil</th>
                <th className="p-2.5 font-semibold">Prefixo SKU Atribuído</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => (
                <tr key={p} className="border-b border-[#F1F5F9] hover:bg-[#F8FAFC]">
                  <td className="p-2.5 font-medium flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${activeProfile === p ? "bg-[#2563EB]" : "bg-transparent"}`}></span>
                    {p} {activeProfile === p ? "(Selecionado)" : ""}
                  </td>
                  <td className="p-2.5 font-mono font-bold text-[#2563EB]">{skuPrefixes[p] || "(Sem prefixo)"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-[#64748B] italic">
        Exemplo: SKU '12345' com o prefixo do fornecedor ativo ('{skuPrefix}') fica '{skuPrefix}12345'.
      </p>
    </div>
  );
};
