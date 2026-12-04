# Categorias I, Mapeamentos Avançados e Conversão Modular Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement three major features: (1) Enhanced Categorias I tab with two-column layout for parent categories and parent subcategories with auto-refresh, (2) Four mapping types with bold titles including new Mapping 4 for 3-level catalogs, (3) Modular conversion dialog in New File tab allowing selective conversion by module.

**Architecture:** Extend existing React/TypeScript components in the Tauri v2 + React 19 application. Add state for parent subcategories, new mapping types, conversion mode selector, and integrate with existing Rust backend for selective conversion logic.

**Tech Stack:** React 19, TypeScript, Tauri v2, Tailwind CSS, localStorage for persistence, Rust backend via Tauri commands.

**Spec:** User requirements for enhanced Categorias I tab, 4 mapping types with Mapping 4, and modular conversion.

## Global Constraints

- Maintain existing localStorage persistence patterns (keys: `conversor_parent_categories`, `conversor_parent_subcats`, `conversor_category_rules`, `conversor_massive_category_rules`, `conversor_highlight_rules`, `conversor_brand_rules`)
- All UI text in Portuguese (pt-PT) with existing i18n structure
- Keep existing color scheme: `#1E293B` text, `#2563EB` primary, `#F8FAFC` backgrounds, `#CBD5E1` borders
- Red warning text for 4th level limit: `#DC2626`
- Bold titles for mapping blocks using `font-bold`
- Auto-refresh dropdowns via React state (no app restart needed)
- Mapping 4 logic: Category + Subcategory disappear, Parent Subcategory → Supplier Sub-subcategory directly

## Review Focus

1. **Parent subcategory dropdown not updating after add/remove** - Test that selecting a parent category immediately shows its subcategories, and adding/removing updates all dependent dropdowns
2. **Mapping 4 category/subcategory fields disappearing** - Verify that when Mapping 4 is active, the supplier category and subcategory dropdowns are hidden and only parent subcategory + sub-subcategory are used
3. **Conversion mode selector filtering correctly** - Ensure only selected module's rules are applied during conversion (Categorias I only uses categoryRules, Categorias M only uses massiveRules, etc.)
4. **4th level limit enforcement** - Parent category + parent subcategory + supplier category + supplier subcategory = 4 levels max; warn but don't block creation
5. **localStorage persistence across all new fields** - Verify parentSubcat, mapping4 rules, conversion mode persist and restore correctly

---

### Task 1: Add Types for Parent Subcategories and Mapping 4

**Files:**
- Modify: `src/types.ts`
- Test: `src/types.test.ts` (if test setup exists)

**Interfaces:**
- Consumes: Existing `PreviewData`, `AppConfig`, `TabType`, `MassiveRule`, `HighlightRule`, `BrandRule`
- Produces: New `ParentSubcatRule`, `MappingType`, `ConversionMode` types, updated `MassiveRule` with mapping_mode 4 support

- [ ] **Step 1: Add new types to `src/types.ts`**

