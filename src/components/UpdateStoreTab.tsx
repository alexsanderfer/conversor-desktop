import React from "react";
import { ReactCompareSlider } from "react-compare-slider";

interface UpdateStoreTabProps {
  storeExportPath: string;
  setStoreExportPath: (path: string) => void;
  supplierStorePath: string;
  setSupplierStorePath: (path: string) => void;
  handleSelectFile: (type: "novo" | "store" | "supplier") => void;
  t: (key: string) => string;
}

export const UpdateStoreTab: React.FC<UpdateStoreTabProps> = ({
  storeExportPath,
  setStoreExportPath,
  supplierStorePath,
  setSupplierStorePath,
  handleSelectFile,
  t,
}) => {
  return (
    <div className="space-y-4 flex-1 flex flex-col h-full">
      <div className="space-y-2 shrink-0 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold w-48">{t("storeExport")}</span>
          <input
            type="text"
            value={storeExportPath}
            onChange={(e) => setStoreExportPath(e.target.value)}
            placeholder="Caminho do export da loja Jumpseller..."
            className="flex-1 bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          />
          <button
            onClick={() => handleSelectFile("store")}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-1.5 rounded text-xs font-bold transition cursor-pointer shrink-0"
          >
            {t("chooseFile")}
          </button>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold w-48">{t("supplierFile")}</span>
          <input
            type="text"
            value={supplierStorePath}
            onChange={(e) => setSupplierStorePath(e.target.value)}
            placeholder="Caminho do ficheiro do fornecedor..."
            className="flex-1 bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          />
          <button
            onClick={() => handleSelectFile("supplier")}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-1.5 rounded text-xs font-bold transition cursor-pointer shrink-0"
          >
            {t("chooseFile")}
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-[350px] border border-[#CBD5E1] rounded-lg overflow-hidden shadow-sm bg-[#F8FAFC]">
        <ReactCompareSlider
          className="h-full w-full"
          itemOne={
            <div className="h-full w-full p-4 flex flex-col bg-[#F8FAFC]">
              <h3 className="text-xs font-bold text-[#1E3A8A] mb-2">📁 FORNECEDOR ORIGINAL</h3>
              <div className="flex-1 bg-white border border-[#CBD5E1] rounded p-2 overflow-auto flex items-center justify-center">
                <span className="text-xs text-[#64748B] italic">Nenhum ficheiro carregado</span>
              </div>
            </div>
          }
          itemTwo={
            <div className="h-full w-full p-4 flex flex-col bg-[#EFF6FF]">
              <h3 className="text-xs font-bold text-[#1E3A8A] mb-2">⚙️ PREVIEW CONVERTIDO (Jumpseller)</h3>
              <div className="flex-1 bg-white border border-[#CBD5E1] rounded p-2 overflow-auto flex items-center justify-center">
                <span className="text-xs text-[#64748B] italic">Nenhum ficheiro processado</span>
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
};
