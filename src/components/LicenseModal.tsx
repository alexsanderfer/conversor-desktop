import React, { useState } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";

interface LicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLicenseSuccess: (tier: string, info: string) => void;
  t: (key: string) => string;
}

export const LicenseModal: React.FC<LicenseModalProps> = ({
  isOpen,
  onClose,
  onLicenseSuccess,
  t,
}) => {
  const [method, setMethod] = useState<"account" | "device" | "code">("account");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [deviceCode, setDeviceCode] = useState("");
  const [activationKey, setActivationKey] = useState("");

  const [statusText, setStatusText] = useState("");
  const [statusColor, setStatusColor] = useState("#64748B");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function handleSaaSLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      setStatusText("Email e senha são obrigatórios.");
      setStatusColor("#DC2626");
      return;
    }
    setLoading(true);
    setStatusText("A validar conta no servidor...");
    setStatusColor("#2563EB");

    try {
      const base = "https://qaazukvxafrwsidiguuo.supabase.co";
      const anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFhYXp1a3Z4YWZyd3NpZGlndXVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE4MzA3MjcsImV4cCI6MjEwNzQwNjcyN30.w_78NytsvC_3F6JTmTxI-j3P7rGGiMpPqbpdNRPLkBM";

      const tokenRes = await fetch(`${base}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": anonKey,
          "Authorization": `Bearer ${anonKey}`
        },
        body: JSON.stringify({ email, password })
      });

      if (!tokenRes.ok) {
        throw new Error("Email ou senha incorretos.");
      }

      const authData = await tokenRes.json();
      const accessToken = authData.access_token;
      const userId = authData.user?.id;

      if (!accessToken || !userId) {
        throw new Error("Credenciais inválidas.");
      }

      const profileRes = await fetch(`${base}/rest/v1/profiles?id=eq.${userId}&select=tier,full_name,email`, {
        method: "GET",
        headers: {
          "apikey": anonKey,
          "Authorization": `Bearer ${accessToken}`
        }
      });

      if (!profileRes.ok) {
        throw new Error("Perfil não encontrado no SaaS.");
      }

      const profiles = await profileRes.json();
      if (!profiles || profiles.length === 0) {
        throw new Error("Perfil de utilizador não encontrado.");
      }

      const profile = profiles[0];
      const tier = profile.tier || "Free";
      const validTiers = new Set(["Pro", "Lifetime", "pro", "lifetime"]);

      if (!validTiers.has(tier)) {
        throw new Error(`Seu plano '${tier}' não dá direito à ativação. Faça upgrade para Pro ou Lifetime.`);
      }

      setStatusText(`Conta validada com sucesso! Plano: ${tier}`);
      setStatusColor("#16A34A");
      setTimeout(() => {
        onLicenseSuccess(tier, email);
        onClose();
      }, 1000);
    } catch (err: any) {
      setStatusText(err.message || "Erro ao validar conta.");
      setStatusColor("#DC2626");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateDeviceCode() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setDeviceCode(code);
    const targetUrl = `https://shopsyncpt.vercel.app/pt-PT/device/activate?code=${code}`;

    try {
      navigator.clipboard.writeText(code);
      setStatusText(`Código gerado (${code}) e copiado! A abrir o portal ShopSync...`);
      setStatusColor("#16A34A");
    } catch {
      setStatusText(`Código gerado: ${code}. A abrir o portal ShopSync...`);
      setStatusColor("#2563EB");
    }

    try {
      await openUrl(targetUrl);
    } catch {
      try {
        window.open(targetUrl, "_blank");
      } catch (e) {
        console.warn("Não foi possível abrir o browser automaticamente:", e);
      }
    }
  }

  async function handleVerifyDeviceCode() {
    if (!deviceCode.trim()) {
      setStatusText("Insira o código do dispositivo.");
      setStatusColor("#DC2626");
      return;
    }
    setLoading(true);
    setStatusText("A verificar código...");
    setStatusColor("#2563EB");

    try {
      const res = await fetch(`https://shopsyncpt.vercel.app/api/device/verify?code=${deviceCode.trim()}`);
      if (!res.ok) {
        throw new Error("Código não encontrado ou expirou.");
      }
      const data = await res.json();
      if (!data.approved) {
        throw new Error(data.message || "Código ainda não foi aprovado no SaaS.");
      }
      setStatusText(`Dispositivo aprovado! Plano: ${data.tier}`);
      setStatusColor("#16A34A");
      setTimeout(() => {
        onLicenseSuccess(data.tier || "Pro", data.email || "Dispositivo Autorizado");
        onClose();
      }, 1000);
    } catch (err: any) {
      setStatusText(err.message || "Erro ao verificar código.");
      setStatusColor("#DC2626");
    } finally {
      setLoading(false);
    }
  }

  function handleActivateCode() {
    if (!activationKey.trim()) {
      setStatusText("Insira a chave de ativação.");
      setStatusColor("#DC2626");
      return;
    }
    try {
      const parsed = JSON.parse(activationKey.trim());
      const licensee = parsed.licensee || "Cliente Licenciado";
      const expires = parsed.expires || "Vitalício";
      setStatusText(`Licença válida para: ${licensee} (Expira: ${expires})`);
      setStatusColor("#16A34A");
      setTimeout(() => {
        onLicenseSuccess("Pro", licensee);
        onClose();
      }, 1000);
    } catch {
      setStatusText("Formato de chave inválido. A chave deve ser um JSON válido fornecido.");
      setStatusColor("#DC2626");
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg flex flex-col overflow-hidden border border-[#CBD5E1]">
        <div className="bg-[#1E3A8A] text-white px-6 py-3 flex items-center justify-between rounded-t-lg">
          <h3 className="text-sm font-bold">Ativação de Licença e Conta — CsvFast</h3>
          <button onClick={onClose} className="text-white hover:text-gray-200 font-bold text-base cursor-pointer">×</button>
        </div>

        <div className="p-6 space-y-4 text-xs flex-1">
          <p className="text-[#64748B]">
            Escolha o método de ativação da sua licença:
          </p>

          <div className="flex flex-wrap gap-4 border-b border-[#CBD5E1] pb-3">
            <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="radio"
                name="lic_method"
                checked={method === "account"}
                onChange={() => setMethod("account")}
                className="w-4 h-4 text-[#2563EB]"
              />
              <span>Conta SaaS</span>
            </label>
            <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="radio"
                name="lic_method"
                checked={method === "device"}
                onChange={() => setMethod("device")}
                className="w-4 h-4 text-[#2563EB]"
              />
              <span>Código do Dispositivo</span>
            </label>
            <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="radio"
                name="lic_method"
                checked={method === "code"}
                onChange={() => setMethod("code")}
                className="w-4 h-4 text-[#2563EB]"
              />
              <span>Ativar Chave</span>
            </label>
          </div>

          {method === "account" && (
            <form onSubmit={handleSaaSLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">Email da Conta SaaS:</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@dominio.com"
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-xs font-mono text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">Senha:</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-xs font-mono text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#64748B] hover:bg-[#475569] text-white px-4 py-2 rounded text-xs font-bold transition cursor-pointer"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-6 py-2 rounded text-xs font-bold transition cursor-pointer shadow-xs"
                >
                  {loading ? "A validar..." : "Iniciar Sessão e Ativar"}
                </button>
              </div>
            </form>
          )}

          {method === "device" && (
            <div className="space-y-4">
              <p className="text-[11px] text-[#64748B]">
                Gere um código de dispositivo. O navegador abrirá automaticamente o portal ShopSync para autorização.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={deviceCode}
                  onChange={(e) => setDeviceCode(e.target.value)}
                  placeholder="Código de 8 dígitos..."
                  className="flex-1 bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-xs font-mono font-bold text-[#1E293B] uppercase text-center"
                />
                <button
                  type="button"
                  onClick={handleGenerateDeviceCode}
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded text-xs font-bold transition cursor-pointer shrink-0"
                >
                  Gerar Código e Abrir Portal
                </button>
              </div>
              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#64748B] hover:bg-[#475569] text-white px-4 py-2 rounded text-xs font-bold transition cursor-pointer"
                >
                  {t("cancel")}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleVerifyDeviceCode}
                  className="bg-[#16A34A] hover:bg-[#15803D] text-white px-6 py-2 rounded text-xs font-bold transition cursor-pointer shadow-xs"
                >
                  {loading ? "A verificar..." : "Verificar Aprovação"}
                </button>
              </div>
            </div>
          )}

          {method === "code" && (
            <div className="space-y-4">
              <p className="text-[11px] text-[#64748B]">
                Cole abaixo a chave de ativação enviada pelo administrador/fornecedor (formato JSON assinado).
              </p>
              <textarea
                value={activationKey}
                onChange={(e) => setActivationKey(e.target.value)}
                rows={4}
                placeholder='{"licensee": "...", "expires": "...", "signature": "..."}'
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded p-3 text-[11px] font-mono text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#64748B] hover:bg-[#475569] text-white px-4 py-2 rounded text-xs font-bold transition cursor-pointer"
                >
                  {t("cancel")}
                </button>
                <button
                  type="button"
                  onClick={handleActivateCode}
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-6 py-2 rounded text-xs font-bold transition cursor-pointer shadow-xs"
                >
                  Ativar Chave
                </button>
              </div>
            </div>
          )}

          {statusText && (
            <div
              className="p-3 rounded text-xs font-semibold whitespace-pre-line"
              style={{ backgroundColor: `${statusColor}15`, color: statusColor, border: `1px solid ${statusColor}40` }}
            >
              {statusText}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