```typescript
// Add after BrandRule interface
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
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: PASS (no type errors)

- [ ] **Step 3: Commit**

```bash
git add src/types.ts
git commit -m "feat(types): add ParentSubcatRule, MappingType, ConversionMode types"
```

---

### Task 2: Update i18n with New Translation Keys

**Files:**
- Modify: `src/i18n.ts`
- Test: Manual verification in UI

**Interfaces:**
- Consumes: Existing `TRANSLATIONS` structure
- Produces: New translation keys for all three languages

- [ ] **Step 1: Add translation keys to all three languages in `src/i18n.ts`**

```typescript
// Add to each language object (pt-PT, pt-BR, en):
createParentCategories: "Criar as Categorias Pai",
createParentWithSubcat: "Criar Categorias Pai com Subcategoria",
selectSupplier: "Fornecedor:",
selectParentCategory: "Categoria Pai:",
parentSubcategory: "Subcategoria pai:",
addParentCategory: "Adicionar Categoria Pai",
addParentSubcat: "Adicionar",
removeAll: "Remover",
warningMaxLevel: "ATENÇÃO: Ao criar categoria pai com subcategoria só aceita até ao 4º nível.",
mapping1Title: "Mapeamento 1",
mapping1Desc: "Uma categoria única vai para a categoria pai (junta a categoria e todas as subcategorias).",
mapping2Title: "Mapeamento 2",
mapping2Desc: "Todas as subcategorias são agrupadas numa categoria pai (sem incluir a categoria principal).",
mapping3Title: "Mapeamento 3",
mapping3Desc: "Uma subcategoria única vai para a categoria pai (permite também selecionar subcategorias pai no menu Pai).",
mapping4Title: "Mapeamento 4",
mapping4Desc: "Uma sub-subcategoria única vai para a subcategoria pai — neste modo, a categoria e a subcategoria do fornecedor desaparecem e a seguir à subcategoria pai escolhida segue-se diretamente a sub-subcategoria do fornecedor (ex: Loja - Informática e Acessórios/RECONDICIONADOS PRO/DESKTOPS). Ideal para catálogos com 3 níveis de categoria (como Viptrónica).",
selectCategory: "Categoria:",
selectSubcategory: "Subcategoria:",
selectParentSubcat: "Subcategoria Pai:",
selectSubSubcategory: "Sub-subcategoria:",
conversionModeLabel: "Modo de conversão:",
conversionModeAll: "Todas as regras / Conversão completa",
conversionModeCatI: "Apenas Categorias I",
conversionModeCatM: "Apenas Categorias M (Mapeamento massivo)",
conversionModeHighlights: "Apenas Destaques",
conversionModeBrands: "Apenas Marcas",
convertSelected: "Converter Selecionado",
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/i18n.ts
git commit -m "feat(i18n): add translation keys for enhanced Categorias I, Mapping 4, modular conversion"
```

---

### Task 3: Update CategoriesITab - Two-Column Layout with Parent Subcategories

**Files:**
- Modify: `src/components/CategoriesITab.tsx`
- Test: Manual UI verification

**Interfaces:**
- Consumes: `CategoriesITabProps` (add `parentSubcat` state, `setParentSubcat` function)
- Produces: Updated UI with two-column layout, auto-refresh dropdowns, warning message

- [ ] **Step 1: Add state and props for parent subcategories**

```typescript
// Add to CategoriesITabProps interface:
parentSubcat: Record<string, string[]>;
setParentSubcat: (subcats: Record<string, string[]>) => void;
```

- [ ] **Step 2: Restructure top section into two-column grid layout**

Replace the current single-column "Categorias Pai" and "Criar Categorias Pai com Subcategoria" sections with a `grid grid-cols-1 md:grid-cols-2 gap-6` layout:
- Left column: "Criar as Categorias Pai" (title in black `#1E293B` font-bold), supplier selector, parent categories list with add/remove
- Right column: "Criar Categorias Pai com Subcategoria" (title in black `#1E293B` font-bold), parent category selector, parent subcategory input, interactive list with add/remove
- Below both: Red warning message `#DC2626` font-bold: "ATENÇÃO: Ao criar categoria pai com subcategoria só aceita até ao 4º nível."

- [ ] **Step 3: Implement auto-refresh for all dropdowns**

Ensure `parentCategories` state changes immediately propagate to:
- Parent category selector in right column
- "Pai" dropdowns in all 4 mapping sections
- Brand rules parent category dropdown
- Highlights parent category dropdown
- Categories M parent category dropdown

- [ ] **Step 4: Update Mapping 3 to allow parent subcategories in "Pai" dropdown**

Modify Mapping 3's parent dropdown to include both `parentCategories` AND `parentSubcat` entries (format: "Parent > Subcat")

- [ ] **Step 5: Add Mapping 4 section**

