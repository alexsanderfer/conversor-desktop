import React from "react";
import { PreviewData } from "../types";

interface ProfitTaxesTabProps {
  profitEstimated: string;
  setProfitEstimated: (val: string) => void;
  vatRate: string;
  setVatRate: (val: string) => void;
  discountPct: string;
  setDiscountPct: (val: string) => void;
  obtainedProfit: string;
  setObtainedProfit: (val: string) => void;
  vatRegime: "company" | "exempt";
  setVatRegime: (regime: "company" | "exempt") => void;
  calcSequence: "profit_then_vat" | "vat_then_profit";
  setCalcSequence: (seq: "profit_then_vat" | "vat_then_profit") => void;
  previewData: PreviewData | null;
  realSimulationRows: Array<{
    name: string;
    base: string;
    profitVal: string;
    vatVal: string;
    final: string;
  }>;
  saveConfigToStorage: () => void;
  t: (key: string) => string;
}

export const ProfitTaxesTab: React.FC<ProfitTaxesTabProps> = ({
  profitEstimated,
  setProfitEstimated,
  vatRate,
  setVatRate,
  discountPct,
  setDiscountPct,
  vatRegime,
  setVatRegime,
  calcSequence,
  setCalcSequence,
  previewData,
  realSimulationRows,
  saveConfigToStorage,
  t,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full pb-10">
      <div className="space-y-6">
        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">1. Configuração de preços e IVA (por perfil)</h3>
          <div className="grid grid-cols-2 gap-4 items-center">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#64748B]">Lucro estimado %:</label>
              <input
                type="text"
                value={profitEstimated}
                onChange={(e) => setProfitEstimated(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-center font-bold font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#64748B]">IVA %:</label>
              <input
                type="text"
                value={vatRate}
                onChange={(e) => setVatRate(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-center font-bold font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#64748B]">Desconto %:</label>
              <input
                type="text"
                value={discountPct}
                onChange={(e) => setDiscountPct(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-center font-bold font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#64748B]">Lucro obtido % (Automático):</label>
              <input
                type="text"
                readOnly
                value={Math.max(0, (parseFloat(profitEstimated) || 0) - (parseFloat(discountPct) || 0)).toFixed(1)}
                className="w-full bg-slate-100 border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-center font-bold font-mono text-emerald-700 cursor-not-allowed"
              />
            </div>
          </div>
          <div className="pt-2">
            <button
              onClick={saveConfigToStorage}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-1.5 rounded text-xs font-bold transition cursor-pointer shadow-xs"
            >
              {t("save")}
            </button>
          </div>
        </div>

        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">2. Selecionar o regime de IVA</h3>
          <div className="space-y-2.5 text-xs">
            <label className="flex items-center space-x-2.5 cursor-pointer font-medium">
              <input
                type="radio"
                name="vat_regime"
                checked={vatRegime === "company"}
                onChange={() => setVatRegime("company")}
                className="w-4 h-4 text-[#2563EB]"
              />
              <span>a) Empresa com IVA</span>
            </label>
            <label className="flex items-center space-x-2.5 cursor-pointer font-medium">
              <input
                type="radio"
                name="vat_regime"
                checked={vatRegime === "exempt"}
                onChange={() => setVatRegime("exempt")}
                className="w-4 h-4 text-[#2563EB]"
              />
              <span>b) Isenta de IVA</span>
            </label>
          </div>
        </div>

        <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-5 space-y-3 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">3. Selecionar a sequência de aplicação</h3>
          <div className="space-y-2.5 text-xs">
            <label className="flex items-center space-x-2.5 cursor-pointer font-medium">
              <input
                type="radio"
                name="calc_seq"
                checked={calcSequence === "profit_then_vat"}
                onChange={() => setCalcSequence("profit_then_vat")}
                className="w-4 h-4 text-[#2563EB]"
              />
              <span>a) Preço » Lucro obtido » IVA</span>
            </label>
            <label className="flex items-center space-x-2.5 cursor-pointer font-medium">
              <input
                type="radio"
                name="calc_seq"
                checked={calcSequence === "vat_then_profit"}
                onChange={() => setCalcSequence("vat_then_profit")}
                className="w-4 h-4 text-[#2563EB]"
              />
              <span>b) Preço » IVA » Lucro obtido</span>
            </label>
          </div>
        </div>
      </div>

      <div className="border border-[#CBD5E1] rounded-lg p-5 flex flex-col bg-[#F8FAFC] h-full shadow-xs">
        <h3 className="text-xs font-bold text-[#1E3A8A] mb-3 uppercase tracking-wider">
          Verificação em Tempo Real ({previewData ? `${previewData.total_rows} produtos` : "Nenhum CSV carregado"})
        </h3>
        <div className="flex-1 bg-white border border-[#CBD5E1] rounded p-2 overflow-auto">
          {previewData && realSimulationRows.length > 0 ? (
            <table className="w-full text-left text-xs text-[#1E293B]">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-[#F1F5F9]">
                  <th className="p-2 font-semibold">Nome do Produto</th>
                  <th className="p-2 font-semibold">Preço Fornecedor</th>
                  <th className="p-2 font-semibold">Lucro Obtido</th>
                  <th className="p-2 font-semibold">IVA ({vatRate}%)</th>
                  <th className="p-2 font-semibold text-[#2563EB]">Preço Final</th>
                </tr>
              </thead>
              <tbody>
                {realSimulationRows.map((r, i) => (
                  <tr key={i} className="border-b border-[#F1F5F9] hover:bg-[#F8FAFC]">
                    <td className="p-2 truncate max-w-[180px]">{r.name}</td>
                    <td className="p-2 font-mono">{r.base} €</td>
                    <td className="p-2 font-mono text-emerald-600">+{r.profitVal} €</td>
                    <td className="p-2 font-mono text-slate-500">+{r.vatVal} €</td>
                    <td className="p-2 font-mono font-bold text-[#2563EB]">{r.final} €</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="h-full flex items-center justify-center p-8 text-center">
              <span className="text-xs text-[#64748B] italic">
                Carregue um ficheiro CSV na aba "Novo Ficheiro" para ver a simulação de preços em tempo real.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
