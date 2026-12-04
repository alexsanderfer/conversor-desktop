import { useState, useRef, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getVersion } from "@tauri-apps/api/app";
import { listen } from "@tauri-apps/api/event";
import { open } from "@tauri-apps/plugin-dialog";
import { PreviewData, AppConfig, TabType, MassiveRule, HighlightRule, BrandRule, ConversionMode } from "./types";
import { TRANSLATIONS } from "./i18n";
import { MappingModal, ChangelogModal } from "./components/Modals";
import { SettingsTab } from "./components/SettingsTab";
import { LicenseModal } from "./components/LicenseModal";
import { SuppliersTab } from "./components/SuppliersTab";
import { NewFileTab } from "./components/NewFileTab";
import { UpdateStoreTab } from "./components/UpdateStoreTab";
import { ProfitTaxesTab } from "./components/ProfitTaxesTab";
import { SkuPrefixTab } from "./components/SkuPrefixTab";
import { CategoriesITab } from "./components/CategoriesITab";
import { CategoriesMTab } from "./components/CategoriesMTab";
import { HighlightsTab } from "./components/HighlightsTab";
import { BrandsTab } from "./components/BrandsTab";
import "./App.css";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("novo_ficheiro");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fornecedores State
  const [profiles, setProfiles] = useState<string[]>(["Padrão"]);
  const [activeProfile, setActiveProfile] = useState<string>("Padrão");

  // Novo Ficheiro State
  const [filePath, setFilePath] = useState("");
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [convertedPreviewData, setConvertedPreviewData] = useState<PreviewData | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [excludeUnavailable, setExcludeUnavailable] = useState(false);
  const [conversionResult, setConversionResult] = useState<string | null>(null);
  const [conversionMode, setConversionMode] = useState<ConversionMode>("all");
  const [showConversionDialog, setShowConversionDialog] = useState(false);

  // Mapear Campos Modal State
  const [isMappingModalOpen, setIsMappingModalOpen] = useState(false);
  const [isChangelogModalOpen, setIsChangelogModalOpen] = useState(false);

  const [fieldMappings, setFieldMappings] = useState<Record<string, Record<string, string>>>({
    "Padrão": {
      design: "design",
      codigo: "codigo",
      ref: "ref",
      familia_principal: "familia_principal",
      sub_familia: "sub_familia",
      desc1: "desc1"
    }
  });

  const currentMapping = fieldMappings[activeProfile] || {
    design: "design",
    codigo: "codigo",
    ref: "ref",
    familia_principal: "familia_principal",
    sub_familia: "sub_familia",
    desc1: "desc1"
  };

  function updateCurrentMapping(key: string, val: string) {
    setFieldMappings({
      ...fieldMappings,
      [activeProfile]: {
        ...currentMapping,
        [key]: val
      }
    });
  }

  function autoDetectMapping(headers: string[]) {
    const newMapping: Record<string, string> = { ...currentMapping };
    const lowerHeaders = headers.map(h => h.toLowerCase().trim());

    // Prevent matching "familia" (ID) before "familia_principal" (name)
    const preferredMap: Record<string, string[]> = {
      familia_principal: ["familia_principal", "categoria", "category"],
      sub_familia: ["sub_familia", "subcategoria", "sub"],
      ref: ["referencia", "ref", "sku", "codigo_artigo"],
      design: ["design", "nome", "titulo", "title", "artigo"],
      codigo: ["codigo", "codbarras", "barcode", "ean"],
      preco: ["preco", "price", "custo"],
      stock: ["stock", "quantidade", "qtd"],
      marca: ["marca", "brand"]
    };

    for (const [fieldKey, syns] of Object.entries(preferredMap)) {
      for (const syn of syns) {
        const foundIdx = lowerHeaders.findIndex(h => h === syn);
        if (foundIdx !== -1) {
          newMapping[fieldKey] = headers[foundIdx];
          break;
        }
      }
    }

    // Fallback matching
    headers.forEach((h) => {
      const lh = h.toLowerCase().trim();
      if (!newMapping.design && (lh.includes("nome") || lh.includes("design") || lh.includes("title"))) newMapping.design = h;
      if (!newMapping.codigo && (lh.includes("cod") || lh.includes("barras"))) newMapping.codigo = h;
      if (!newMapping.ref && (lh.includes("ref") || lh.includes("sku"))) newMapping.ref = h;
      if (!newMapping.familia_principal && (lh.includes("familia_principal") || lh.includes("categoria") || lh.includes("category"))) newMapping.familia_principal = h;
      if (!newMapping.sub_familia && (lh.includes("sub_familia") || lh.includes("subcat"))) newMapping.sub_familia = h;
      if (!newMapping.desc1 && lh.includes("desc")) newMapping.desc1 = h;
      if (!newMapping.preco && (lh.includes("prec") || lh.includes("custo"))) newMapping.preco = h;
      if (!newMapping.stock && (lh.includes("stock") || lh.includes("qtd"))) newMapping.stock = h;
      if (!newMapping.marca && (lh.includes("marca") || lh.includes("brand"))) newMapping.marca = h;
    });

    setFieldMappings({
      ...fieldMappings,
      [activeProfile]: newMapping
    });
  }

  // Atualizar Loja State
  const [storeExportPath, setStoreExportPath] = useState("");
  const [supplierStorePath, setSupplierStorePath] = useState("");

  // Lucro e Taxas State
  const [profitEstimated, setProfitEstimated] = useState("40.0");
  const [vatRate, setVatRate] = useState("23.0");
  const [discountPct, setDiscountPct] = useState("15.0");
  const [obtainedProfit, setObtainedProfit] = useState("25.0");
  const [vatRegime, setVatRegime] = useState<"company" | "exempt">("exempt");
  const [calcSequence, setCalcSequence] = useState<"profit_then_vat" | "vat_then_profit">("vat_then_profit");

  // Prefixo SKU State
  const [skuPrefixes, setSkuPrefixes] = useState<Record<string, string>>({});
  const skuPrefix = skuPrefixes[activeProfile] || "";

  function setSkuPrefix(val: string) {
    setSkuPrefixes({ ...skuPrefixes, [activeProfile]: val });
  }

  // Categorias I State
  const [parentCategories, setParentCategories] = useState<string[]>([]);
  const [parentSubcat, setParentSubcat] = useState<Record<string, string[]>>(() => {
    const saved = localStorage.getItem("conversor_parent_subcats");
    return saved ? JSON.parse(saved) : {};
  });
  const [categoryRules, setCategoryRules] = useState<string[]>([]);
  const [categorySearch] = useState("");

  // Categorias M State
  const [massiveRules, setMassiveRules] = useState<MassiveRule[]>([]);

  // Destaques State
  const [highlightRules, setHighlightRules] = useState<HighlightRule[]>([]);

  // Marcas State
  const [brandRules, setBrandRules] = useState<BrandRule[]>([]);
  const [brandParentCategories, setBrandParentCategories] = useState<string[]>([]);

  // Definições State
  const [appLanguage, setAppLanguage] = useState("pt-PT");
  const [autoCheckUpdates, setAutoCheckUpdates] = useState(true);
  const [startMaximized, setStartMaximized] = useState(true);
  // License State
  const [isLicensed, setIsLicensed] = useState(true);
  const [licenseTier, setLicenseTier] = useState("Pro");
  const [licenseInfo, setLicenseInfo] = useState("Alexsander Fernandes");
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);

  const [appVersion, setAppVersion] = useState("v0.6.29");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateProgress, setUpdateProgress] = useState(0);
  const [updateStatusText, setUpdateStatusText] = useState("");
  const [pendingUpdateVersion, setPendingUpdateVersion] = useState<string | null>(null);
  const [updateDownloadUrl, setUpdateDownloadUrl] = useState<string | null>(null);
  const [availableUpdateVersion, setAvailableUpdateVersion] = useState<string | null>(null);

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    async function setupProgressListener() {
      try {
        const un = await listen<number>("download-progress", (event) => {
          const p = event.payload;
          setUpdateProgress(p);
          setUpdateStatusText(`Atualizando: ${p}% (A transferir atualização...)`);
        });
        unlisten = un;
      } catch (e) {
        console.warn("Falha ao registrar listener de progresso:", e);
      }
    }
    setupProgressListener();
    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  useEffect(() => {
    if (startMaximized) {
      import("@tauri-apps/api/window").then(({ getCurrentWindow }) => {
        getCurrentWindow().maximize().catch(() => {});
      }).catch(() => {});
    }
  }, [startMaximized]);

  useEffect(() => {
    async function initVersion() {
      let currentAppVer = "v0.6.29";
      try {
        const localV = await getVersion();
        if (localV) {
          currentAppVer = localV.startsWith("v") ? localV : `v${localV}`;
          setAppVersion(currentAppVer);
        }
      } catch (e) {
        console.warn("Não foi possível obter versão local via Tauri:", e);
      }

      try {
        const res = await fetch(`https://api.github.com/repos/alexsanderfer/conversor-desktop/releases/latest?_t=${Date.now()}`);
        if (res.ok) {
          const data = await res.json();
          const tag = data.tag_name || data.name;
          if (tag) {
            const remoteTag = tag.startsWith("v") ? tag : `v${tag}`;
            if (autoCheckUpdates) {
              const cleanApp = currentAppVer.replace(/^v/, "");
              const cleanRemote = remoteTag.replace(/^v/, "");
              const partsApp = cleanApp.split(".").map(Number);
              const partsRemote = cleanRemote.split(".").map(Number);

              let compResult = 0;
              for (let i = 0; i < Math.max(partsApp.length, partsRemote.length); i++) {
                const p1 = partsApp[i] || 0;
                const p2 = partsRemote[i] || 0;
                if (p1 > p2) { compResult = 1; break; }
                if (p1 < p2) { compResult = -1; break; }
              }
              if (compResult < 0) {
                const assets = data.assets || [];
                const setupAsset = assets.find((a: any) => a.name && a.name === "conversor-tauri.exe") || assets.find((a: any) => a.name && (a.name.includes("-setup.exe") || a.name.endsWith(".exe")));
                if (setupAsset) {
                  setAvailableUpdateVersion(remoteTag);
                  setUpdateDownloadUrl(setupAsset.browser_download_url);
                }
              }
            }
          }
        }
      } catch (e) {
        console.warn("Falha ao obter versão remota do GitHub:", e);
      }
    }
    initVersion();
  }, []);

  async function handleCheckForUpdatesManual() {
    try {
      setUpdateStatusText("Verificando atualizações...");
      const res = await fetch(`https://api.github.com/repos/alexsanderfer/conversor-desktop/releases/latest?_t=${Date.now()}`);
      if (!res.ok) {
        alert("Não foi possível verificar atualizações no momento.");
        return;
      }

      const data = await res.json();
      const remoteTag = data.tag_name || data.name || "";
      const remoteVersion = remoteTag.startsWith("v") ? remoteTag : `v${remoteTag}`;

      const cleanApp = appVersion.replace(/^v/, "");
      const cleanRemote = remoteVersion.replace(/^v/, "");

      const partsApp = cleanApp.split(".").map(Number);
      const partsRemote = cleanRemote.split(".").map(Number);

      let compResult = 0;
      for (let i = 0; i < Math.max(partsApp.length, partsRemote.length); i++) {
        const p1 = partsApp[i] || 0;
        const p2 = partsRemote[i] || 0;
        if (p1 > p2) { compResult = 1; break; }
        if (p1 < p2) { compResult = -1; break; }
      }

      if (compResult < 0) {
        const assets = data.assets || [];
        const setupAsset = assets.find((a: any) => a.name && a.name === "conversor-tauri.exe") || assets.find((a: any) => a.name && (a.name.includes("-setup.exe") || a.name.endsWith(".exe")));

        if (!setupAsset) {
          alert(`Nova versão ${remoteVersion} disponível, mas o instalador não foi encontrado nos assets.`);
          return;
        }

        setPendingUpdateVersion(remoteVersion);
        setUpdateDownloadUrl(setupAsset.browser_download_url);
      } else if (compResult > 0) {
        alert(`Versão atual: ${appVersion}\nVersão mais recente no GitHub: ${remoteVersion}\n\nVocê está em uma versão mais recente (desenvolvimento/pré-release).`);
      } else {
        alert(`Versão atual: ${appVersion}\nVersão mais recente no GitHub: ${remoteVersion}\n\nO aplicativo já está na versão mais recente!`);
      }
    } catch (e) {
      alert("Erro ao verificar atualizações: " + e);
    }
  }

  async function executeInAppUpdate() {
    if (!updateDownloadUrl) return;
    try {
      setIsUpdating(true);
      setPendingUpdateVersion(null);
      setUpdateProgress(0);
      setUpdateStatusText("Atualizando: 0% (A iniciar transferência...)");

      await safeInvoke("download_and_run_installer", { url: updateDownloadUrl });

      setUpdateProgress(100);
      setUpdateStatusText("Atualizando: 100% (Instalado com sucesso! Reabrindo...)");

      setTimeout(() => {
        window.close();
      }, 2000);
    } catch (e) {
      alert("Erro durante a atualização automática: " + e);
      setIsUpdating(false);
    }
  }

  // Destino
  const [destFolder, setDestFolder] = useState("C:/Users/Alexsander/Downloads");

  // Helper de tradução
  const t = (key: string) => {
    return TRANSLATIONS[appLanguage]?.[key] || TRANSLATIONS["pt-PT"][key] || key;
  };

  async function handleSelectDestFolder() {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
      });
      if (selected && typeof selected === 'string') {
        setDestFolder(selected);
      }
    } catch {
      console.warn("Diálogo nativo de pasta indisponível neste ambiente (modo web). Utilize o campo de texto para definir o caminho.");
    }
  }

  async function handleOpenDestFolder() {
    try {
      await safeInvoke("open_path_in_explorer", { path: destFolder });
    } catch (e) {
      alert("Não foi possível abrir a pasta no Explorer: " + e);
    }
  }

  async function safeInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T | null> {
    try {
      if (typeof invoke === 'function') {
        return await invoke<T>(cmd, args);
      }
    } catch (e) {
      console.warn(`Tauri invoke falhou para ${cmd}, usando fallback:`, e);
    }
    if (cmd === "get_app_config") {
      const saved = localStorage.getItem("conversor_app_config");
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
      return {
        active_profile: activeProfile,
        profiles: { [activeProfile]: { sku_prefix: "" } },
        settings: {
          profit_margin: 1.4,
          profit_percentage: 40.0,
          iva_percentage: 23.0,
          shipping_cost: 0.0,
          price_formula: "vat_then_profit",
          language: appLanguage
        }
      } as unknown as T;
    }
    if (cmd === "save_app_config" && args && args.cfg) {
      localStorage.setItem("conversor_app_config", JSON.stringify(args.cfg));
      return true as unknown as T;
    }
    return null;
  }

  useEffect(() => {
    async function loadStorage() {
      const cfg = await safeInvoke<AppConfig>("get_app_config");
      if (cfg && cfg.profiles) {
        const profileList = Object.keys(cfg.profiles);
        if (profileList.length > 0) {
          setProfiles(profileList);
        }
        if (cfg.active_profile && profileList.includes(cfg.active_profile)) {
          setActiveProfile(cfg.active_profile);
        }
        const prefixesMap: Record<string, string> = {};
        const mappingsMap: Record<string, Record<string, string>> = {};
        for (const [pName, pData] of Object.entries(cfg.profiles)) {
          prefixesMap[pName] = (pData && pData["sku_prefix"]) || "";
          const pMap = { ...(pData || {}) };
          delete pMap["sku_prefix"];
          mappingsMap[pName] = pMap;
        }
        setSkuPrefixes(prefixesMap);
        setFieldMappings(mappingsMap);

        if (cfg.settings) {
          setProfitEstimated(cfg.settings.profit_percentage.toString());
          setVatRate(cfg.settings.iva_percentage.toString());
          if (cfg.settings.price_formula) {
            setCalcSequence(cfg.settings.price_formula as "profit_then_vat" | "vat_then_profit");
          }
          if (cfg.settings.language) {
            setAppLanguage(cfg.settings.language);
          }
          if ((cfg.settings as any).start_maximized !== undefined) {
            setStartMaximized((cfg.settings as any).start_maximized);
          }
        }
      }
      const savedRules = localStorage.getItem("conversor_category_rules");
      if (savedRules) {
        try { setCategoryRules(JSON.parse(savedRules)); } catch {}
      }
      const savedMassiveRules = localStorage.getItem("conversor_massive_category_rules");
      if (savedMassiveRules) {
        try { setMassiveRules(JSON.parse(savedMassiveRules)); } catch {}
      }
      const savedHighlightRules = localStorage.getItem("conversor_highlight_rules");
      if (savedHighlightRules) {
        try { setHighlightRules(JSON.parse(savedHighlightRules)); } catch {}
      }
      const savedBrandRules = localStorage.getItem("conversor_brand_rules");
      if (savedBrandRules) {
        try { setBrandRules(JSON.parse(savedBrandRules)); } catch {}
      }
      const savedBrandParentCats = localStorage.getItem("conversor_brand_parent_categories");
      if (savedBrandParentCats) {
        try { setBrandParentCategories(JSON.parse(savedBrandParentCats)); } catch {}
      }
      const savedAppSettings = localStorage.getItem("conversor_app_extra_settings");
      if (savedAppSettings) {
        try {
          const parsed = JSON.parse(savedAppSettings);
          if (parsed.auto_check !== undefined) setAutoCheckUpdates(parsed.auto_check);
          if (parsed.maximized !== undefined) setStartMaximized(parsed.maximized);
          if (parsed.dest_folder !== undefined) setDestFolder(parsed.dest_folder);
        } catch {}
      }
      const savedParents = localStorage.getItem("conversor_parent_categories");
      if (savedParents) {
        try { setParentCategories(JSON.parse(savedParents)); } catch {}
      }
      const savedParentSubcats = localStorage.getItem("conversor_parent_subcats");
      if (savedParentSubcats) {
        try { setParentSubcat(JSON.parse(savedParentSubcats)); } catch {}
      }
      const savedLicense = localStorage.getItem("conversor_license_state");
      if (savedLicense) {
        try {
          const parsed = JSON.parse(savedLicense);
          if (parsed.isLicensed !== undefined) setIsLicensed(parsed.isLicensed);
          if (parsed.tier) setLicenseTier(parsed.tier);
          if (parsed.info) setLicenseInfo(parsed.info);
        } catch {}
      }
    }
    loadStorage();
  }, []);

  async function saveConfigToStorage() {
    try {
      const currentCfg = await safeInvoke<AppConfig>("get_app_config") || {
        active_profile: activeProfile,
        profiles: {},
        settings: {
          profit_margin: 1.4,
          profit_percentage: 40,
          iva_percentage: 23,
          shipping_cost: 0,
          price_formula: calcSequence,
          language: appLanguage
        }
      };

      const profilesMap = currentCfg.profiles || {};
      profiles.forEach(p => {
        if (!profilesMap[p]) profilesMap[p] = {};
        const pMap = { ...(fieldMappings[p] || {}) };
        delete pMap["sku_prefix"];
        for (const [k, v] of Object.entries(pMap)) {
          profilesMap[p][k] = v;
        }
        profilesMap[p]["sku_prefix"] = skuPrefixes[p] || "";
      });

      const updatedCfg: AppConfig = {
        active_profile: activeProfile,
        profiles: profilesMap,
        settings: {
          profit_margin: 1.0 + (parseFloat(profitEstimated) || 40.0) / 100.0,
          profit_percentage: parseFloat(profitEstimated) || 40.0,
          iva_percentage: parseFloat(vatRate) || 23.0,
          shipping_cost: 0.0,
          price_formula: calcSequence,
          language: appLanguage,
          start_maximized: startMaximized,
        } as any
      };

      await safeInvoke("save_app_config", { cfg: updatedCfg });
      localStorage.setItem("conversor_category_rules", JSON.stringify(categoryRules));
      localStorage.setItem("conversor_massive_category_rules", JSON.stringify(massiveRules));
      localStorage.setItem("conversor_highlight_rules", JSON.stringify(highlightRules));
      localStorage.setItem("conversor_brand_rules", JSON.stringify(brandRules));
      localStorage.setItem("conversor_brand_parent_categories", JSON.stringify(brandParentCategories));
      localStorage.setItem("conversor_parent_categories", JSON.stringify(parentCategories));
      localStorage.setItem("conversor_parent_subcats", JSON.stringify(parentSubcat));
      localStorage.setItem("conversor_license_state", JSON.stringify({ isLicensed, tier: licenseTier, info: licenseInfo }));
      localStorage.setItem("conversor_app_extra_settings", JSON.stringify({ auto_check: autoCheckUpdates, maximized: startMaximized, dest_folder: destFolder }));
      alert(t("savedSuccess"));
    } catch (e) {
      alert("Erro ao salvar no storage: " + e);
    }
  }

  async function handleSelectFile(targetType: "novo" | "store" | "supplier" = "novo") {
    setLoadingPreview(true);
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: 'CSV Files', extensions: ['csv', 'txt'] }]
      });
      if (selected && typeof selected === 'string') {
        if (targetType === "store") {
          setStoreExportPath(selected);
        } else if (targetType === "supplier") {
          setSupplierStorePath(selected);
        } else {
          setFilePath(selected);
          const res = await safeInvoke<PreviewData>("load_csv_preview", { filePath: selected });
          if (res) {
            setPreviewData(res);
            autoDetectMapping(res.headers);
          }
          const convRes = await safeInvoke<PreviewData>("convert_csv_preview", {
            filePath: selected,
            discount: parseFloat(discountPct) || 15.0,
            vatRegime: vatRegime,
            sequence: calcSequence
          });
          if (convRes) setConvertedPreviewData(convRes);
        }
      }
    } catch {
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    } finally {
      setLoadingPreview(false);
    }
  }

  function applyCategoryRules(catSource: string, subCatSource: string = "", productName: string = "", brandSource: string = "", subSubCatSource: string = ""): string {
    const rawCat = (catSource || "").trim();
    const rawSub = (subCatSource || "").trim();
    const rawSubSub = (subSubCatSource || "").trim();
    const cleanCat = rawCat.toLowerCase();
    const cleanSub = rawSub.toLowerCase();
    const cleanSubSub = rawSubSub.toLowerCase();
    const cleanName = (productName || "").trim().toLowerCase();
    const cleanBrand = (brandSource || "").trim().toLowerCase();
    const fullHierarchy = `${cleanCat} > ${cleanSub}`.trim();

    if (conversionMode === "marcas" || conversionMode === "all") {
      for (const br of brandRules) {
        const rBrand = br.brand.trim().toLowerCase();
        const rCat = br.category.trim().toLowerCase();
        const rSub = br.subcategory.trim().toLowerCase();

        if (rBrand && rBrand !== cleanBrand) continue;
        if (rCat && rCat !== cleanCat) continue;
        if (rSub && rSub !== cleanSub && !cleanSub.includes(rSub)) continue;

        if (br.parent_category) {
          return `${br.parent_category},${br.parent_category}/${rawCat}${rawSub ? '/' + rawSub : ''}`;
        }
      }
      if (conversionMode === "marcas") return rawSub ? `${rawCat},${rawCat}/${rawSub}` : rawCat;
    }

    if (conversionMode === "destaques" || conversionMode === "all") {
      for (const hr of highlightRules) {
        const kw = hr.keyword.trim().toLowerCase();
        if (kw && (cleanName.includes(kw) || cleanCat.includes(kw) || cleanSub.includes(kw))) {
          return `${hr.parent_category},${hr.parent_category}/${rawCat}${rawSub ? '/' + rawSub : ''}`;
        }
      }
      if (conversionMode === "destaques") return rawSub ? `${rawCat},${rawCat}/${rawSub}` : rawCat;
    }

    if (conversionMode === "categorias_m" || conversionMode === "all") {
      for (const rule of massiveRules) {
        const parent = rule.parent_category;
        const sources = rule.source_categories || [];
        for (const src of sources) {
          const normSrc = src.trim().toLowerCase();
          if (fullHierarchy === normSrc || fullHierarchy.startsWith(normSrc + " > ") || cleanCat === normSrc) {
            if (rule.mapping_mode === 1) {
              return `${parent},${parent}/${rawCat}${rawSub ? '/' + rawSub : ''}`;
            } else {
              return `${parent}${rawSub ? '/' + rawSub : ''}`;
            }
          }
        }
      }
      if (conversionMode === "categorias_m") return rawSub ? `${rawCat},${rawCat}/${rawSub}` : rawCat;
    }

    if (conversionMode === "categorias_i" || conversionMode === "all") {
      for (const rule of categoryRules) {
        const matchType = rule.match(/^(M[1234]): \[(.*?)\] -> \[(.*?)\]/);
        if (matchType) {
          const mode = matchType[1];
          const targetKey = matchType[2].trim().toLowerCase();
          const parentName = matchType[3].trim();

          if (mode === "M1" && cleanCat === targetKey) {
            const parts = [parentName, rawCat];
            if (rawSub) parts.push(rawSub);
            const paths = [];
            for (let i = 1; i <= parts.length; i++) {
              paths.push(parts.slice(0, i).join("/"));
            }
            return paths.join(",");
          } else if (mode === "M2" && cleanCat === targetKey) {
            const parts = [parentName];
            if (rawSub) parts.push(rawSub);
            const paths = [];
            for (let i = 1; i <= parts.length; i++) {
              paths.push(parts.slice(0, i).join("/"));
            }
            return paths.join(",");
          } else if (mode === "M3" && cleanSub === targetKey) {
            const parts = [parentName, rawSub];
            const paths = [];
            for (let i = 1; i <= parts.length; i++) {
              paths.push(parts.slice(0, i).join("/"));
            }
            return paths.join(",");
          } else if (mode === "M4" && (cleanSubSub === targetKey || cleanSub === targetKey || cleanName.includes(targetKey))) {
            const parts = parentName.includes(">")
              ? parentName.split(">").map(s => s.trim())
              : [parentName];
            const subSubVal = rawSubSub || rawSub || targetKey;
            if (subSubVal) parts.push(subSubVal);
            const paths = [];
            for (let i = 1; i <= parts.length; i++) {
              paths.push(parts.slice(0, i).join("/"));
            }
            return paths.join(",");
          }
        }
      }
      if (conversionMode === "categorias_i") return rawSub ? `${rawCat},${rawCat}/${rawSub}` : rawCat;
    }

    if (rawSub) {
      return `${rawCat},${rawCat}/${rawSub}`;
    }
    return rawCat;
  }

  useEffect(() => {
    if (previewData && previewData.rows) {
      const estMarginVal = parseFloat(profitEstimated) || 40.0;
      const discountVal = parseFloat(discountPct) || 15.0;
      const obtainedMargin = Math.max(0, estMarginVal - discountVal);
      const vatVal = vatRegime === "company" ? (parseFloat(vatRate) || 23.0) : 0.0;

      const mapping = currentMapping;
      const headers = previewData.headers || [];
      const lowerHeaders = headers.map(h => h.toLowerCase().trim());

      const findHeader = (fieldKey: string, synonyms: string[]) => {
        const userMapped = mapping[fieldKey];
        if (userMapped && headers.includes(userMapped)) return userMapped;
        for (const syn of synonyms) {
          const idx = lowerHeaders.findIndex(h => h === syn || h.includes(syn));
          if (idx !== -1) return headers[idx];
        }
        return synonyms[0];
      };

      const convRows = previewData.rows.map(row => {
        const refCol = findHeader("ref", ["referencia", "ref", "sku", "codigo"]);
        const nameCol = findHeader("design", ["design", "nome", "titulo", "title"]);
        const priceCol = findHeader("preco", ["preco", "price", "custo"]);
        const stockCol = findHeader("stock", ["stock", "quantidade", "qtd"]);
        const catCol = findHeader("familia_principal", ["familia_principal", "categoria", "category", "familia"]);
        const subCatCol = findHeader("sub_familia", ["sub_familia", "subcategoria", "sub"]);
        const subSubCatCol = findHeader("sub_sub_familia", ["sub_sub_familia", "sub_subcategoria"]);
        const brandCol = findHeader("marca", ["marca", "brand"]);

        const rawRef = row[refCol] || row["referencia"] || row["codigo"] || row["sku"] || Object.values(row)[0] || "000";
        const name = row[nameCol] || row["nome"] || row["design"] || row["title"] || Object.values(row)[1] || "Produto";
        const brand = row[brandCol] || row["marca"] || row["brand"] || "";
        const rawPrice = row[priceCol] || row["preco"] || row["price"] || row["custo"] || "0";
        const cleanPrice = rawPrice.replace("€", "").replace(" ", "").replace(",", ".");
        const base = parseFloat(cleanPrice) || 0.0;

        let finalPrice = base;
        if (calcSequence === "profit_then_vat") {
          const profitAmount = base * (obtainedMargin / 100.0);
          const withProfit = base + profitAmount;
          const vatAmount = withProfit * (vatVal / 100.0);
          finalPrice = withProfit + vatAmount;
        } else {
          const vatAmount = base * (vatVal / 100.0);
          const withVat = base + vatAmount;
          const profitAmount = withVat * (obtainedMargin / 100.0);
          finalPrice = withVat + profitAmount;
        }

        const rawStock = row[stockCol] || row["stock"] || "0";
        const qty = parseInt(rawStock, 10) || 0;
        const status = qty > 0 ? "available" : "not-available";
        const currentPrefix = skuPrefixes[activeProfile] || "";
        const sku = currentPrefix && !rawRef.startsWith(currentPrefix) ? `${currentPrefix}${rawRef}` : rawRef;

        const getRowVal = (keys: string[]) => {
          for (const k of keys) {
            if (k && row[k] !== undefined && row[k] !== null && row[k] !== "") return row[k];
          }
          const rowKeys = Object.keys(row);
          for (const key of keys) {
            if (!key) continue;
            const foundKey = rowKeys.find(rk => rk.toLowerCase().includes(key.toLowerCase()));
            if (foundKey && row[foundKey]) return row[foundKey];
          }
          return "";
        };

        const catSource = getRowVal([
          catCol,
          mapping["familia_principal"] || "",
          "familia_principal",
          "familiaPrincipal",
          "categoria",
          "category",
          "familia",
          "family",
          "dept"
        ]) || "GERAL";

        const subCatSource = getRowVal([
          subCatCol,
          mapping["sub_familia"] || "",
          "sub_familia",
          "subcategoria",
          "sub"
        ]);
        const subSubCatSource = getRowVal([
          subSubCatCol,
          mapping["sub_sub_familia"] || "",
          "sub_sub_familia",
          "sub_subcategoria"
        ]);
        const assignedCategory = applyCategoryRules(catSource, subCatSource, name, brand, subSubCatSource);

        return {
          "SKU": sku,
          "Name": name,
          "Price": finalPrice.toFixed(2),
          "Stock": qty.toString(),
          "Category": assignedCategory,
          "Status": status
        };
      });

      setConvertedPreviewData({
        headers: ["SKU", "Name", "Price", "Stock", "Category", "Status"],
        rows: convRows,
        total_rows: previewData.total_rows
      });
    }
  }, [categoryRules, massiveRules, highlightRules, brandRules, previewData, activeProfile, profitEstimated, discountPct, vatRate, vatRegime, calcSequence, fieldMappings, conversionMode]);

  function parseCsvLine(line: string, delim: string = ";"): string[] {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delim && !inQuotes) {
        result.push(current.trim().replace(/^["']|["']$/g, ""));
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current.trim().replace(/^["']|["']$/g, ""));
    return result;
  }

  async function handleWebFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setFilePath(file.name);
      const reader = new FileReader();
      reader.onload = async (event) => {
        const text = event.target?.result as string;
        if (text) {
          const lines = text.split(/\r?\n/).filter(Boolean);
          const delim = lines[0]?.includes(";") ? ";" : ",";
          const headers = parseCsvLine(lines[0], delim);

          const rows = lines.slice(1, 51).map(line => {
            const vals = parseCsvLine(line, delim);
            const row: Record<string, string> = {};
            headers.forEach((h, i) => {
              row[h] = vals[i] || "";
            });
            return row;
          });
          setPreviewData({ headers, rows, total_rows: lines.length - 1 });
          autoDetectMapping(headers);
        }
      };
      reader.readAsText(file, "UTF-8");
    }
  }

  function handleConvert() {
    if (!filePath && !previewData) {
      alert("Selecione um ficheiro CSV de entrada.");
      return;
    }
    setShowConversionDialog(true);
  }

  async function executeConversionWithMode(selectedMode: ConversionMode) {
    setShowConversionDialog(false);
    setConversionMode(selectedMode);
    try {
      const res = await safeInvoke<{ rows_written: number; output_path: string }>("convert_csv_file", {
        config: {
          input_path: filePath,
          exclude_unavailable: excludeUnavailable,
          filter_mapped_only: false,
          mode: selectedMode,
        },
        discount: parseFloat(discountPct) || 15.0,
        vatRegime: vatRegime,
        sequence: calcSequence
      });
      if (res) {
        setConversionResult(`Conversão (${selectedMode}) concluída! ${res.rows_written} linhas gravadas em: ${res.output_path}`);
      } else if (convertedPreviewData) {
        let csvContent = "\uFEFFSKU;Permalink;Name;Description;Meta Title;Meta Description;Width;Length;Height;Brand;Barcode;Categories;Images;Digital;Featured;Status;Weight;Cost per item;Compare at price;Price;Stock;Stock Unlimited;Stock Notification;Stock Threshold\n";
        convertedPreviewData.rows.forEach(r => {
          csvContent += `"${r.SKU}";;"${r.Name}";"${r.Name}";"";"";"0";"0";"0";"";"";"${r.Category}";"";"NO";"NO";"${r.Status}";"0";"";"";"${r.Price}";"${r.Stock}";"NO";"YES";""\n`;
        });
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `jumpseller_convertido_${selectedMode}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setConversionResult(`Conversão (${selectedMode}) concluída com sucesso! Ficheiro 'jumpseller_convertido_${selectedMode}.csv' transferido para o seu computador.`);
      } else {
        setConversionResult(`Nenhum dado para converter. Carregue um CSV primeiro.`);
      }
    } catch (e) {
      alert("Erro na conversão: " + e);
    }
  }

  const estMargin = parseFloat(profitEstimated) || 0;
  const vat = vatRegime === "company" ? (parseFloat(vatRate) || 0) : 0;
  const disc = parseFloat(discountPct) || 0;
  const obtMargin = Math.max(0, estMargin - disc);

  const realSimulationRows = previewData ? previewData.rows.slice(0, 50).map((row) => {
    const rawPrice = row["preco"] || row["price"] || row["custo"] || Object.values(row).find(v => !isNaN(parseFloat(v)) && parseFloat(v) > 0) || "0";
    const productName = row["nome"] || row["design"] || row["title"] || Object.values(row)[1] || "Produto";

    const cleanPrice = rawPrice.toString().replace("€", "").replace(" ", "").replace(",", ".");
    const base = parseFloat(cleanPrice) || 0.0;

    let finalPrice = base;
    let profitVal = 0;
    let vatVal = 0;

    if (calcSequence === "profit_then_vat") {
      profitVal = base * (obtMargin / 100.0);
      const withProfit = base + profitVal;
      vatVal = withProfit * (vat / 100.0);
      finalPrice = withProfit + vatVal;
    } else {
      vatVal = base * (vat / 100.0);
      const withVat = base + vatVal;
      profitVal = withVat * (obtMargin / 100.0);
      finalPrice = withVat + profitVal;
    }

    return {
      name: productName,
      base: base.toFixed(2),
      profitVal: profitVal.toFixed(2),
      vatVal: vatVal.toFixed(2),
      final: finalPrice.toFixed(2),
    };
  }) : [];

  const uniqueCategoriesSet = new Set<string>();
  const uniqueSubCategoriesSet = new Set<string>();
  const uniqueSubSubCategoriesSet = new Set<string>();
  if (previewData) {
    previewData.rows.forEach(r => {
      const cat = r["categoria"] || r["category"] || r["familia_principal"] || "";
      const sub = r["subcategoria"] || r["sub_familia"] || "";
      const subSub = r["sub_sub_familia"] || r["sub_subcategoria"] || "";
      if (cat) {
        uniqueCategoriesSet.add(cat);
        if (sub) {
          uniqueCategoriesSet.add(`${cat} > ${sub}`);
          uniqueSubCategoriesSet.add(sub);
        }
        if (subSub) {
          uniqueSubSubCategoriesSet.add(subSub);
        }
      }
    });
  }
  const uniqueCategories = Array.from(uniqueCategoriesSet).filter(c => c.toLowerCase().includes(categorySearch.toLowerCase()));
  const uniqueSubCategories = Array.from(uniqueSubCategoriesSet);
  const uniqueSubSubCategories = Array.from(uniqueSubSubCategoriesSet);

  const tabs: { id: TabType; label: string }[] = [
    { id: "fornecedores", label: t("suppliers") },
    { id: "novo_ficheiro", label: t("newFile") },
    { id: "atualizar_loja", label: t("updateStore") },
    { id: "lucro_taxas", label: t("profitTaxes") },
    { id: "prefixo_sku", label: t("skuPrefix") },
    { id: "categorias_i", label: t("categoriesI") },
    { id: "categorias_m", label: t("categoriesM") },
    { id: "destaques", label: t("highlights") },
    { id: "marcas", label: t("brands") },
    { id: "definicoes", label: t("settings") },
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F8FAFC] text-[#1E293B] font-sans select-none overflow-hidden relative">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleWebFileChange}
        accept=".csv,.txt"
        className="hidden"
      />

      <MappingModal
        isOpen={isMappingModalOpen}
        onClose={() => setIsMappingModalOpen(false)}
        activeProfile={activeProfile}
        currentMapping={currentMapping}
        onUpdateMapping={updateCurrentMapping}
        onAutoDetect={() => {
          if (previewData && previewData.headers) {
            autoDetectMapping(previewData.headers);
            alert("Mapeamento automático aplicado com sucesso!");
          } else {
            alert("Carregue um ficheiro CSV primeiro para o mapeamento automático.");
          }
        }}
        onRestoreDefault={() => {
          setFieldMappings({
            ...fieldMappings,
            [activeProfile]: {
              design: "nome",
              codigo: "codbarras",
              ref: "referencia",
              familia_principal: "categoria",
              sub_familia: "subcategoria",
              desc1: "descricao"
            }
          });
        }}
        onSave={() => {
          saveConfigToStorage();
          setIsMappingModalOpen(false);
        }}
        t={t}
      />

      <ChangelogModal
        isOpen={isChangelogModalOpen}
        onClose={() => setIsChangelogModalOpen(false)}
        t={t}
      />

      <LicenseModal
        isOpen={isLicenseModalOpen}
        onClose={() => setIsLicenseModalOpen(false)}
        onLicenseSuccess={(tier, info) => {
          setIsLicensed(true);
          setLicenseTier(tier);
          setLicenseInfo(info);
          saveConfigToStorage();
          alert(`Licença ativada com sucesso!\nPlano: ${tier}\nUtilizador: ${info}`);
        }}
        t={t}
      />

      {showConversionDialog && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-white text-[#1E293B] border border-[#CBD5E1] rounded-xl shadow-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-sm font-bold text-[#1E3A8A]">Selecionar Modo de Conversão</h3>
            <p className="text-xs text-[#64748B]">
              Escolha quais regras aplicar na conversão do ficheiro CSV:
            </p>
            <div className="space-y-2 py-2 text-xs">
              <label className="flex items-center space-x-2.5 p-2 rounded hover:bg-[#F8FAFC] cursor-pointer border border-transparent hover:border-gray-200">
                <input
                  type="radio"
                  name="conversionMode"
                  value="all"
                  checked={conversionMode === "all"}
                  onChange={() => setConversionMode("all")}
                  className="text-[#2563EB]"
                />
                <div>
                  <span className="font-bold block">Todos os Mapeamentos (Completo)</span>
                  <span className="text-[11px] text-[#64748B]">Aplica Marcas, Destaques, Categorias Massivas e Categorias Individuais</span>
                </div>
              </label>

              <label className="flex items-center space-x-2.5 p-2 rounded hover:bg-[#F8FAFC] cursor-pointer border border-transparent hover:border-gray-200">
                <input
                  type="radio"
                  name="conversionMode"
                  value="categorias_i"
                  checked={conversionMode === "categorias_i"}
                  onChange={() => setConversionMode("categorias_i")}
                  className="text-[#2563EB]"
                />
                <div>
                  <span className="font-bold block">Apenas Categorias Individuais (Categorias I - M1/M2/M3/M4)</span>
                  <span className="text-[11px] text-[#64748B]">Aplica regras M1, M2, M3 e M4</span>
                </div>
              </label>

              <label className="flex items-center space-x-2.5 p-2 rounded hover:bg-[#F8FAFC] cursor-pointer border border-transparent hover:border-gray-200">
                <input
                  type="radio"
                  name="conversionMode"
                  value="categorias_m"
                  checked={conversionMode === "categorias_m"}
                  onChange={() => setConversionMode("categorias_m")}
                  className="text-[#2563EB]"
                />
                <div>
                  <span className="font-bold block">Apenas Categorias Massivas (Categorias M)</span>
                  <span className="text-[11px] text-[#64748B]">Aplica regras de agrupamento massivo</span>
                </div>
              </label>

              <label className="flex items-center space-x-2.5 p-2 rounded hover:bg-[#F8FAFC] cursor-pointer border border-transparent hover:border-gray-200">
                <input
                  type="radio"
                  name="conversionMode"
                  value="destaques"
                  checked={conversionMode === "destaques"}
                  onChange={() => setConversionMode("destaques")}
                  className="text-[#2563EB]"
                />
                <div>
                  <span className="font-bold block">Apenas Destaques</span>
                  <span className="text-[11px] text-[#64748B]">Aplica regras baseadas em palavras-chave</span>
                </div>
              </label>

              <label className="flex items-center space-x-2.5 p-2 rounded hover:bg-[#F8FAFC] cursor-pointer border border-transparent hover:border-gray-200">
                <input
                  type="radio"
                  name="conversionMode"
                  value="marcas"
                  checked={conversionMode === "marcas"}
                  onChange={() => setConversionMode("marcas")}
                  className="text-[#2563EB]"
                />
                <div>
                  <span className="font-bold block">Apenas Marcas</span>
                  <span className="text-[11px] text-[#64748B]">Aplica regras baseadas em marcas</span>
                </div>
              </label>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowConversionDialog(false)}
                className="flex-1 bg-white hover:bg-gray-100 text-[#1E293B] border border-[#CBD5E1] py-2 rounded text-xs font-semibold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => executeConversionWithMode(conversionMode)}
                className="flex-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-2 rounded text-xs font-bold transition shadow-md cursor-pointer"
              >
                Iniciar Conversão
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header / Profile Bar */}
      <header className="bg-white border-b border-[#CBD5E1] px-6 py-2.5 flex items-center justify-between shadow-xs shrink-0">
        <div className="flex items-center space-x-3">
          <div className="bg-[#2563EB] text-white px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">
            {activeProfile}
          </div>
          <span className="text-xs font-semibold text-[#64748B]">CsvFast - File Converter</span>
        </div>
      </header>

      {/* Card de Atualização Disponível */}
      {availableUpdateVersion && (
        <div className="bg-[#111C16] border border-emerald-800/60 px-6 py-3.5 flex items-center justify-between shadow-lg shrink-0 mx-4 mt-3 rounded-xl text-white">
          <div className="flex items-center space-x-4">
            <div className="w-9 h-9 rounded-lg bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg shrink-0">
              ⚡
            </div>
            <div>
              <h4 className="text-xs font-bold text-white tracking-wide">
                Nova Versão Disponível ({availableUpdateVersion})
              </h4>
              <p className="text-[11px] text-emerald-300/80 mt-0.5">
                Uma nova atualização está pronta para ser instalada automaticamente no seu computador.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={executeInAppUpdate}
              className="bg-[#22C55E] hover:bg-[#16A34A] text-slate-950 px-5 py-2 rounded-lg text-xs font-extrabold transition shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <span>🚀</span> Atualizar Agora
            </button>
            <button
              onClick={() => setAvailableUpdateVersion(null)}
              className="text-gray-400 hover:text-gray-200 text-[11px] font-semibold transition px-2 py-1 cursor-pointer"
            >
              Fechar e Ignorar
            </button>
          </div>
        </div>
      )}

      {/* Tabs Bar */}
      <nav className="bg-[#EFF6FF] border-b border-[#CBD5E1] px-4 py-1.5 flex space-x-1 shrink-0 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-t text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#2563EB] text-white shadow-sm"
                : "text-[#1E293B] hover:bg-[#DBEAFE]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-6 flex flex-col overflow-y-auto bg-white">
        {/* 1. FORNECEDORES */}
        {activeTab === "fornecedores" && (
          <SuppliersTab
            profiles={profiles}
            setProfiles={setProfiles}
            activeProfile={activeProfile}
            setActiveProfile={setActiveProfile}
            safeInvoke={safeInvoke}
            appLanguage={appLanguage}
          />
        )}

        {/* 2. NOVO FICHEIRO */}
        {activeTab === "novo_ficheiro" && (
          <NewFileTab
            filePath={filePath}
            setFilePath={setFilePath}
            previewData={previewData}
            setPreviewData={setPreviewData}
            convertedPreviewData={convertedPreviewData}
            setConvertedPreviewData={setConvertedPreviewData}
            loadingPreview={loadingPreview}
            excludeUnavailable={excludeUnavailable}
            setExcludeUnavailable={setExcludeUnavailable}
            conversionResult={conversionResult}
            activeProfile={activeProfile}
            setActiveProfile={setActiveProfile}
            profiles={profiles}
            setIsMappingModalOpen={setIsMappingModalOpen}
            handleSelectFile={handleSelectFile}
            handleConvert={handleConvert}
            t={t}
          />
        )}

        {/* 3. ATUALIZAR LOJA */}
        {activeTab === "atualizar_loja" && (
          <UpdateStoreTab
            storeExportPath={storeExportPath}
            setStoreExportPath={setStoreExportPath}
            supplierStorePath={supplierStorePath}
            setSupplierStorePath={setSupplierStorePath}
            handleSelectFile={handleSelectFile}
            t={t}
          />
        )}

        {/* 4. LUCRO E TAXAS */}
        {activeTab === "lucro_taxas" && (
          <ProfitTaxesTab
            profitEstimated={profitEstimated}
            setProfitEstimated={setProfitEstimated}
            vatRate={vatRate}
            setVatRate={setVatRate}
            discountPct={discountPct}
            setDiscountPct={setDiscountPct}
            obtainedProfit={obtainedProfit}
            setObtainedProfit={setObtainedProfit}
            vatRegime={vatRegime}
            setVatRegime={setVatRegime}
            calcSequence={calcSequence}
            setCalcSequence={setCalcSequence}
            previewData={previewData}
            realSimulationRows={realSimulationRows}
            saveConfigToStorage={saveConfigToStorage}
            t={t}
          />
        )}

        {/* 5. PREFIXO SKU */}
        {activeTab === "prefixo_sku" && (
          <SkuPrefixTab
            activeProfile={activeProfile}
            profiles={profiles}
            setActiveProfile={setActiveProfile}
            skuPrefix={skuPrefix}
            setSkuPrefix={setSkuPrefix}
            skuPrefixes={skuPrefixes}
            saveConfigToStorage={saveConfigToStorage}
          />
        )}

        {/* 6. CATEGORIAS I */}
        {activeTab === "categorias_i" && (
          <CategoriesITab
            activeProfile={activeProfile}
            profiles={profiles}
            setActiveProfile={setActiveProfile}
            parentCategories={parentCategories}
            setParentCategories={setParentCategories}
            categoryRules={categoryRules}
            setCategoryRules={setCategoryRules}
            uniqueCategories={uniqueCategories}
            uniqueSubCategories={uniqueSubCategories}
            uniqueSubSubCategories={uniqueSubSubCategories}
            parentSubcat={parentSubcat}
            setParentSubcat={setParentSubcat}
            convertedPreviewData={convertedPreviewData}
            saveConfigToStorage={saveConfigToStorage}
            t={t}
          />
        )}

        {/* 7. CATEGORIAS M */}
        {activeTab === "categorias_m" && (
          <CategoriesMTab
            activeProfile={activeProfile}
            profiles={profiles}
            setActiveProfile={setActiveProfile}
            parentCategories={parentCategories}
            massiveRules={massiveRules}
            setMassiveRules={setMassiveRules}
            uniqueCategories={uniqueCategories}
            convertedPreviewData={convertedPreviewData}
            saveConfigToStorage={saveConfigToStorage}
            t={t}
          />
        )}

        {/* 8. DESTAQUES */}
        {activeTab === "destaques" && (
          <HighlightsTab
            activeProfile={activeProfile}
            profiles={profiles}
            setActiveProfile={setActiveProfile}
            parentCategories={parentCategories}
            highlightRules={highlightRules}
            setHighlightRules={setHighlightRules}
            convertedPreviewData={convertedPreviewData}
            saveConfigToStorage={saveConfigToStorage}
            t={t}
          />
        )}

        {/* 9. MARCAS */}
        {activeTab === "marcas" && (
          <BrandsTab
            activeProfile={activeProfile}
            profiles={profiles}
            setActiveProfile={setActiveProfile}
            brandRules={brandRules}
            setBrandRules={setBrandRules}
            brandParentCategories={brandParentCategories}
            setBrandParentCategories={setBrandParentCategories}
            previewData={previewData}
            saveConfigToStorage={saveConfigToStorage}
          />
        )}

        {/* 10. DEFINIÇÕES */}
        {activeTab === "definicoes" && (
          <SettingsTab
            appLanguage={appLanguage}
            setAppLanguage={setAppLanguage}
            autoCheckUpdates={autoCheckUpdates}
            setAutoCheckUpdates={setAutoCheckUpdates}
            startMaximized={startMaximized}
            setStartMaximized={setStartMaximized}
            isLicensed={isLicensed}
            licenseTier={licenseTier}
            licenseInfo={licenseInfo}
            setIsLicenseModalOpen={setIsLicenseModalOpen}
            appVersion={appVersion}
            destFolder={destFolder}
            setDestFolder={setDestFolder}
            handleSelectDestFolder={handleSelectDestFolder}
            handleOpenDestFolder={handleOpenDestFolder}
            saveConfigToStorage={saveConfigToStorage}
            setIsChangelogModalOpen={setIsChangelogModalOpen}
            handleCheckForUpdatesManual={handleCheckForUpdatesManual}
            t={t}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#F1F5F9] border-t border-[#CBD5E1] px-6 py-2.5 flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center space-x-3 text-[#1E293B]">
          <span className="font-semibold">{t("destFolder")}</span>
          <input
            type="text"
            value={destFolder}
            onChange={(e) => setDestFolder(e.target.value)}
            className="bg-white border border-[#CBD5E1] rounded px-2.5 py-1 text-[11px] text-[#1E293B] w-96 focus:outline-none"
          />
        </div>
        <div>
          <button onClick={handleSelectDestFolder} className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-1.5 rounded text-xs font-bold transition shadow-xs cursor-pointer">
            {t("chooseFolder")}
          </button>
        </div>
      </footer>

      {pendingUpdateVersion && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#121419] text-white border border-[#2A2E39] rounded-xl shadow-2xl p-6 max-w-md w-full space-y-4 text-center">
            <h3 className="text-base font-bold text-white">Nova Atualização Disponível!</h3>
            <p className="text-xs text-gray-300">
              Versão atual: <strong className="text-white">{appVersion}</strong><br/>
              Nova versão: <strong className="text-emerald-400">{pendingUpdateVersion}</strong>
            </p>
            <p className="text-[11px] text-gray-400">
              Deseja que o programa baixe e instale a nova versão automaticamente agora de forma totalmente interna?
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setPendingUpdateVersion(null)}
                className="flex-1 bg-[#1E222B] hover:bg-[#2A2E39] text-gray-300 py-2 rounded-lg text-xs font-semibold transition border border-[#2A2E39] cursor-pointer"
              >
                Mais Tarde
              </button>
              <button
                onClick={executeInAppUpdate}
                className="flex-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-2 rounded-lg text-xs font-bold transition shadow-md cursor-pointer"
              >
                Atualizar Agora
              </button>
            </div>
          </div>
        </div>
      )}

      {isUpdating && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#121419] text-white border border-[#2A2E39] rounded-xl shadow-2xl p-6 max-w-md w-full space-y-4 text-center">
            <h3 className="text-base font-bold">Atualização do Sistema</h3>
            <p className="text-xs text-gray-300 font-semibold">{updateStatusText}</p>
            <div className="w-full bg-[#1E222B] rounded-full h-3 overflow-hidden border border-[#2A2E39]">
              <div
                className="bg-[#2563EB] h-full transition-all duration-300"
                style={{ width: `${updateProgress}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-gray-400">Por favor, aguarde enquanto o aplicativo baixa e instala a nova versão automaticamente.</p>
          </div>
        </div>
      )}
    </div>
  );
}
