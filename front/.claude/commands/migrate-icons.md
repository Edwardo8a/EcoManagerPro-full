---
name: migrate-icons
description: Migra emojis y caracteres unicode a iconos lucide-react en el archivo indicado. Sigue las convenciones de EcoManager Pro.
---

# Comando: migrate-icons

Migra todos los emojis del archivo indicado a iconos `lucide-react`.

## Pasos

1. Lee el archivo completo
2. Lista todos los emojis o caracteres unicode encontrados con su contexto (qué representa cada uno)
3. Propón el icono Lucide más apropiado para cada uno — consulta https://lucide.dev/icons si necesitas buscar
4. Aplica el reemplazo usando el tamaño correcto según contexto:
   - `w-3 h-3` → badges inline
   - `w-4 h-4` → botones, menú
   - `w-5 h-5` / `w-6 h-6` → tarjetas, títulos
   - `w-8 h-8` → StatCards, headers
   - `w-12 h-12` / `w-16 h-16` → placeholders
5. Actualiza el bloque `import { ... } from 'lucide-react'` con los nuevos iconos (sin duplicar los que ya existían)
6. Agrega `aria-label` a iconos que estén solos sin texto visible
7. Al terminar, invoca al agente `ux-auditor` para verificar el resultado

## Reglas

- NUNCA eliminar funcionalidad, solo reemplazar la representación visual
- Mantener el mismo significado semántico (un emoji de advertencia → `AlertTriangle`, no `Info`)
- Si un emoji es puramente decorativo sin significado, usar `aria-hidden="true"` en el icono
- No cambiar clases de color ni layout existentes, solo agregar el icono