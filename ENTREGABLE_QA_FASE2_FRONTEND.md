# ENTREGABLE QA — FASE 2: FRONTEND (`Ploty-Views`)
**Motor de Temas RGB Semánticos (WCAG AA), Librería Profesional de Iconos (`@iconify/react`), Capa Redux Neuro-Gamificada y Trackers Cuantitativos (`COUNTER`) con Plantillas Rápidas**

---

## 1. Resumen Ejecutivo

Se completó la implementación integral de la Fase 2 del frontend en `Ploty-Views` ejecutando los Subagentes A y B en paralelo y el Subagente C secuencialmente sin colisiones de edición. Todos los temas (claro + 4 oscuros) utilizan tokens semánticos RGB con soporte nativo de opacidades Tailwind, se eliminaron los emojis literales de las vistas reemplazándolos por `<PlotyIcon />` (`@iconify/react` Solar Duotone) y `lucide-react`, se integró `neuroSlice` con los 8 endpoints del backend Fase 1 y se renovó `ActivitiesPage.tsx` con soporte completo para Metas Independientes cuantitativas (`COUNTER`) y plantillas de 1 clic.

---

## 2. Verificación Técnica, Tests y Build

| Verificación | Comando / Endpoint | Resultado |
| :--- | :--- | :--- |
| Pruebas Unitarias (Vitest) | `npm test` (`vitest run`) | **11/11 suites pasadas — 113/113 tests pasados** (0 fallos) |
| Build de Producción | `npm run build` (`tsc -b && vite build`) | **OK — 0 errores TypeScript** (bundle generado en 3.04s) |
| Backend Local (Fase 1) | `GET http://localhost:3000/api/docs` | **200 OK** |
| Frontend Local (Fase 2) | `GET http://localhost:5173` | **200 OK** |

### Desglose de suites Vitest (113 tests)
- `src/common/fp/theme-resolver.fp.spec.ts`: **11/11** (canales RGB válidos en los 5 temas, luminancia/contraste WCAG AA claro vs. 4 oscuros, `applyThemeToDocument` y `data-theme-mode`)
- `src/common/fp/activity-selectors.fp.spec.ts`: **12/12** (`scope: ALL | INDEPENDENT | PROJECT`, `category`, `selectIndependentActivitiesCount`, `computeActivitiesSummary`)
- `src/common/fp/form-validators.fp.spec.ts`: **17/17** (`trackingMode: CHECKLIST | COUNTER`, rangos `targetValue`/`stepValue`, `unit` obligatorio, `projectId` opcional)
- `src/store/slices/neuroSlice.spec.ts`: **9/9** (nueva suite: 8 thunks `/neuro`, normalización `loadLevel`, árbol de logros, reclamo con actualización de hijos y selectores memoizados)
- `src/store/slices/gamificationSlice.spec.ts`: **7/7** (nuevo contrato `{ period, entries, myStanding }` + retrocompatibilidad con array directo y `setLeaderboardPeriod`)
- `src/store/slices/activitiesSlice.spec.ts`: **5/5** (`updateActivityProgress`, micro-hitos, completado y `isCriticalBonus`)
- `src/store/slices/authSlice.spec.ts`: **13/13** (sincronización de `updatedUser` tras `updateActivityProgress`, foco, Zen, escudo de descanso y reclamo de logros)
- `src/common/fp/fp-core.spec.ts`: **11/11**
- `src/common/fp/chart-transformers.fp.spec.ts`: **23/23**
- `src/store/slices/reportsSlice.spec.ts`: **3/3**
- `src/store/slices/projectsSlice.spec.ts`: **2/2**

---

## 3. Archivos Creados y Modificados por Subagente

### Subagente A — Motor de Temas RGB Semánticos + Iconos Pro
- **Dependencia:** `@iconify/react` añadida en `package.json` (`package-lock.json`).
- **Creado:** `src/components/PlotyIcon.tsx` (`<PlotyIcon />`, `resolvePlotyIconName`, `LEGACY_ICON_MAP` para compatibilidad con emojis legados en BD, y `PROJECT_ICON_OPTIONS` con 10 iconos `solar:*`).
- **Modificados (Motor de Temas):**
  - `src/common/fp/theme-resolver.fp.ts` (11 canales `--ploty-rgb-*` + `mode: 'light' | 'dark'` manteniendo 100% compatibilidad con propiedades hex legadas)
  - `src/common/fp/theme-resolver.fp.spec.ts`
  - `tailwind.config.js` (utilidades `theme-canvas`, `theme-card`, `theme-elevated`, `theme-text`, `theme-text-secondary`, `theme-text-muted`, `theme-text-inverse`, `theme-border`, `theme-primary`, `theme-accent`, `theme-gold` con `<alpha-value>`)
  - `src/index.css` (defaults `:root` para `--ploty-rgb-*` y `body` semántico)
