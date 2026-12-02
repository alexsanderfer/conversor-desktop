import React from "react";
import { ReactCompareSlider } from "react-compare-slider";
import { PreviewData } from "../types";

interface NewFileTabProps {
  filePath: string;
  setFilePath: (path: string) => void;
  previewData: PreviewData | null;
  setPreviewData: (data: PreviewData | null) => void;
  convertedPreviewData: PreviewData | null;
  setConvertedPreviewData: (data: PreviewData | null) => void;
  loadingPreview: boolean;
  excludeUnavailable: boolean;
  setExcludeUnavailable: (val: boolean) => void;
  conversionResult: string | null;
  activeProfile: string;
  setActiveProfile: (p: string) => void;
  profiles: string[];
  setIsMappingModalOpen: (val: boolean) => void;
  handleSelectFile: (type: "novo" | "store" | "supplier") => void;
  handleConvert: () => void;
  t: (key: string) => string;
}

export const NewFileTab: React.FC<NewFileTabProps> = ({
  filePath,
  setFilePath,
  previewData,
  setPreviewData,
  convertedPreviewData,
  setConvertedPreviewData,
  loadingPreview,
  excludeUnavailable,
  setExcludeUnavailable,
  conversionResult,
  activeProfile,
  setActiveProfile,
  profiles,
  setIsMappingModalOpen,
  handleSelectFile,
  handleConvert,
  t,
}) => {
  return (
    <div className="space-y-4 flex-1 flex flex-col h-full">
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold whitespace-nowrap">{t("csvInput")}</span>
        <input
          type="text"
          value={filePath}
          onChange={(e) => setFilePath(e.target.value)}
          placeholder="Caminho do ficheiro CSV..."
          className="flex-1 bg-white border border-[#CBD5E1] rounded px-3 py-1.5 text-xs text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
        />
        <button
          onClick={() => handleSelectFile("novo")}
          disabled={loadingPreview}
          className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-1.5 rounded text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
        >
          {loadingPreview ? "A carregar..." : t("chooseFile")}
        </button>
        <button
          onClick={() => {
            setFilePath("");
            setPreviewData(null);
            setConvertedPreviewData(null);
          }}
          className="bg-[#64748B] hover:bg-[#475569] text-white px-4 py-1.5 rounded text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
        >
          {t("clear")}
        </button>
      </div>

      <div className="flex-1 min-h-[380px] border border-[#CBD5E1] rounded-lg overflow-hidden shadow-sm bg-[#F8FAFC]">
        <ReactCompareSlider
          className="h-full w-full"
          itemOne={
            <div className="h-full w-full p-4 flex flex-col bg-[#F8FAFC]">
              <h3 className="text-xs font-bold text-[#1E3A8A] mb-2 flex items-center gap-1.5">
                <span>📁</span> CSV ORIGINAL ({previewData ? previewData.total_rows : 0} linhas)
              </h3>
              <div className="flex-1 bg-white border border-[#CBD5E1] rounded p-2 overflow-auto">
                {previewData ? (
                  <table className="w-full text-left text-[11px] text-[#1E293B]">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] bg-[#F1F5F9]">
                        {previewData.headers.map((h, i) => (
                          <th key={i} className="p-1 font-semibold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.rows.map((r, ri) => (
                        <tr key={ri} className="border-b border-[#F1F5F9] hover:bg-[#F8FAFC]">
                          {previewData.headers.map((h, ci) => (
                            <td key={ci} className="p-1 truncate max-w-[120px]">
                              {r[h]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <span className="text-xs text-[#64748B] italic">Nenhum ficheiro carregado</span>
                )}
              </div>
            </div>
          }
          itemTwo={
            <div className="h-full w-full p-4 flex flex-col bg-[#EFF6FF]">
              <h3 className="text-xs font-bold text-[#1E3A8A] mb-2 flex items-center gap-1.5">
                <span>⚙️</span> PREVIEW CONVERTIDO (Jumpseller) ({convertedPreviewData ? convertedPreviewData.total_rows : 0} linhas)
              </h3>
              <div className="flex-1 bg-white border border-[#CBD5E1] rounded p-2 overflow-auto">
                {convertedPreviewData ? (
                  <table className="w-full text-left text-[11px] text-[#1E293B]">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] bg-[#DBEAFE]">
                        {convertedPreviewData.headers.map((h, i) => (
                          <th key={i} className="p-1 font-semibold text-[#2563EB]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {convertedPreviewData.rows.map((r, ri) => (
                        <tr key={ri} className="border-b border-[#F1F5F9] hover:bg-[#F8FAFC]">
                          {convertedPreviewData.headers.map((h, ci) => (
                            <td key={ci} className="p-1 truncate max-w-[120px]">
                              {r[h]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <span className="text-xs text-[#64748B] italic">Nenhum ficheiro convertido</span>
                )}
              </div>
            </div>
          }
        />
      </div>

      <div className="flex items-center justify-between pt-2">
        <label className="flex items-center space-x-2 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={excludeUnavailable}
            onChange={(e) => setExcludeUnavailable(e.target.checked)}
            className="rounded border-[#CBD5E1] w-4 h-4 text-[#2563EB]"
          />
          <span>{t("excludeUnavailable")}</span>
        </label>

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
            onClick={() => setIsMappingModalOpen(true)}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-1.5 rounded text-xs font-bold transition cursor-pointer shadow-xs"
          >
            {t("mapFields")}
          </button>
          <button
            onClick={handleConvert}
            className="bg-[#16A34A] hover:bg-[#15803D] text-white px-6 py-1.5 rounded text-xs font-bold transition cursor-pointer shadow-xs"
          >
            {t("convert")}
          </button>
        </div>
      </div>

      {conversionResult && (
        <div className="bg-[#EFF6FF] border border-[#2563EB] p-3 rounded text-xs text-[#1E3A8A]">
          {conversionResult}
        </div>
      )}
    </div>
  );
};
