read this first — it is your requirements, with the exact values to use verbatim:

This is Task 2: Update i18n with New Translation Keys.

Scope: Add all new translation keys to all three language blocks (pt-PT, pt-BR, en) in src/i18n.ts for the enhanced Categorias I tab, the 4 mapping types (including Mapping 4), the red warning message, and the modular conversion mode selector.

Interfaces:
- Consumes: Existing TRANSLATIONS structure in src/i18n.ts
- Produces: Updated TRANSLATIONS with new keys added to all three languages

Decisions:
- Add keys to all three languages (pt-PT, pt-BR, en) using the same pattern as existing keys
- For pt-PT, use the Portuguese text as specified in the requirements
- For pt-BR, translate naturally (e.g. "ficheiro" → "arquivo", "configurações" → "configurações")
- For en, translate to English

New keys to add to EACH language object:
- createParentCategories
- createParentWithSubcat
- selectSupplier
- selectParentCategory
- parentSubcategory
- addParentCategory
- addParentSubcat
- removeAll
- warningMaxLevel
- mapping1Title
- mapping1Desc
- mapping2Title
- mapping2Desc
- mapping3Title
- mapping3Desc
- mapping4Title
- mapping4Desc
- selectCategory
- selectSubcategory
- selectParentSubcat
- selectSubSubcategory
- conversionModeLabel
- conversionModeAll
- conversionModeCatI
- conversionModeCatM
- conversionModeHighlights
- conversionModeBrands
- convertSelected

Global Constraints:
- All UI text in Portuguese (pt-PT) for pt-PT language block, pt-BR for pt-BR, English for en
- Maintain i18n structure in src/i18n.ts

Report file: C:\Users\Alexsander\IdeaProjects\conversor-desktop\.superpowers\sdd\2026-12-04-categorias-i-mapping-conversion-plan\task-2-report.md