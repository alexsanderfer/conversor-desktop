read this first — it is your requirements, with the exact values to use verbatim:

This is Task 1: Add Types for Parent Subcategories and Mapping 4.

Scope: This task adds new TypeScript types to support parent subcategories and the new Mapping 4 type in the application. It is the foundation for the enhanced Categorias I tab and the new mapping capabilities.

Interfaces:
- Consumes: Existing TypeScript types from src/types.ts, existing interfaces for MassiveRule, HighlightRule, BrandRule
- Produces: New ParentSubcatRule type, MappingType type (1-4), ConversionMode type, ConversionConfig interface, updated MassiveRule with mapping_mode 4 support

Decisions:
- Added ParentSubcatRule for storing parent-child subcategory relationships
- Added MappingType to represent the 4 mapping modes (1-4)
- Added ConversionMode for the conversion mode selector (all, categorias_i, categorias_m, destaques, marcas)
- Added ConversionConfig to pass mode-specific parameters to conversion logic
- Updated MassiveRule to include mapping_mode field for the new type

Global Constraints:
- Maintain existing localStorage persistence patterns (keys: 'conversor_parent_categories', 'conversor_parent_subcats', etc.)
- All UI text in Portuguese (pt-PT) with existing i18n structure
- Keep existing color scheme: #1E293B text, #2563EB primary, #F8FAFC backgrounds, #CBD5E1 borders
- Red warning text for 4th level limit: #DC2626
- Bold titles for mapping blocks using font-bold
- Auto-refresh dropdowns via React state (no app restart needed)

Report file: C:\Users\Alexsander\IdeaProjects\conversor-desktop/docs/superpowers/sdd/task-1-report.md

Ruling: This task is mechanical with a complete spec and no ambiguity. It's the foundation for all subsequent tasks, so it must be completed before proceeding. The cost of error is high as it affects the entire type system and mapping logic. I will use the cheapest appropriate model for this task.