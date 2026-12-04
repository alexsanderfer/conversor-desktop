import React, { useState } from "react";
import { PreviewData } from "../types";

interface CategoriesITabProps {
  activeProfile: string;
  profiles: string[];
  setActiveProfile: (p: string) => void;
  parentCategories: string[];
  setParentCategories: (cats: string[]) => void;
  categoryRules: string[];
  setCategoryRules: (rules: string[]) => void;
  uniqueCategories: string[];
  uniqueSubCategories: string[];
  uniqueSubSubCategories: string[];
  parentSubcat: Record<string, string[]>;
  setParentSubcat: (subcats: Record<string, string[]>) => void;
  convertedPreviewData: PreviewData | null;
  saveConfigToStorage: () => void;
  t: (key: string) => string;
}

export const CategoriesITab: React.FC<CategoriesITabProps> = ({
  activeProfile,
  profiles,
  setActiveProfile,
  parentCategories,
  setParentCategories,
  categoryRules,
  setCategoryRules,
  uniqueCategories,
  uniqueSubCategories,
  uniqueSubSubCategories,
  parentSubcat,
  setParentSubcat,
  convertedPreviewData,
  saveConfigToStorage,
  t,
}) => {
  const [newParentCat, setNewParentCat] = useState("");
  const [map1Cat, setMap1Cat] = useState("");
  const [map1Parent, setMap1Parent] = useState("");
  const [map2Cat, setMap2Cat] = useState("");
  const [map2Parent, setMap2Parent] = useState("");
  const [map3Subcat, setMap3Subcat] = useState("");
  const [map3Parent, setMap3Parent] = useState("");
  const [map4ParentSubcat, setMap4ParentSubcat] = useState("");
  const [map4SubSubcat, setMap4SubSubcat] = useState("");
  const [selectedParentForSubcat, setSelectedParentForSubcat] = useState("");
  const [newSubcatName, setNewSubcatName] = useState("");

  const parentSubcatEntries: string[] = [];
  Object.entries(parentSubcat).forEach(([parent, subcats]) => {
    (subcats || []).forEach((sub) => {
      parentSubcatEntries.push(`${parent} > ${sub}`);
    });
  });

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[#1E3A8A]">Mapeamento de Categorias Individuais (Categorias I)</h2>
          <p className="text-xs text-[#64748B] mt-1">
            Crie categorias pai para agrupar as categorias do fornecedor por mapeamento 1, 2, 3 ou 4.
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left column: Criar as Categorias Pai */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-4 shadow-xs">
          <h3 className="text-xs font-bold text-[#1E293B]">Criar as Categorias Pai</h3>
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Nome da nova categoria pai..."
              value={newParentCat}
              onChange={(e) => setNewParentCat(e.target.value)}
              className="flex-1 bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
            />
            <button
              onClick={() => {
                if (newParentCat.trim() && !parentCategories.includes(newParentCat.trim())) {
                  const updated = [...parentCategories, newParentCat.trim()];
                  setParentCategories(updated);
                  setNewParentCat("");
                  localStorage.setItem("conversor_parent_categories", JSON.stringify(updated));
                }
              }}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-1.5 rounded text-xs font-bold transition cursor-pointer shrink-0"
            >
              Adicionar Categoria Pai
            </button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1 max-h-36 overflow-y-auto">
            {parentCategories.map((pc) => (
              <span
                key={pc}
                className="inline-flex items-center gap-2 bg-white border border-[#CBD5E1] px-3 py-1 rounded text-xs font-medium text-[#1E293B] shadow-2xs"
              >
                {pc}
                <button
                  onClick={() => {
                    const updated = parentCategories.filter((c) => c !== pc);
                    setParentCategories(updated);
                    localStorage.setItem("conversor_parent_categories", JSON.stringify(updated));
                  }}
                  className="text-red-500 hover:text-red-700 font-bold ml-1 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Right column: Criar Categorias Pai com Subcategoria */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-4 shadow-xs">
          <h3 className="text-xs font-bold text-[#1E293B]">Criar Categorias Pai com Subcategoria</h3>
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold text-[#64748B] w-28 shrink-0">Categoria Pai:</span>
              <select
                value={selectedParentForSubcat}
                onChange={(e) => setSelectedParentForSubcat(e.target.value)}
                className="flex-1 bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
              >
                <option value="">Selecionar categoria pai...</option>
                {parentCategories.map((pc) => (
                  <option key={pc} value={pc}>{pc}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold text-[#64748B] w-28 shrink-0">Subcategoria pai:</span>
              <input
                type="text"
                placeholder="Nome da subcategoria pai..."
                value={newSubcatName}
                onChange={(e) => setNewSubcatName(e.target.value)}
                className="flex-1 bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
              />
              <button
                onClick={() => {
                  if (!selectedParentForSubcat || !newSubcatName.trim()) return;
                  const subcats = [...(parentSubcat[selectedParentForSubcat] || [])];
                  if (!subcats.includes(newSubcatName.trim())) {
                    subcats.push(newSubcatName.trim());
                    const updated = {
                      ...parentSubcat,
                      [selectedParentForSubcat]: subcats,
                    };
                    setParentSubcat(updated);
                    localStorage.setItem("conversor_parent_subcats", JSON.stringify(updated));
                  }
                  setNewSubcatName("");
                }}
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-1.5 rounded text-xs font-bold transition cursor-pointer shrink-0"
              >
                Adicionar
              </button>
            </div>

            <div className="border border-[#CBD5E1] rounded bg-white h-24 overflow-y-auto p-2">
              {selectedParentForSubcat
                ? parentSubcat[selectedParentForSubcat]?.length > 0
                  ? parentSubcat[selectedParentForSubcat]!.map((sub) => (
                      <div
                        key={sub}
                        className="flex items-center justify-between p-1 hover:bg-[#F8FAFC] rounded border border-transparent hover:border-gray-200"
                      >
                        <span className="text-xs text-[#1E293B] font-mono">
                          {selectedParentForSubcat} &gt; {sub}
                        </span>
                        <button
                          onClick={() => {
                            const updatedList = parentSubcat[
                              selectedParentForSubcat
                            ]!.filter((s) => s !== sub);
                            const updated = {
                              ...parentSubcat,
                              [selectedParentForSubcat]: updatedList,
                            };
                            setParentSubcat(updated);
                            localStorage.setItem("conversor_parent_subcats", JSON.stringify(updated));
                          }}
                          className="text-red-500 hover:text-red-700 text-xs font-bold px-2 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))
                  : (
                    <span className="text-[#64748B] italic text-xs p-2 block">
                      Nenhuma subcategoria pai criada para esta categoria.
                    </span>
                  )
                : (
                  <span className="text-[#64748B] italic text-xs p-2 block">
                    Selecione uma categoria pai acima para ver suas subcategorias.
                  </span>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Red warning message */}
      <div className="text-[#DC2626] font-bold text-xs">
        ATENÇÃO: Ao criar categoria pai com subcategoria só aceita até ao 4º nível.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Mapeamento 1 */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
          <h4 className="text-xs font-bold text-[#1E3A8A]">Mapeamento 1</h4>
          <p className="text-[11px] text-[#64748B]">Uma categoria única vai para a categoria pai (junta subcategorias).</p>
          <div className="space-y-3 text-xs pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Categoria:</label>
              {uniqueCategories.length > 0 ? (
                <select
                  value={map1Cat}
                  onChange={(e) => setMap1Cat(e.target.value)}
                  className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
                >
                  <option value="">Selecionar categoria do CSV...</option>
                  {uniqueCategories.map((uc) => (
                    <option key={uc} value={uc}>
                      {uc}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={map1Cat}
                  onChange={(e) => setMap1Cat(e.target.value)}
                  placeholder="Ex: Recondicionados"
                  className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs"
                />
              )}
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Pai:</label>
              <select
                value={map1Parent}
                onChange={(e) => setMap1Parent(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="">Selecionar Pai...</option>
                {parentCategories.map((pc) => (
                  <option key={pc} value={pc}>
                    {pc}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => {
                if (map1Cat && map1Parent) {
                  const updatedRules = [...categoryRules, `M1: [${map1Cat}] -> [${map1Parent}]`];
                  setCategoryRules(updatedRules);
                  setMap1Cat("");
                  localStorage.setItem("conversor_category_rules", JSON.stringify(updatedRules));
                }
              }}
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-1.5 rounded text-xs font-bold mt-2 cursor-pointer transition"
            >
              Adicionar Regra M1
            </button>
          </div>
        </div>

        {/* Mapeamento 2 */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
          <h4 className="text-xs font-bold text-[#1E3A8A]">Mapeamento 2</h4>
          <p className="text-[11px] text-[#64748B]">Todas as subcategorias agrupadas numa categoria pai.</p>
          <div className="space-y-3 text-xs pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Categoria:</label>
              {uniqueCategories.length > 0 ? (
                <select
                  value={map2Cat}
                  onChange={(e) => setMap2Cat(e.target.value)}
                  className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
                >
                  <option value="">Selecionar categoria do CSV...</option>
                  {uniqueCategories.map((uc) => (
                    <option key={uc} value={uc}>
                      {uc}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={map2Cat}
                  onChange={(e) => setMap2Cat(e.target.value)}
                  placeholder="Ex: Aquecimento"
                  className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs"
                />
              )}
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Pai:</label>
              <select
                value={map2Parent}
                onChange={(e) => setMap2Parent(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="">Selecionar Pai...</option>
                {parentCategories.map((pc) => (
                  <option key={pc} value={pc}>
                    {pc}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => {
                if (map2Cat && map2Parent) {
                  const updatedRules = [...categoryRules, `M2: [${map2Cat}] -> [${map2Parent}]`];
                  setCategoryRules(updatedRules);
                  setMap2Cat("");
                  localStorage.setItem("conversor_category_rules", JSON.stringify(updatedRules));
                }
              }}
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-1.5 rounded text-xs font-bold mt-2 cursor-pointer transition"
            >
              Adicionar Regra M2
            </button>
          </div>
        </div>

        {/* Mapeamento 3 */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
          <h4 className="text-xs font-bold text-[#1E3A8A]">Mapeamento 3</h4>
          <p className="text-[11px] text-[#64748B]">Uma subcategoria única vai para a categoria pai (ou subcategoria pai).</p>
          <div className="space-y-3 text-xs pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Subcategoria:</label>
              {uniqueSubCategories.length > 0 ? (
                <select
                  value={map3Subcat}
                  onChange={(e) => setMap3Subcat(e.target.value)}
                  className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
                >
                  <option value="">Selecionar subcategoria do CSV...</option>
                  {uniqueSubCategories.map((us) => (
                    <option key={us} value={us}>
                      {us}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={map3Subcat}
                  onChange={(e) => setMap3Subcat(e.target.value)}
                  placeholder="Ex: Portáteis"
                  className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs"
                />
              )}
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Pai:</label>
              <select
                value={map3Parent}
                onChange={(e) => setMap3Parent(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="">Selecionar Pai...</option>
                {parentCategories.map((pc) => (
                  <option key={pc} value={pc}>
                    {pc}
                  </option>
                ))}
                {parentSubcatEntries.map((pse) => (
                  <option key={pse} value={pse}>
                    {pse}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => {
                if (map3Subcat && map3Parent) {
                  const updatedRules = [...categoryRules, `M3: [${map3Subcat}] -> [${map3Parent}]`];
                  setCategoryRules(updatedRules);
                  setMap3Subcat("");
                  localStorage.setItem("conversor_category_rules", JSON.stringify(updatedRules));
                }
              }}
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-1.5 rounded text-xs font-bold mt-2 cursor-pointer transition"
            >
              Adicionar Regra M3
            </button>
          </div>
        </div>

        {/* Mapeamento 4 */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
          <h4 className="text-xs font-bold text-[#1E3A8A]">Mapeamento 4</h4>
          <p className="text-[11px] text-[#64748B]">{t("mapping4Desc") || "Sub-subcategoria única vai para a subcategoria pai."}</p>
          <div className="space-y-3 text-xs pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Subcategoria Pai:</label>
              <select
                value={map4ParentSubcat}
                onChange={(e) => setMap4ParentSubcat(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="">Selecionar Subcategoria Pai...</option>
                {parentSubcatEntries.map((pse) => (
                  <option key={pse} value={pse}>
                    {pse}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Sub-subcategoria:</label>
              {uniqueSubSubCategories.length > 0 ? (
                <select
                  value={map4SubSubcat}
                  onChange={(e) => setMap4SubSubcat(e.target.value)}
                  className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
                >
                  <option value="">Selecionar sub-subcategoria...</option>
                  {uniqueSubSubCategories.map((uss) => (
                    <option key={uss} value={uss}>
                      {uss}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={map4SubSubcat}
                  onChange={(e) => setMap4SubSubcat(e.target.value)}
                  placeholder="Ex: DESKTOPS"
                  className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs"
                />
              )}
            </div>
            <button
              onClick={() => {
                if (map4SubSubcat && map4ParentSubcat) {
                  const updatedRules = [...categoryRules, `M4: [${map4SubSubcat}] -> [${map4ParentSubcat}]`];
                  setCategoryRules(updatedRules);
                  setMap4SubSubcat("");
                  localStorage.setItem("conversor_category_rules", JSON.stringify(updatedRules));
                }
              }}
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-1.5 rounded text-xs font-bold mt-2 cursor-pointer transition"
            >
              Adicionar Regra M4
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs flex flex-col h-full">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#1E3A8A]">Regras de Mapeamento Configuradas</h3>
            <button
              onClick={() => {
                setCategoryRules([]);
                localStorage.removeItem("conversor_category_rules");
              }}
              className="text-xs text-red-600 hover:text-red-800 font-semibold px-2.5 py-1 border border-red-200 rounded cursor-pointer transition"
            >
              Apagar Tudo
            </button>
          </div>
          <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded p-2 h-[280px] overflow-y-auto font-mono text-xs space-y-1">
            {categoryRules.length > 0 ? (
              categoryRules.map((r, idx) => (
                <div key={idx} className="flex items-center justify-between p-1.5 hover:bg-white rounded border border-transparent hover:border-gray-200">
                  <span>{r}</span>
                  <button
                    onClick={() => {
                      const updated = categoryRules.filter((_, i) => i !== idx);
                      setCategoryRules(updated);
                      localStorage.setItem("conversor_category_rules", JSON.stringify(updated));
                    }}
                    className="text-red-500 hover:text-red-700 text-xs font-bold px-2 cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))
            ) : (
              <span className="text-[#64748B] italic p-2 block">Nenhuma regra configurada. Adicione regras nos Mapeamentos acima.</span>
            )}
          </div>
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs flex flex-col h-full">
          <h3 className="text-xs font-bold text-[#1E3A8A]">Pré-visualização de Categorias Aplicadas</h3>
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
                <span className="text-xs text-[#64748B] italic">Carregue um ficheiro CSV na aba "Novo Ficheiro" para ver o preview das categorias aplicadas.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
