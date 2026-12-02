# ENTREGABLE QA — FASE 3: FRONTEND (`Ploty-Views`)
**Árbol de Logros Interactivo, Neuro-Hub (Dopamina · Noradrenalina · GABA) y Ranking Competitivo con Podio y Fuego GPU**

---

## 1. Resumen Ejecutivo

Se completaron las experiencias estrella de la Fase 3 en `Ploty-Views` manteniendo ligereza de renderizado (animaciones aceleradas por GPU con Framer Motion + SVG sin librerías pesadas), rigor Redux (`neuroSlice` y `gamificationSlice`), contraste WCAG AA en los 5 temas mediante tokens semánticos `theme-*` y **0 emojis literales** en el código fuente (`<PlotyIcon />` + `lucide-react`).

---

## 2. Verificación Técnica, Pruebas y Build

| Verificación | Comando / Endpoint | Resultado |
| :--- | :--- | :--- |
| Pruebas Unitarias (Vitest) | `npm test` (`vitest run`) | **12/12 suites pasadas — 118/118 tests pasados** (0 fallos) |
| Build de Producción | `npm run build` (`tsc -b && vite build`) | **OK — 0 errores TypeScript/Vite** |
| Backend Fase 1 | `GET http://localhost:3000/api/docs` | **200 OK** |
| Frontend Home | `GET http://localhost:5173` | **200 OK** |
| Ruta Neuro-Hub | `GET http://localhost:5173/neuro` | **200 OK** |
| Ruta Ranking Competitivo | `GET http://localhost:5173/ranking` | **200 OK** |

### Nueva suite de verificación añadida
- `src/common/motion/confetti.spec.ts` (**5/5 tests**): valida `triggerNodeClaimBurst` (clamping `[0, 1]`, fallback seguro ante valores no finitos, respeto de `prefers-reduced-motion`), resolución determinista de las 5 ligas competitivas (`BRONZE` → `LEGEND`) y compilación/exportación de todos los módulos creados en Fase 3.

---

## 3. Archivos Creados y Modificados por Subagente

### Subagente A — Árbol de Logros Interactivo y Explosión Localizada
- **Editado:** `src/common/motion/confetti.ts`
  - Añadida `triggerNodeClaimBurst(originX, originY, colors?)` respetando `prefers-reduced-motion` y clamp de coordenadas normalizadas.
- **Creado:** `src/components/neuro/AchievementTreeView.tsx`
  - Árbol de 4 ramas (`DOPAMINE`, `NORADRENALINE`, `GABA`, `MASTERY`) × 3 tiers con conectores SVG animados (`motion.path` con `pathLength`), 4 estados visuales (bloqueado, requiere tier anterior, listo para reclamar con halo pulsante, reclamado), animación de carga progresiva en el nodo, onda expansiva (`shockwave`) + ráfaga localizada de partículas + toast de recompensa.

### Subagente B — Paneles Noradrenalina, GABA y Misiones Relámpago
- **Creado:** `src/components/neuro/FocusTimerPanel.tsx` (selector `15/25/45 min`, vínculo opcional con actividad, anillo SVG en tiempo real `MM:SS`, botón *Abandonar* sin castigo, *Completar Enfoque* y botón discreto *Completar Demo (Feria)* + invitación inmediata a Modo Zen).
- **Creado:** `src/components/neuro/ZenBreathingModal.tsx` (modal sereno con círculo expansivo 4-4-4 s en Framer Motion, temporizador de 30 s, botón rápido a los 6 s y tope ético diario de 3 sesiones premiadas).
- **Creado:** `src/components/neuro/GabaWellnessPanel.tsx` (semáforo anti-burnout `OPTIMAL` / `HIGH` / `REST_RECOMMENDED`, Escudo de Calma con *Activar Día de Calma* y acceso directo a *Pausa Zen (30 s)*).
- **Creado:** `src/components/neuro/DailyQuestsPanel.tsx` (reloj UTC en vivo `HH:MM:SS` + 3 misiones diarias con barras animadas).

### Subagente C — Ranking Competitivo con Podio y Fuego GPU
- **Creado:** `src/components/ranking/PodiumFireEffect.tsx` (llamas SVG multicapa + Framer Motion aceleradas por GPU para Top 3 — Oro, Plata, Bronce — respetando `useReducedMotion()`).
- **Creado:** `src/components/ranking/CompetitiveLeaderboard.tsx` (toggle *Semanal* vs *Histórico*, filtro Global / Por Proyecto, banner de Rival Directo con barra de proximidad, Podio visual `#2 — #1 — #3` con efecto de fuego y tabla `#4+` resaltando al usuario actual).
- **Creado:** `src/pages/ranking/RankingPage.tsx` (Arena de Ligas con los 5 umbrales de XP y `<CompetitiveLeaderboard />`).

