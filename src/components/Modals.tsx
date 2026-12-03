import React, { useState } from "react";
import { MAPPING_FIELDS } from "../i18n";

interface MappingModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: string;
  currentMapping: Record<string, string>;
  onUpdateMapping: (key: string, val: string) => void;
  onAutoDetect: () => void;
  onRestoreDefault: () => void;
  onSave: () => void;
  t: (key: string) => string;
}

export const MappingModal: React.FC<MappingModalProps> = ({
  isOpen,
  onClose,
  activeProfile,
  currentMapping,
  onUpdateMapping,
  onAutoDetect,
  onRestoreDefault,
  onSave,
  t,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh]">
        <div className="bg-[#1E3A8A] text-white px-6 py-3 flex items-center justify-between rounded-t-lg">
          <h3 className="text-sm font-bold">Mapear Campos — {activeProfile}</h3>
          <button onClick={onClose} className="text-white hover:text-gray-200 font-bold text-base cursor-pointer">×</button>
        </div>
        <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <p className="text-[#64748B]">
            Associe as colunas do seu CSV aos campos esperados.<br />
            Os campos foram preenchidos automaticamente com base no ficheiro selecionado.<br />
            Deixe em branco para usar o nome esperado tal como está. Digite '-' para ignorar um campo.
          </p>
          <div className="flex justify-end">
            <button
              onClick={onAutoDetect}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-3 py-1 rounded text-xs font-bold transition cursor-pointer"
            >
              {t("autoDetect")}
            </button>
          </div>
          <div className="border border-[#CBD5E1] rounded divide-y divide-[#CBD5E1] bg-[#F8FAFC]">
            {MAPPING_FIELDS.map(f => (
              <div key={f.key} className="flex items-center justify-between p-2.5">
                <span className="font-semibold w-72">{f.label}</span>
                <span className="text-[#64748B] font-mono">&lt;-</span>
                <input
                  type="text"
                  value={currentMapping[f.key] || ""}
                  onChange={(e) => onUpdateMapping(f.key, e.target.value)}
                  className="bg-white border border-[#CBD5E1] rounded px-3 py-1 text-xs w-64 font-mono"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="bg-[#F1F5F9] border-t border-[#CBD5E1] px-6 py-3 flex items-center justify-end gap-3 rounded-b-lg">
          <button
            onClick={onRestoreDefault}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-1.5 rounded text-xs font-bold transition cursor-pointer"
          >
            {t("restoreDefault")}
          </button>
          <button
            onClick={onClose}
            className="bg-[#64748B] hover:bg-[#475569] text-white px-4 py-1.5 rounded text-xs font-bold transition cursor-pointer"
          >
            {t("cancel")}
          </button>
          <button
            onClick={onSave}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-6 py-1.5 rounded text-xs font-bold transition cursor-pointer"
          >
            {t("save")}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ChangelogModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: (key: string) => string;
}

export const ChangelogModal: React.FC<ChangelogModalProps> = ({ isOpen, onClose, t }) => {
  const [showOlderUpdates, setShowOlderUpdates] = useState(false);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white text-[#1E293B] border border-[#CBD5E1] rounded-lg shadow-xl w-full max-w-xl flex flex-col max-h-[85vh] overflow-hidden">
        <div className="bg-[#1E3A8A] text-white px-6 py-3 flex items-center justify-between rounded-t-lg">
          <h3 className="text-sm font-bold">{t("changelogTitle")}</h3>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 font-bold text-base cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[#2563EB] font-bold text-sm">v0.6.34</span>
                <span className="bg-[#166534] text-[#22C55E] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">{t("latest")}</span>
              </div>
              <span className="text-[#64748B] text-[11px]">2026-12-03</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-[#334155]">
              <li>Integração robusta com `@tauri-apps/plugin-opener` para abertura correta de links externos (WhatsApp e Portal ShopSync).</li>
              <li>Aprimoramento do fluxo de auto-atualização para garantir a reabertura automática da aplicação após a instalação.</li>
            </ul>
          </div>
          <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[#64748B] font-bold text-sm">v0.6.33</span>
              </div>
              <span className="text-[#64748B] text-[11px]">2026-12-03</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-[#334155]">
              <li>Remoção do painel de geração de chaves admin da interface do utilizador final para garantir segurança.</li>
              <li>Atualização do fundo do modal de Changelog para paridade visual com os restantes modais da aplicação.</li>
            </ul>
          </div>
          <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[#64748B] font-bold text-sm">v0.6.32</span>
              </div>
              <span className="text-[#64748B] text-[11px]">2026-12-03</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-[#334155]">
              <li>Implementação do sistema de ocultar/mostrar atualizações anteriores no Changelog, em paridade com o design solicitado.</li>
              <li>Correção na listagem de categorias únicas e subcategorias (preservando hierarquias completas).</li>
            </ul>
          </div>
          <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[#1E3A8A] font-bold text-sm">v0.6.30</span>
              </div>
              <span className="text-[#64748B] text-[11px]">2026-12-02</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-[#334155]">
              <li>Remoção do prefixo SKU padrão "VIP-", permitindo configurações personalizadas vazias e persistência correta por fornecedor.</li>
            </ul>
          </div>

          {showOlderUpdates && (
            <>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.29</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Correção no motor de conversão backend (Rust): suporte a colunas de referência como 'referencia' (além de ref, sku, codigo) evitando SKUs fixos em "VIP-000", e leitura correta das colunas reais de categoria do CSV ('categoria', 'subcategoria', 'familia_principal') em vez de classificação genérica.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.28</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Parser CSV consciente de aspas.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.27</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Resolução dinâmica de colunas do CSV.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.26</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Correção na auto-deteção e busca de colunas no preview.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.25</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Implementação completa do sistema de gestão de licenças e contas (LicenseModal) em paridade com o projeto Python original.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.24</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Preparação da infraestrutura de build para Tauri v2.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.23</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Correção na auto-deteção de mapeamento de campos: prioriza nomes corretos das colunas (familia_principal) em vez de IDs numéricos (familia).</li>
                  <li>Aprimoramento do tratamento e limpeza de strings de categorias e subcategorias.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.22</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Refatoração e modularização completa da arquitetura frontend: todos os separadores da aplicação foram isolados em componentes dedicados sob src/components/.</li>
                  <li>Aprimoramento da manutenibilidade, separação de responsabilidades e clareza do código.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.21</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Remoção da menção ao UploadHaven no cartão Sobre e atualização para o subtexto oficial do sistema de conversão.</li>
                  <li>Ajustes de usabilidade e refinamento no layout da aba Definições.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.20</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-02</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Refatoração completa do layout da aba Definições (Settings) com grid responsivo de 2 colunas para melhor aproveitamento do espaço em ecrãs amplos.</li>
                  <li>Correções de usabilidade e otimizações gerais na interface.</li>
                </ul>
              </div>
              <div className="space-y-1.5 border-b border-[#CBD5E1] pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[#64748B] font-bold text-sm">v0.6.19</span>
                  </div>
                  <span className="text-[#64748B] text-[11px]">2026-12-01</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                  <li>Migração completa e de alta performance da aplicação para Rust nativo e Tauri v2 com interface React 19.</li>
                  <li>Suporte a múltiplos perfis de fornecedores com armazenamento em storage local persistente.</li>
                  <li>Mapeamento de categorias e prefixo SKU dinâmicos por fornecedor.</li>
                </ul>
              </div>
            </>
          )}
        </div>
        <div className="bg-[#F1F5F9] border-t border-[#CBD5E1] p-3 flex justify-center rounded-b-lg">
          <button
            onClick={() => setShowOlderUpdates(!showOlderUpdates)}
            className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-2 rounded text-xs font-bold transition cursor-pointer shadow-xs"
          >
            {showOlderUpdates ? "Hide older updates" : "Show older updates"}
          </button>
        </div>
      </div>
    </div>
  );
};
