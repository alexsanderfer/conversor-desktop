read this first — it is your requirements, with the exact values to use verbatim:

This is Task 3: Update CategoriesITab - Two-Column Layout with Parent Subcategories.

Scope: Update CategoriesITab component to incorporate:
1. Two-column layout at top: Left column "Criar as Categorias Pai" (black title #1E293B, font-bold), Right column "Criar Categorias Pai com Subcategoria" (black title #1E293B, font-bold, parent category selector, parent subcategory input, interactive list).
2. Red warning message right below: "ATENÇÃO: Ao criar categoria pai com subcategoria só aceita até ao 4º nível." (#DC2626 font-bold).
3. Auto-refresh dropdowns (instant update when adding/removing parent categories or parent subcategories).
4. Four mapping types displayed in a grid with bold titles (**Mapeamento 1**, **Mapeamento 2**, **Mapeamento 3**, **Mapeamento 4**).
5. Mapping 4 implementation: For catalogs with 3 category levels, allows mapping supplier sub-subcategory directly to parent subcategory (supplier category/subcategory disappear).

Interfaces:
- Consumes: `CategoriesITabProps` with `parentSubcat`, `setParentSubcat`
- Produces: Updated CategoriesITab component with 2-column top layout, warning message, 4 mapping blocks with bold titles, M4 support

Global Constraints:
- Keep existing color scheme: #1E293B text, #2563EB primary, #F8FAFC backgrounds, #CBD5E1 borders
- Red warning text for 4th level limit: #DC2626
- Bold titles for mapping blocks using font-bold
- Auto-refresh dropdowns via React state (no app restart needed)

Report file: C:\Users\Alexsander\IdeaProjects\conversor-desktop\.superpowers\sdd\2026-12-04-categorias-i-mapping-conversion-plan\task-3-report.md