Create 4th mapping block (in the grid, making it `md:grid-cols-2 lg:grid-cols-4`):
- Title: **Mapeamento 4** (bold)
- Description from i18n
- Fields: "Subcategoria Pai" (dropdown with parentSubcat entries), "Sub-subcategoria" (dropdown from uniqueSubCategories or input), "Pai" (parentCategories dropdown)
- When Mapping 4 is used, the conversion logic should skip supplier category/subcategory and use: Parent Subcategory → Supplier Sub-subcategory

- [ ] **Step 6: Add "Sub-subcategoria" to unique categories extraction in App.tsx**

Ensure `sub_sub_familia` values are captured in `uniqueSubCategories` for Mapping 4 dropdown

- [ ] **Step 7: Commit**

```bash
git add src/components/CategoriesITab.tsx src/App.tsx
git commit -m "feat(CategoriesITab): two-column layout, parent subcategories, Mapping 4, auto-refresh dropdowns"
```

---

### Task 4: Update App.tsx - Conversion Logic for Mapping 4 and Modular Conversion

**Files:**
- Modify: `src/App.tsx`
- Test: Manual conversion testing

**Interfaces:**
- Consumes: New types from Task 1, updated CategoriesITab props
- Produces: Updated `applyCategoryRules` with Mapping 4 support, `handleConvert` with mode selector

- [ ] **Step 1: Pass `parentSubcat` and `setParentSubcat` to CategoriesITab**

Load from localStorage (`conversor_parent_subcats`) in useEffect, pass to CategoriesITab

- [ ] **Step 2: Update `applyCategoryRules` for Mapping 4**

Add logic for M4 rules (format: `M4: [parentSubcatKey] -> [parentCategory]`):
- When M4 matches, supplier category and subcategory are IGNORED
- Output format: `${parentCategory}/${parentSubcat}/${supplierSubSubCategory}`
- Example: `Loja - Informática e Acessórios/RECONDICIONADOS PRO/DESKTOPS`

- [ ] **Step 3: Add conversion mode state and dialog**

```typescript
const [conversionMode, setConversionMode] = useState<ConversionMode>("all");
const [showConversionDialog, setShowConversionDialog] = useState(false);
```

- [ ] **Step 4: Modify `handleConvert` to show mode selector dialog**

When "Converter" clicked, if `conversionMode === "all"` or first time, show dialog with 5 radio options. On confirm, call conversion with selected mode.

- [ ] **Step 5: Update `convert_csv_file` Tauri command call to pass mode**