- **Modificados (Saneamiento WCAG AA + Cero Emojis):**
  - `src/components/NavbarHUD.tsx`
  - `src/components/Sidebar.tsx`
  - `src/components/LevelUpAndUnlockModal.tsx`
  - `src/components/RewardToastManager.tsx`
  - `src/pages/profile/ProfilePage.tsx`
  - `src/pages/projects/ProjectsPage.tsx`
  - `src/pages/projects/ProjectDetailModal.tsx`
  - `src/pages/auth/LoginPage.tsx`
  - `src/pages/auth/RegisterPage.tsx`

### Subagente B — Capa Redux y Validadores FP
- **Creados:**
  - `src/store/slices/neuroSlice.ts` (estado completo de bienestar GABA, misiones diarias, sesión de foco activa, árbol de logros, 8 thunks `/neuro`, `selectAchievementsByBranchMemo`, `selectClaimableAchievementsCountMemo`)
  - `src/store/slices/neuroSlice.spec.ts`
- **Modificados:**
  - `src/store/index.ts` (registro de `neuro: neuroReducer` y `authPersistenceMiddleware` sincronizado con acciones `activities/*` y `neuro/*`)
  - `src/store/slices/authSlice.ts` y `src/store/slices/authSlice.spec.ts`
  - `src/store/slices/activitiesSlice.ts` y `src/store/slices/activitiesSlice.spec.ts`
  - `src/store/slices/gamificationSlice.ts` y `src/store/slices/gamificationSlice.spec.ts`
  - `src/common/fp/activity-selectors.fp.ts` y `src/common/fp/activity-selectors.fp.spec.ts`
  - `src/common/fp/form-validators.fp.ts` y `src/common/fp/form-validators.fp.spec.ts`

### Subagente C — UI de Actividades Cuantitativas (`COUNTER`) y Saneamiento de `ShopPage`
- **Modificados:**
  - `src/pages/activities/ActivitiesPage.tsx`
  - `src/pages/shop/ShopPage.tsx`

---

## 4. Confirmación Funcional y Visual

1. **Los 5 temas con contraste WCAG AA:**
   - Todos los temas (`THEME_DEFAULT` claro + `THEME_DEFAULT_PLOTY`, `THEME_CYBERPUNK_NEON`, `THEME_SOLAR_GOLD`, `THEME_EMERALD_MATRIX` oscuros) inyectan las 11 variables `--ploty-rgb-*` y `data-theme-mode` en `document.documentElement`.
   - Eliminados los colores hardcodeados (`bg-[#1E1F28]`, `bg-ploty-white`, `text-ploty-charcoal` fijo) en `NavbarHUD`, `Sidebar`, `ProfilePage`, `ProjectsPage`, `ProjectDetailModal`, `LevelUpAndUnlockModal`, `RewardToastManager`, `LoginPage`, `RegisterPage`, `ActivitiesPage` y `ShopPage`.
2. **Cero emojis literales en código UI:**
   - Todas las ventanas y componentes saneados utilizan `<PlotyIcon />` (`@iconify/react` Solar Duotone) o `lucide-react`. Los emojis heredados de registros antiguos en BD se resuelven puramente mediante `LEGACY_ICON_MAP` en `PlotyIcon.tsx`.
3. **Metas Independientes Cuantitativas (`COUNTER`) y Plantillas Rápidas:**
   - Pestañas de alcance (`Todas`, `Metas Independientes`, `De Proyectos`) + píldoras por categoría (`SALUD`, `ESTUDIO`, `HOBBIES`, `BIENESTAR`, `PRODUCTIVIDAD`).
   - 8 plantillas rápidas de 1 clic dentro del modal de creación que rellenan automáticamente modo `COUNTER` e independiente (`projectId = ''`).
   - Tarjetas `COUNTER` con barra de progreso animada en Framer Motion, marcadores visuales en micro-hitos **25% / 50% / 75%**, controles rápidos `+{stepValue} {unit}`, `-` y `+N` personalizado, confeti y toasts dopamínicos (micro-hitos + **¡GOLPE CRÍTICO!**).
4. **Leaderboard adaptado:**
   - `ShopPage.tsx` consume el nuevo contrato `{ period, entries, myStanding }` con soporte para período `all` / `weekly`, insignia de liga y tarjeta de posición/rival del usuario, dejando la base lista para la Fase 3.
