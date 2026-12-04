export interface PreviewData {
  headers: string[];
  rows: Record<string, string>[];
  total_rows: number;
}

export interface AppSettings {
  profit_margin: number;
  profit_percentage: number;
  iva_percentage: number;
  shipping_cost: number;
  price_formula: string;
  language: string;
}

export interface AppConfig {
  active_profile: string;
  profiles: Record<string, Record<string, string>>;
  settings: AppSettings;
}

export type TabType =
  | "fornecedores"
  | "novo_ficheiro"
  | "atualizar_loja"
  | "lucro_taxas"
  | "prefixo_sku"
  | "categorias_i"
  | "categorias_m"
  | "destaques"
  | "marcas"
  | "definicoes";

export interface MassiveRule {
  description: string;
  source_categories: string[];
  parent_category: string;
  priority: number;
  mapping_mode: MappingType;
}

export interface HighlightRule {
  keyword: string;
  parent_category: string;
  priority: number;
}

export interface BrandRule {
  brand: string;
  category: string;
  subcategory: string;
  parent_category: string;
  priority: number;
}

export interface ParentSubcatRule {
  parent_category: string;
  subcategory: string;
}

export type MappingType = 1 | 2 | 3 | 4;

export type ConversionMode =
  | "all"
  | "categorias_i"
  | "categorias_m"
  | "destaques"
  | "marcas";

export interface ConversionConfig {
  mode: ConversionMode;
  input_path: string;
  exclude_unavailable: boolean;
  filter_mapped_only: boolean;
}
