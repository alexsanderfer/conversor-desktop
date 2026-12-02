import React, { useState } from "react";
import { BrandRule, PreviewData } from "../types";

interface BrandsTabProps {
  activeProfile: string;
  profiles: string[];
  setActiveProfile: (p: string) => void;
  brandRules: BrandRule[];
  setBrandRules: (rules: BrandRule[]) => void;
  brandParentCategories: string[];
  setBrandParentCategories: (cats: string[]) => void;
  previewData: PreviewData | null;
  saveConfigToStorage: () => void;
}

export const BrandsTab: React.FC<BrandsTabProps> = ({
  activeProfile,
  profiles,
  setActiveProfile,
  brandRules,
  setBrandRules,
  brandParentCategories,
  setBrandParentCategories,
  previewData,
  saveConfigToStorage,
}) => {
  // Brand Parent Categories local state for adding
  const [newBrandParent, setNewBrandParent] = useState("");
  const [selectedParentToRemove, setSelectedParentToRemove] = useState<string>("");

  // Advanced rule form state
  const [brandInput, setBrandInput] = useState("");
  const [brandCategory, setBrandCategory] = useState("");
  const [brandSubcategory, setBrandSubcategory] = useState("");
  const [brandParent, setBrandParent] = useState("");
  const [selectedRuleIndex, setSelectedRuleIndex] = useState<number | null>(null);

  // Extract unique brands and combinations from previewData
  const uniqueBrandsSet = new Set<string>();
  const uniqueCategoriesSet = new Set<string>();
  const uniqueSubCategoriesSet = new Set<string>();
  const brandCatSubSet = new Set<string>();

  if (previewData && previewData.rows) {
    previewData.rows.forEach((r) => {
      const brand = r["marca"] || r["brand"] || "";
      const cat = r["categoria"] || r["category"] || r["familia_principal"] || "";
      const sub = r["subcategoria"] || r["sub_familia"] || "";
      if (brand) uniqueBrandsSet.add(brand);
      if (cat) uniqueCategoriesSet.add(cat);
      if (sub) uniqueSubCategoriesSet.add(sub);
      if (brand || cat || sub) {
        brandCatSubSet.add(`${brand || "(Sem Marca)"} > ${cat || "(Sem Cat)"}${sub ? " > " + sub : ""}`);
      }
    });
  }

  const uniqueBrands = Array.from(uniqueBrandsSet).sort();
  const uniqueCategories = Array.from(uniqueCategoriesSet).sort();
  const uniqueSubCategories = Array.from(uniqueSubCategoriesSet).sort();
  const brandCatSubList = Array.from(brandCatSubSet).sort();

  return (
    <div className="space-y-6 w-full pb-10">
      {/* Header & Profile Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#CBD5E1] pb-4 gap-4">
        <div>
          <h2 className="text-sm font-bold text-[#1E3A8A]">Mapeamento de Marcas</h2>
          <p className="text-xs text-[#64748B] mt-1">
            Crie categorias pai para agrupar as marcas e produtos. Associe regras avançadas por Marca, Categoria e Subcategoria.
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
            Guardar todas as configurações de Marcas
          </button>
        </div>
      </div>

      {/* 1. Categorias Pai de Marcas */}
      <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-4 shadow-xs">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">Categorias Pai de Marcas</h3>
          <p className="text-[11px] text-[#64748B] mt-0.5">Adicione ou remova categorias pai específicas para marcas (ex: PROMOÇÃO MARCA DENVER).</p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Nome da nova categoria pai de marca..."
            value={newBrandParent}
            onChange={(e) => setNewBrandParent(e.target.value)}
            className="flex-1 bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          />
          <button
            onClick={() => {
              if (newBrandParent.trim() && !brandParentCategories.includes(newBrandParent.trim())) {
                const updated = [...brandParentCategories, newBrandParent.trim()];
                setBrandParentCategories(updated);
                setNewBrandParent("");
                localStorage.setItem("conversor_brand_parent_categories", JSON.stringify(updated));
              }
            }}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-1.5 rounded text-xs font-bold transition cursor-pointer shrink-0"
          >
            Adicionar
          </button>
        </div>

        <div className="border border-[#CBD5E1] rounded bg-white p-2 h-36 overflow-y-auto space-y-1">
          {brandParentCategories.length > 0 ? (
            brandParentCategories.map((cat) => (
              <div
                key={cat}
                onClick={() => setSelectedParentToRemove(cat)}
                className={`flex items-center justify-between p-2 rounded cursor-pointer text-xs ${
                  selectedParentToRemove === cat ? "bg-[#EFF6FF] text-[#1E3A8A] font-bold border border-[#2563EB]" : "hover:bg-[#F1F5F9] text-[#1E293B]"
                }`}
              >
                <span>{cat}</span>
              </div>
            ))
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[#64748B] italic">
              Nenhuma categoria pai de marca configurada.
            </div>
          )}
        </div>

        <div>
          <button
            onClick={() => {
              if (selectedParentToRemove) {
                const updated = brandParentCategories.filter((c) => c !== selectedParentToRemove);
                setBrandParentCategories(updated);
                setSelectedParentToRemove("");
                localStorage.setItem("conversor_brand_parent_categories", JSON.stringify(updated));
              } else {
                alert("Selecione uma categoria pai na lista acima para remover.");
              }
            }}
            className="bg-[#DC2626] hover:bg-[#B91C1C] text-white px-4 py-1.5 rounded text-xs font-bold transition cursor-pointer"
          >
            Remover
          </button>
        </div>
      </div>

      {/* 2. Mapeamento Avançado — Regras por Marca de produto */}
      <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-4 shadow-xs">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">Mapeamento Avançado — Regras por Marca de produto</h3>
          <p className="text-[11px] text-[#64748B] mt-0.5">Associe automaticamente produtos a uma categoria pai com base na Marca, Categoria e Subcategoria originais do fornecedor.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Marca:</label>
            {uniqueBrands.length > 0 ? (
              <select
                value={brandInput}
                onChange={(e) => setBrandInput(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="">(Todas as Marcas)</option>
                {uniqueBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Ex: DENVER"
                value={brandInput}
                onChange={(e) => setBrandInput(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs"
              />
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Cat.:</label>
            <select
              value={brandCategory}
              onChange={(e) => setBrandCategory(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
            >
              <option value="">(Todas as Categorias)</option>
              {uniqueCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Subcat.:</label>
            {uniqueSubCategories.length > 0 ? (
              <select
                value={brandSubcategory}
                onChange={(e) => setBrandSubcategory(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
              >
                <option value="">(Todas as Subcategorias)</option>
                {uniqueSubCategories.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Ex: Subcategoria"
                value={brandSubcategory}
                onChange={(e) => setBrandSubcategory(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs"
              />
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Pai:</label>
            <select
              value={brandParent}
              onChange={(e) => setBrandParent(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1E293B]"
            >
              <option value="">Selecionar Categoria Pai...</option>
              {brandParentCategories.map((pc) => (
                <option key={pc} value={pc}>
                  {pc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => {
              if (brandParent) {
                const newRule: BrandRule = {
                  brand: brandInput.trim(),
                  category: brandCategory.trim(),
                  subcategory: brandSubcategory.trim(),
                  parent_category: brandParent,
                  priority: brandRules.length + 1,
                };
                const updated = [newRule, ...brandRules]; // Most recent first
                setBrandRules(updated);
                setBrandInput("");
                setBrandCategory("");
                setBrandSubcategory("");
                setBrandParent("");
                localStorage.setItem("conversor_brand_rules", JSON.stringify(updated));
              } else {
                alert("Selecione a categoria pai de destino.");
              }
            }}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-1.5 rounded text-xs font-bold transition cursor-pointer"
          >
            Adicionar Regra
          </button>
          <button
            onClick={() => {
              if (selectedRuleIndex !== null && selectedRuleIndex >= 0 && selectedRuleIndex < brandRules.length) {
                const updated = brandRules.filter((_, i) => i !== selectedRuleIndex);
                setBrandRules(updated);
                setSelectedRuleIndex(null);
                localStorage.setItem("conversor_brand_rules", JSON.stringify(updated));
              } else {
                alert("Selecione uma regra na lista abaixo para remover.");
              }
            }}
            className="bg-[#DC2626] hover:bg-[#B91C1C] text-white px-5 py-1.5 rounded text-xs font-bold transition cursor-pointer"
          >
            Remover Regra
          </button>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
            Regras configuradas (mais recente = maior prioridade) — selecione para remover:
          </label>
          <div className="border border-[#CBD5E1] rounded bg-white p-2 h-36 overflow-y-auto font-mono text-xs space-y-1">
            {brandRules.length > 0 ? (
              brandRules.map((r, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedRuleIndex(idx)}
                  className={`p-2 rounded cursor-pointer ${
                    selectedRuleIndex === idx ? "bg-[#EFF6FF] text-[#1E3A8A] font-bold border border-[#2563EB]" : "hover:bg-[#F1F5F9] text-[#1E293B]"
                  }`}
                >
                  [P{r.priority || idx + 1}] Marca: {r.brand || "(Todas)"} | Cat: {r.category || "(Todas)"} | Subcat: {r.subcategory || "(Todas)"} ➔ {r.parent_category}
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#64748B] italic">
                Nenhuma regra de marca configurada.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Bottom Lists: Marcas Únicas & Marcas Categorias/Subcategorias */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Marcas Únicas */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
            MARCAS ÚNICAS ({uniqueBrands.length})
          </h3>
          <div className="border border-[#CBD5E1] rounded bg-white p-2 h-48 overflow-y-auto font-mono text-xs space-y-1">
            {uniqueBrands.length > 0 ? (
              uniqueBrands.map((b, i) => (
                <div key={i} className="p-1 hover:bg-[#F1F5F9] rounded text-[#1E293B]">
                  {b}
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#64748B] italic">
                Carregue um ficheiro CSV na aba "Novo Ficheiro" para ver as marcas únicas.
              </div>
            )}
          </div>
        </div>

        {/* Marcas Categorias e Subcategorias */}
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
            MARCAS CATEGORIAS E SUBCATEGORIAS ({brandCatSubList.length})
          </h3>
          <div className="border border-[#CBD5E1] rounded bg-white p-2 h-48 overflow-y-auto font-mono text-xs space-y-1">
            {brandCatSubList.length > 0 ? (
              brandCatSubList.map((item, i) => (
                <div key={i} className="p-1 hover:bg-[#F1F5F9] rounded text-[#1E293B] truncate">
                  {item}
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#64748B] italic">
                Carregue um ficheiro CSV na aba "Novo Ficheiro" para ver as combinações de marcas e categorias.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
