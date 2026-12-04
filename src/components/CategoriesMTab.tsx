import React, { useState } from "react";
import { MassiveRule, PreviewData, MappingType } from "../types";

interface CategoriesMTabProps {
  activeProfile: string;
  profiles: string[];
  setActiveProfile: (p: string) => void;
  parentCategories: string[];
  massiveRules: MassiveRule[];
  setMassiveRules: (rules: MassiveRule[]) => void;
  uniqueCategories: string[];
  convertedPreviewData: PreviewData | null;
  saveConfigToStorage: () => void;
  t: (key: string) => string;
}

export const CategoriesMTab: React.FC<CategoriesMTabProps> = ({
  activeProfile,
  profiles,
  setActiveProfile,
  parentCategories,
  massiveRules,
  setMassiveRules,
  uniqueCategories,
  convertedPreviewData,
  saveConfigToStorage,
  t,
}) => {
  const [massiveDesc, setMassiveDesc] = useState("");
  const [massiveParent, setMassiveParent] = useState("");
  const [selectedMassiveSources, setSelectedMassiveSources] = useState<string[]>([]);
  const [massiveMode, setMassiveMode] = useState<MappingType>(2);

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[#1E3A8A]">Mapeamento Massivo de Categorias (Categorias M)</h2>
          <p className="text-xs text-[#64748B] mt-1">
            Agrupe várias categorias do fornecedor em massa sob uma categoria pai no Jumpseller.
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
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">Nova Regra de Mapeamento Massivo</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Descrição do Grupo:</label>
            <input
              type="text"
              placeholder="Ex: Grupo Informática"
              value={massiveDesc}
              onChange={(e) => setMassiveDesc(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Categoria Pai (Jumpseller):</label>
            <select
              value={massiveParent}
              onChange={(e) => setMassiveParent(e.target.value)}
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
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Modo de Mapeamento:</label>
            <select
              value={massiveMode}
              onChange={(e) => setMassiveMode(parseInt(e.target.value, 10) as MappingType)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs font-semibold text-[#1E293B]"
            >
              <option value={2}>Modo 2 (Apenas Pai + Sub)</option>
              <option value={1}>Modo 1 (Pai + Original + Sub)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Categorias de Origem do Fornecedor:</label>
          <div className="bg-white border border-[#CBD5E1] rounded p-2 h-36 overflow-y-auto text-xs space-y-1">
            {uniqueCategories.length > 0 ? (
              uniqueCategories.map((uc) => {
                const isSelected = selectedMassiveSources.includes(uc);
                return (
                  <label key={uc} className="flex items-center space-x-2.5 p-1.5 hover:bg-[#F8FAFC] rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedMassiveSources([...selectedMassiveSources, uc]);
                        } else {
                          setSelectedMassiveSources(selectedMassiveSources.filter((s) => s !== uc));
                        }
                      }}
                      className="rounded border-[#CBD5E1] w-4 h-4 text-[#2563EB]"
                    />
                    <span className="font-medium">{uc}</span>
                  </label>
                );
              })
            ) : (
              <span className="text-[#64748B] italic p-2 block">Carregue um CSV em "Novo Ficheiro" para selecionar categorias.</span>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={() => {
              if (massiveDesc.trim() && massiveParent && selectedMassiveSources.length > 0) {
                const newRule: MassiveRule = {
                  description: massiveDesc.trim(),
                  source_categories: selectedMassiveSources,
                  parent_category: massiveParent,
                  priority: massiveRules.length + 1,
                  mapping_mode: massiveMode,
                };
                const updated = [...massiveRules, newRule];
                setMassiveRules(updated);
                setMassiveDesc("");
                setSelectedMassiveSources([]);
                localStorage.setItem("conversor_massive_category_rules", JSON.stringify(updated));
              } else {
                alert("Preencha a descrição, selecione a categoria pai e pelo menos uma origem.");
              }
            }}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-6 py-1.5 rounded text-xs font-bold transition cursor-pointer shadow-xs"
          >
            Adicionar Regra Massiva
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs flex flex-col h-full">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#1E3A8A]">Regras Massivas Configuradas</h3>
            <button
              onClick={() => {
                setMassiveRules([]);
                localStorage.removeItem("conversor_massive_category_rules");
              }}
              className="text-xs text-red-600 hover:text-red-800 font-semibold px-2.5 py-1 border border-red-200 rounded cursor-pointer transition"
            >
              Apagar Tudo
            </button>
          </div>
          <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded p-2 h-[280px] overflow-y-auto text-xs space-y-2">
            {massiveRules.length > 0 ? (
              massiveRules.map((r, idx) => (
                <div key={idx} className="bg-white border border-[#CBD5E1] rounded p-3 space-y-1 shadow-2xs">
                  <div className="flex items-center justify-between font-bold text-[#1E3A8A]">
                    <span>{r.description} ➔ {r.parent_category}</span>
                    <button
                      onClick={() => {
                        const updated = massiveRules.filter((_, i) => i !== idx);
                        setMassiveRules(updated);
                        localStorage.setItem("conversor_massive_category_rules", JSON.stringify(updated));
                      }}
                      className="text-red-500 hover:text-red-700 text-xs font-bold px-2 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                  <div className="text-[11px] text-[#64748B]">Origens: {r.source_categories.join(", ")}</div>
                </div>
              ))
            ) : (
              <span className="text-[#64748B] italic p-2 block">Nenhuma regra massiva configurada.</span>
            )}
          </div>
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs flex flex-col h-full">
          <h3 className="text-xs font-bold text-[#1E3A8A]">Preview de Categorias (Massivo)</h3>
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