### Subagente D — Integración, Navegación y Puentes Rápidos
- **Creado:** `src/pages/neuro/NeuroHubPage.tsx` (soporte `?activityId=` y `?tab=`, 2 pestañas: *Enfoque, Misiones y Calma* y *Árbol de Logros* con badge numérico, y control centralizado de `ZenBreathingModal`).
- **Editado:** `src/App.tsx` (rutas protegidas `/neuro` y `/ranking` dentro de `MainLayout`).
- **Editado:** `src/components/Sidebar.tsx` (ítems **Neuro-Hub** con badge animado de logros reclamables y **Ranking**).
- **Editado:** `src/layouts/MainLayout.tsx` (precarga automática de `fetchAchievementTree()` y `fetchNeuroStatus()` al iniciar sesión + saneamiento a tokens `theme-*`).
- **Editado:** `src/pages/activities/ActivitiesPage.tsx` (botón compacto **Enfocar** en tarjetas `PENDING`/`IN_PROGRESS` que navega a `/neuro?activityId=...`).
- **Editado:** `src/pages/shop/ShopPage.tsx` (pestaña de Ranking unificada con `<CompetitiveLeaderboard compact />`).

### Verificación Final (Orquestador)
- **Creado:** `src/common/motion/confetti.spec.ts`

---

## 4. Guía Rápida de Demo para la Feria (2 Minutos)

**Credenciales demo:** `demo@ploty.app` / `Demo1234!`  
**URL local:** `http://localhost:5173` (Backend en `http://localhost:3000`)

1. **Inicio de sesión y Temas RGB (15 s):**
   - Inicia sesión con `demo@ploty.app`. Observa en el menú lateral el **badge dorado en Neuro-Hub** (precargado automáticamente con logros Tier 1 listos para reclamar).
   - Opcionalmente cambia entre tema Claro y Cyberpunk/Esmeralda en **Tienda** para demostrar contraste WCAG AA instantáneo y cero emojis.
2. **Metas Independientes Cuantitativas — Dopamina (25 s):**
   - Entra a **Actividades** y filtra por **Metas Independientes**.
   - En *"Caminar 8,000 pasos"* o *"Leer 20 páginas"*, pulsa **`+1000 pasos`** / **`+5 páginas`** para cruzar un micro-hito (**75% -> +5 XP**) o completar la meta con confeti y posibilidad de **¡Golpe Crítico!**.
   - Abre *Nueva Actividad* y muestra las **8 Plantillas Rápidas de 1 clic** (sin necesidad de crear proyecto).
3. **Salto a Sprint de Enfoque — Noradrenalina (25 s):**
   - En cualquier actividad pendiente, pulsa el botón **Enfocar** para saltar directo a `/neuro?activityId=...` con la actividad preseleccionada.
   - Inicia un sprint de 25 min para ver el anillo SVG en vivo y pulsa el botón discreto **Completar Demo (Feria)** para demostrar en segundos el bono `+20% XP` de enfoque y la invitación a descompresión.
4. **Respiración Zen y Escudo de Calma — GABA Ético (20 s):**
   - Desde la invitación post-sprint (o el panel de Bienestar), abre **Modo Zen (30 s)**, muestra el ciclo animado **Inhala · Sostén · Exhala** y finaliza a los 6 s para recibir `+15 XP serenos` (respetando el tope ético de 3/día).
   - Muestra el **Semáforo Anti-Burnout** y los **Escudos de Calma** disponibles para proteger la racha sin castigo.
5. **Árbol de Logros Interactivo con Explosión (20 s):**
   - Cambia a la pestaña **Árbol de Logros** dentro de **Neuro-Hub**.
   - Pulsa **Reclamar** en uno de los nodos Tier 1 disponibles (`DOP_1`, `NOR_1`, `GAB_1` o `MAS_1`) para exhibir el anillo de carga, la onda expansiva, la explosión localizada de partículas en los colores de la rama y el llenado luminoso del conector SVG hacia Tier 2.
6. **Arena de Ligas y Podio con Fuego (15 s):**
   - Abre **Ranking** (`/ranking`) para lucir el **Podio Top 3 con animación de fuego GPU**, la insignia de **Liga**, la tarjeta de **Rival Directo** y el cambio instantáneo entre **Semanal (7 días)** e **Histórico (Global)**.
