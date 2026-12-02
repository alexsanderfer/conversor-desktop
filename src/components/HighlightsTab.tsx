import React, { useState } from "react";
import { HighlightRule, PreviewData } from "../types";

interface HighlightsTabProps {
  activeProfile: string;
  profiles: string[];
  setActiveProfile: (p: string) => void;
  parentCategories: string[];
  highlightRules: HighlightRule[];
  setHighlightRules: (rules: HighlightRule[]) => void;
  convertedPreviewData: PreviewData | null;
  saveConfigToStorage: () => void;
  t: (key: string) => string;
}

export const HighlightsTab: React.FC<HighlightsTabProps> = ({
  activeProfile,
  profiles,
  setActiveProfile,
  parentCategories,
  highlightRules,
  setHighlightRules,
  convertedPreviewData,
  saveConfigToStorage,
  t,
}) => {
  const [highlightKeyword, setHighlightKeyword] = useState("");
  const [highlightParent, setHighlightParent] = useState("");

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[#1E3A8A]">Mapeamento de Destaques (Destaques)</h2>
          <p className="text-xs text-[#64748B] mt-1">
            Atribua produtos em destaque com base em palavras-chave no título ou categoria.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold">Fornecedor:</span>
            <select
              value={activeProfile}
              onChange={(e) => setActiveProfile(e.target.value)}
              className="bg-white border border-[#CBD5E1] rounded px-3 py-1 text-xs font-semibold text-[#1E293B]"
            >
              {profiles.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={saveConfigToStorage}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-1.5 rounded text-xs font-bold transition shadow-xs cursor-pointer"
          >
            {t("save")}
          </button>
        </div>
      </div>

      <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-4 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">Nova Regra de Destaque</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Palavra-chave:</label>
            <input
              type="text"
              placeholder="Ex: PROMO, NOVIDADE"
              value={highlightKeyword}
              onChange={(e) => setHighlightKeyword(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs font-mono text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Categoria Pai de Destaque:</label>
            <select
              value={highlightParent}
              onChange={(e) => setHighlightParent(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs font-semibold text-[#1E293B]"
            >
              <option value="">Selecionar Categoria Pai...</option>
              {parentCategories.map((pc) => (
                <option key={pc} value={pc}>
                  {pc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={() => {
              if (highlightKeyword.trim() && highlightParent) {
                const newRule: HighlightRule = {
                  keyword: highlightKeyword.trim(),
                  parent_category: highlightParent,
                  priority: highlightRules.length + 1,
                };
                const updated = [...highlightRules, newRule];
                setHighlightRules(updated);
                setHighlightKeyword("");
                localStorage.setItem("conversor_highlight_rules", JSON.stringify(updated));
              } else {
                alert("Insira a palavra-chave e selecione a categoria pai.");
              }
            }}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-6 py-1.5 rounded text-xs font-bold transition cursor-pointer shadow-xs"
          >
            Adicionar Regra de Destaque
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs flex flex-col h-full">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#1E3A8A]">Regras de Destaques Configuradas</h3>
            <button
              onClick={() => {
                setHighlightRules([]);
                localStorage.removeItem("conversor_highlight_rules");
              }}
              className="text-xs text-red-600 hover:text-red-800 font-semibold px-2.5 py-1 border border-red-200 rounded cursor-pointer transition"
            >
              Apagar Tudo
            </button>
          </div>
          <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded p-2 h-[280px] overflow-y-auto text-xs space-y-2">
            {highlightRules.length > 0 ? (
              highlightRules.map((r, idx) => (
                <div key={idx} className="bg-white border border-[#CBD5E1] rounded p-3 flex items-center justify-between shadow-2xs">
                  <div>
                    <span className="font-bold text-[#1E3A8A]">Palavra: "{r.keyword}"</span>
                    <span className="text-[#64748B] ml-2">➔ Pai: <strong className="text-[#2563EB]">{r.parent_category}</strong></span>
                  </div>
                  <button
                    onClick={() => {
                      const updated = highlightRules.filter((_, i) => i !== idx);
                      setHighlightRules(updated);
                      localStorage.setItem("conversor_highlight_rules", JSON.stringify(updated));
                    }}
                    className="text-red-500 hover:text-red-700 text-xs font-bold px-2 cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))
            ) : (
              <span className="text-[#64748B] italic p-2 block">Nenhuma regra de destaque configurada.</span>
            )}
          </div>
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs flex flex-col h-full">
          <h3 className="text-xs font-bold text-[#1E3A8A]">Preview de Destaques Aplicados</h3>
          <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded p-2 h-[280px] overflow-y-auto">
            {convertedPreviewData && convertedPreviewData.rows.length > 0 ? (
              <table className="w-full text-left text-[11px] text-[#1E293B]">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-[#F1F5F9]">
                    <th className="p-1.5 font-semibold">Produto</th>
                    <th className="p-1.5 font-semibold">Categoria Jumpseller</th>
                  </tr>
                </thead>
                <tbody>
                  {convertedPreviewData.rows.map((r, ri) => (
                    <tr key={ri} className="border-b border-[#F1F5F9] hover:bg-white">
                      <td className="p-1.5 truncate max-w-[180px]">{r["Name"]}</td>
                      <td className="p-1.5 font-mono text-[#2563EB]">{r["Category"]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="h-full flex items-center justify-center p-8 text-center">
                <span className="text-xs text-[#64748B] italic">Carregue um CSV em "Novo Ficheiro".</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