Pass `conversionMode` to backend (or handle filtering in frontend if backend doesn't support it yet)

- [ ] **Step 6: Implement frontend filtering for conversion modes**

If backend doesn't support mode filtering, filter `convertedPreviewData.rows` before CSV generation:
- "categorias_i": Only apply categoryRules (M1/M2/M3/M4)
- "categorias_m": Only apply massiveRules
- "destaques": Only apply highlightRules
- "marcas": Only apply brandRules
- "all": Apply all (current behavior)

- [ ] **Step 7: Commit**

```bash
git add src/App.tsx
git commit -m "feat(App): Mapping 4 logic, modular conversion dialog, mode filtering"
```

---

### Task 5: Update Rust Backend for Selective Conversion (Optional - if needed)

**Files:**
- Modify: `src-tauri/src/commands.rs` or equivalent
- Test: Cargo build + integration test

**Interfaces:**
- Consumes: Existing `convert_csv_file` command
- Produces: Updated command accepting `conversion_mode` parameter

- [ ] **Step 1: Check if Rust backend needs modification**

Search for `convert_csv_file` in `src-tauri/src/` to see current implementation

- [ ] **Step 2: If needed, add `conversion_mode` parameter to Rust command**

```rust
#[tauri::command]
async fn convert_csv_file(
    config: ConvertConfig,
    discount: f64,
    vat_regime: String,
    sequence: String,
    conversion_mode: Option<String>, // New parameter
) -> Result<ConversionResult, String>
```

- [ ] **Step 3: Implement filtering logic in Rust based on mode**

- [ ] **Step 4: Build and test**

Run: `cargo build --release`
Expected: Successful build

- [ ] **Step 5: Commit**

```bash
git add src-tauri/src/
git commit -m "feat(rust): add conversion_mode parameter to convert_csv_file command"
```

---

### Task 6: Update NewFileTab - Conversion Mode Selector Button

**Files:**
- Modify: `src/components/NewFileTab.tsx`
- Test: Manual UI verification

**Interfaces:**
- Consumes: `NewFileTabProps` (add `conversionMode`, `setConversionMode`, `showConversionDialog`, `setShowConversionDialog`)
- Produces: Updated Convert button that opens mode selector

- [ ] **Step 1: Update props interface**

```typescript
conversionMode: ConversionMode;
setConversionMode: (mode: ConversionMode) => void;
showConversionDialog: boolean;
setShowConversionDialog: (show: boolean) => void;
```

- [ ] **Step 2: Modify Convert button to open dialog**

Change `onClick={handleConvert}` to `onClick={() => setShowConversionDialog(true)}`

- [ ] **Step 3: Add ConversionModeDialog component (inline or separate)**

Create a modal dialog with radio buttons for 5 modes, "Converter Selecionado" button, "Cancelar" button

- [ ] **Step 4: Pass new props from App.tsx**

- [ ] **Step 5: Commit**

```bash
git add src/components/NewFileTab.tsx src/App.tsx
git commit -m "feat(NewFileTab): conversion mode selector dialog"
```

---

### Task 7: Persist Parent Subcategories and Conversion Mode

**Files:**
- Modify: `src/App.tsx` (localStorage load/save)
- Test: Restart app, verify persistence

**Interfaces:**
- Consumes: `parentSubcat` state, `conversionMode` state
- Produces: localStorage keys `conversor_parent_subcats`, `conversor_conversion_mode`

- [ ] **Step 1: Load parentSubcat from localStorage in useEffect**

```typescript
const savedParentSubcats = localStorage.getItem("conversor_parent_subcats");
if (savedParentSubcats) {
  try { setParentSubcat(JSON.parse(savedParentSubcats)); } catch {}
}
```

- [ ] **Step 2: Save parentSubcat in saveConfigToStorage**

```typescript
localStorage.setItem("conversor_parent_subcats", JSON.stringify(parentSubcat));
```

- [ ] **Step 3: Save/load conversionMode (optional - default to "all")**

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "feat(persistence): persist parent subcategories and conversion mode"
```

---

### Task 8: Integration Testing and Polish

**Files:**
- Test: Manual full workflow testing
- Modify: Any bug fixes discovered

**Interfaces:**
- Consumes: All previous tasks
- Produces: Verified working feature set

- [ ] **Step 1: Test Categorias I tab**
  - Add parent category → appears in all dropdowns immediately
  - Select parent category → add parent subcategory → appears in Mapping 3 & 4 dropdowns
  - Remove parent category → removed from all dropdowns
  - Remove parent subcategory → removed from Mapping 3 & 4 dropdowns
  - Warning message visible in red

- [ ] **Step 2: Test 4 Mapping Types**
  - M1: Category → Parent (includes subcategories)
  - M2: Category → Parent (only subcategories grouped)
  - M3: Subcategory → Parent (parent dropdown includes parent subcategories)
  - M4: Parent Subcategory → Parent (supplier category/subcategory hidden, uses sub-subcategory)

- [ ] **Step 3: Test Modular Conversion**
  - Select "Apenas Categorias I" → only categoryRules applied
  - Select "Apenas Categorias M" → only massiveRules applied
  - Select "Apenas Destaques" → only highlightRules applied
  - Select "Apenas Marcas" → only brandRules applied
  - Select "Todas as regras" → all applied (current behavior)

- [ ] **Step 4: Test Persistence**
  - Restart app → parent categories, parent subcategories, rules all restored
  - Conversion mode defaults to "all"

- [ ] **Step 5: Build and verify**

Run: `npm run build` && `cargo build --release`
Expected: Successful build

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: complete enhanced Categorias I, 4 mappings, modular conversion - integration tested"
```