read this first — it is your requirements, with the exact values to use verbatim:

This is Task 4: Update App.tsx - Conversion Logic for Mapping 4 and Modular Conversion.

Scope: Update App.tsx to finalize Mapping 4 rule parsing and application, add conversion mode state (`conversionMode`, `showConversionDialog`), implement the modal dialog for selecting the conversion module ("Todas as regras / Conversão completa", "Apenas Categorias I", "Apenas Categorias M", "Apenas Destaques", "Apenas Marcas"), and apply selective rule filtering during export/conversion.

Interfaces:
- Consumes: Updated `CategoriesITab`, new types (`ConversionMode`, `MappingType`)
- Produces: M4 category rule application in `applyCategoryRules`, conversion mode dialog in App.tsx, filtered conversion export

Global Constraints:
- All UI text in Portuguese (pt-PT) with existing i18n structure
- Keep existing color scheme: #1E293B text, #2563EB primary, #F8FAFC backgrounds, #CBD5E1 borders

Report file: C:\Users\Alexsander\IdeaProjects\conversor-desktop\.superpowers\sdd\2026-12-04-categorias-i-mapping-conversion-plan\task-4-report.md