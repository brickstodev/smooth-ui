# Tareas 003 — Button

Status: implemented

Spec: `specs/003-sui-button/spec.md` (implemented, cambio por el envío antes de hidratar; el envío nativo de un `submit` nacido cargando antes de hidratar queda fuera de alcance por decisión del propietario del 2026-12-02). Plan: `specs/003-sui-button/plan.md` (implemented, D12 a D14). T1–T10 siguen hechas; T11–T13 cubren el cambio.

Son 13 tareas y la spec no se divide: decisión del propietario, 2026-12-02 (T1–T10 ya están hechas y solo quedan 3 pequeñas).

Reglas para cada tarea:

- Primero los tests (en rojo), después el código, `pnpm nx run smooth-ui:test` en verde; se marca la tarea y se para.
- Plantillas siempre en `.html` aparte (`templateUrl`); solo los test hosts usan `template` inline.
- Campos con tipo explícito, privados con `_` y orden de miembros de la skill `format-code`.
- En los specs de la lib no se importa `@angular/platform-browser` (`By`): predicado sobre `DebugElement`.
- Inputs con `fixture.componentRef.setInput()` y `await fixture.whenStable()` tras cada cambio; consultas por rol y nombre, sin leer miembros protegidos.
- Nunca ejecutar `pnpm install`, ni en la raíz ni en `libs/smooth-ui`; ningún `package.json` cambia.

Rutas relativas a `libs/smooth-ui/` salvo que se indique otra cosa.

- [x] **T1. Tipos, constantes y token de peso.** FR-3, FR-4, FR-9, NFR-3
- Hecho cuando:
  - `src/lib/types/sui-button.type.ts` define `SUI_BUTTON_VARIANT`, `SUI_BUTTON_SIZE`, `SUI_BUTTON_SHAPE` y `SUI_BUTTON_TYPE` con los valores del plan.
  - `src/lib/constants/sui-button.ts` define `SUI_BUTTON_ICON_SIZE` (`sm → 'sm'`, `md → 'md'`, `lg → 'md'`) con `satisfies Readonly<Record<SUI_BUTTON_SIZE, SUI_ICON_SIZE>>` y `SUI_BUTTON_LOADING_LABEL = 'Loading'`, sin lógica.
  - `theme/theme.scss` tiene un bloque `/* Font weight */` en `:root` con `--sui-font-weight-medium: 500`, y `git diff libs/smooth-ui/theme/theme.scss` solo muestra líneas añadidas.
  - `pnpm nx run smooth-ui:typecheck` y `smooth-ui:build` en verde.

- [x] **T2. Componente base: botón nativo, texto, tipo y nombre accesible.** FR-1, FR-10, caso límite 2
- Hecho cuando: `SuiButtonComponent` (`sui-button`, archivos `.ts`, `.html`, `.scss` y `.spec.ts` en `src/lib/components/sui-button/`) tiene los inputs `label`, `type`, `ariaLabel` y los derivados `hasText`, `ariaLabelAttr` y `_isNameless`, y el aviso con `effect()` + `isDevMode()` (D11). Los tests comprueban:
  - un único `button` nativo con el texto de `label` y `type="button"` por defecto;
  - en un test host con `<form (submit) (reset)>` (que hace `preventDefault()` en `submit`): el botón por defecto no dispara `submit`, con `type="submit"` lo dispara y con `type="reset"` dispara `reset`;
  - cambiar `label` y `type` sin recrear el fixture actualiza el DOM (FR-10);
  - `label` `''` o `'   '` + `ariaLabel=' Close '` → `aria-label="Close"` y sin `.sui-button__label`; `label="Save"` + `ariaLabel="Close"` → sin `aria-label`;
  - con `vi.spyOn(console, 'warn')`: sin texto ni `ariaLabel` → un aviso que contiene `sui-button`; con texto o con `ariaLabel` → ninguno.

  `smooth-ui:test` y `smooth-ui:typecheck` en verde.

- [x] **T3. Variante, tamaño, forma, ancho completo e iconos.** FR-2, FR-3, FR-4, FR-10, NFR-3
- Hecho cuando: existen los inputs `variant`, `size`, `shape`, `iconStart`, `iconEnd` y `fullWidth` (`booleanAttribute`, D10), los derivados `classes` e `iconSize`, y `host: { '[class.sui-button--full-width]': 'fullWidth()' }`. Los tests comprueban:
  - clases por defecto `sui-button--primary`, `--md` y `--normal`; cambiar `variant`, `size`, `shape` y `fullWidth` sin recrear el fixture actualiza las clases del botón y del host;
  - un test host con `<sui-button label="Save" fullWidth />` da el host con `sui-button--full-width`;
  - con `iconStart="plus"` e `iconEnd="arrow-right"`, el orden en el DOM es icono, texto, icono; ambos `sui-icon` con `aria-hidden="true"`; `sui-icon--sm` en `size="sm"` y `sui-icon--md` en `md` y `lg`; sin iconos no hay `sui-icon`;
  - `// @ts-expect-error` al asignar `'link'` a `SUI_BUTTON_VARIANT`, `'xl'` a `SUI_BUTTON_SIZE`, `'rounded'` a `SUI_BUTTON_SHAPE`, `'submit '` a `SUI_BUTTON_TYPE` y `'not-an-icon'` a `ReturnType<SuiButtonComponent['iconStart']>` y a `ReturnType<SuiButtonComponent['iconEnd']>`.

  `smooth-ui:test` y `smooth-ui:typecheck` en verde (el `typecheck` falla si sobra algún `@ts-expect-error`).

- [x] **T4. Deshabilitado, cargando y guarda de clic.** FR-6, FR-7, FR-8, casos límite 1, 4 y 5
- Hecho cuando: existen los inputs `disabled` y `loading` (`booleanAttribute`), el derivado `isLoading = loading() && !disabled()`, `sui-button--loading` en `classes`, el indicador `<span class="sui-button__spinner" aria-hidden="true">` dentro del `@if` y `onClick` con `preventDefault()` + `stopImmediatePropagation()` si `disabled() || loading()`. Los tests comprueban:
  - `disabled` → `button.disabled === true`; `button.click()` y un clic despachado en `.sui-button__label` no llegan al `(click)` del test host ni envían el formulario; `<sui-button label="Save" disabled />` lo deshabilita y `[disabled]="false"` no (D10);
  - `loading` (también al nacer cargando) → existe el indicador, texto e iconos siguen en el DOM y el botón tiene `sui-button--loading`;
  - `loading` → `button.disabled === false`, sin `tabindex="-1"`, `aria-busy="true"`, `textContent` con el texto; un `new MouseEvent('click', { bubbles: true, cancelable: true })` despachado queda con `defaultPrevented === true` y no llega al `(click)` del host; con `type="submit"` o `"reset"` no hay `submit` ni `reset`;
  - `disabled` + `loading` → `disabled` nativo, sin indicador ni `aria-busy`;
  - con el botón enfocado, `loading` `true → false` deja `document.activeElement` en el mismo nodo `<button>` y el clic vuelve a llegar al host; `disabled` con el foco conserva el mismo nodo y no enfoca otro elemento.

  `smooth-ui:test` en verde.

- [x] **T5. Anuncio de carga.** FR-9, caso límite 1
- Hecho cuando: existen el input `loadingLabel`, `_loadingLabel` (`trim() || SUI_BUTTON_LOADING_LABEL`), `announcement` con `linkedSignal` sobre `isLoading` (reglas del plan) y la región `<span class="sui-button__status" role="status">` hermana del `<button>`. Los tests comprueban:
  - la región existe siempre y no es hija del `<button>`;
  - nace cargando → vacía; `false → true` → `"Loading"`; cambiar `loadingLabel` mientras carga → no cambia; `true → false` → vacía; otra vez `true` → `"Loading"`;
  - `loadingLabel="Saving"` → `"Saving"`; `''` o `'  '` → `"Loading"`;
  - `disabled` + `loading` → vacía; quitar `disabled` con `loading` activo → `"Loading"` una vez;
  - dos botones en un test host pasan a cargando a la vez y cada región tiene su texto.

  `smooth-ui:test` en verde.

- [x] **T6. Estilos: host, caja, tamaños, formas, ancho completo, contenido e indicador.** FR-3, FR-7, FR-8, NFR-1, caso límite 3
- Hecho cuando: `sui-button.component.scss` tiene, con los valores del plan:
  - `:host` en `inline-flex` con `max-inline-size: 100%` y `:host(.sui-button--full-width)` en `flex`; `:host` con `pointer-events: none` y el botón con `pointer-events: auto`, para que las zonas del host fuera del `<button>` (esquinas redondeadas) no hagan llegar clics a la aplicación (fallo 3 de la validación, aprobado por el propietario el 2026-12-02);
  - el botón con `min-block-size` (no `height`), `padding-block: var(--sui-spacing-4)`, `line-height: var(--sui-line-height-tight)`, `font-weight: var(--sui-font-weight-medium)`, `white-space: normal` y `overflow-wrap: break-word` (D7);
  - una regla por tamaño (`--sui-size-control-*`, `--sui-font-size-xs/sm/md`, relleno, separación y radio) y por forma (`pill` → `--sui-radius-full`, `flat` → `--sui-radius-none`);
  - `.sui-button__content` en `inline-flex` centrado con `opacity: 0` bajo `.sui-button--loading`, el indicador centrado de `--sui-size-icon-sm` con borde de 2 px en `currentColor` y giro de 0,7 s, y `.sui-button__status` oculto visualmente (`.visually-hidden` del plan 001).

  Sin hex ni tamaños de letra literales (`grep -E '#[0-9a-fA-F]{3,8}\b|font-size: *[0-9]'` sobre el `.scss` no da nada). `smooth-ui:lint`, `smooth-ui:test` y `smooth-ui:build` en verde.

- [x] **T7. Estilos: variantes, foco, deshabilitado, movimiento reducido y colores forzados.** FR-2, FR-5, FR-6, FR-7, NFR-1, NFR-2
- Hecho cuando: `sui-button.component.scss` tiene:
  - un bloque `.sui-button--<variant>` por cada una de las 6 variantes que solo fija propiedades locales (`--_bg`, `--_fg`, `--_border`, `--_shadow`, de hover y pulsado, y `--_spinner`) según la tabla del plan, con `--sui-color-accent-solid-hover` como texto en tonal hover, tonal pulsado y outline pulsado (D9); las reglas comunes las consumen (D6);
  - `:hover` y `:active` solo sobre `:not(:disabled, .sui-button--loading)`, sin `!important`;
  - `:focus-visible` con `outline: var(--sui-border-width-focus) solid var(--sui-color-accent-ring); outline-offset: var(--sui-border-width-focus);` (D5), sin el `box-shadow` de la referencia;
  - `:disabled` con `--sui-color-state-disabled-bg`, `--sui-color-text-disabled`, `--sui-color-state-disabled-border`, sin sombra ni desplazamiento y `cursor: not-allowed`;
  - `@media (prefers-reduced-motion: reduce)` sin `transform` en pulsado y con el pulso de opacidad (`1` ↔ `0.6`) en lugar del giro;
  - `@media (forced-colors: active)` con `ButtonText`, `Highlight`, `ButtonFace` y `GrayText` como dice el plan.

  Sin hex (mismo `grep` de T6). `smooth-ui:lint`, `smooth-ui:test` y `smooth-ui:build` en verde.

- [x] **T8. Exportar la API pública.** NFR-3
- Hecho cuando: `src/index.ts` tiene la sección `/* SUI Button */` con `SuiButtonComponent` y los tipos `SUI_BUTTON_VARIANT`, `SUI_BUTTON_SIZE`, `SUI_BUTTON_SHAPE` y `SUI_BUTTON_TYPE`; `SUI_BUTTON_ICON_SIZE` y `SUI_BUTTON_LOADING_LABEL` no se exportan. `src/index.spec.ts` (en rojo antes del cambio) espera como claves en runtime exactamente `SUI_ICON_NAMES`, `SuiButtonComponent`, `SuiIconComponent`, `SuiThemeService` y `SuiThemeToggleComponent`, y usa los cuatro tipos nuevos. `smooth-ui:test`, `smooth-ui:typecheck` y `smooth-ui:build` en verde.

- [x] **T9. Página del botón en la demo (`/docs/button`).** Criterios de finalización 2 y 3, FR-8
- Hecho cuando:
  - `apps/smooth-ui-demo/src/app/pages/button/button-page.component.ts`, `.html` y `.scss` (`app-button-page`), con tokens `--sui-*` y sin hex, muestran: `h1` "Button"; las 6 variantes con un botón real cada una más su versión deshabilitada y cargando (listas tipadas propias recorridas con `@for (…; track …)`); los 3 tamaños; un botón con `iconStart` y otro con `iconEnd`; las formas `normal`, `pill` y `flat`; uno de ancho completo.
  - Incluye un formulario solo con Signal Forms (`form()` sobre un `signal()`, `[formField]` en un `<input>` nativo con `<label for>`): el `submit` sube un contador de envíos y pone el botón cargando; un botón "Finish" lo devuelve a reposo; sin temporizadores.
  - `app.routes.ts` tiene `docs/button` con `loadComponent`; la redirección `''` → `docs/icons` no cambia.
  - `button-page.component.spec.ts` comprueba el `h1`, las 6 variantes con su deshabilitado (`disabled`) y cargando (`aria-busy="true"`), los 3 tamaños, los dos iconos, las 3 formas y el ancho completo, y que en el formulario un clic en `submit` sube el contador y pone cargando, un segundo clic mientras carga no lo sube y "Finish" lo devuelve a reposo.
  - `pnpm nx run smooth-ui-demo:test`, `smooth-ui-demo:lint` y `smooth-ui-demo:build` en verde, sin superar `anyComponentStyle`.

- [x] **T10. Verificación completa.** NFR-3, NFR-4, criterio de finalización 5
- Hecho cuando:
  - `pnpm nx sync:check`, `pnpm nx format:check --all` y `pnpm nx run-many -t lint test build typecheck` están en verde.
  - El HTML prerenderizado de `docs/button` en `dist/apps/smooth-ui-demo/browser/` contiene los botones cargando con `aria-busy="true"` y sus `role="status"` vacíos.
  - `dist/libs/smooth-ui/theme/theme.scss` contiene `--sui-font-weight-medium: 500` y ningún `--sui-font-size-control-*`.
  - `git diff --stat` no incluye ningún `package.json` ni `pnpm-lock.yaml`.

- [x] **T11. Guarda de clic segura con la reproducción de eventos.** FR-6, FR-8 (D12)
- Hecho cuando:
  - Primero, en rojo, `sui-button.component.spec.ts` comprueba con un `new MouseEvent('click', { bubbles: true, cancelable: true })` al que se le redefine (`Object.defineProperty`) `eventPhase` a `EventPhase.REPLAY` y `preventDefault` a un espía que lanza `Error`, despachado en el `<button>`: con `loading`, y con `disabled` por propiedad, no llega al `(click)` del test host, el espía no se llama y no se informa ningún error (espía sobre `console.error`); en reposo, sí llega al host. Los tests de FR-8 existentes (`defaultPrevented === true` en un clic normal) siguen igual.
  - `onClick` llama a `stopImmediatePropagation()` antes que a `preventDefault()`, y este solo si `event.eventPhase !== EventPhase.REPLAY`, con `EventPhase` importado de `@angular/core/primitives/event-dispatch` (D12, decisión del propietario: sin el literal `101`); comentario de una línea con el porqué.
  - `smooth-ui:test`, `smooth-ui:lint` (incluido `@nx/dependency-checks`) y `smooth-ui:typecheck` en verde; ningún `package.json` cambia.

- [x] **T12. Formulario de la demo sin navegación antes de hidratar.** Criterio 3, FR-8 (D14)
- Hecho cuando:
  - Primero, en rojo, `button-page.component.spec.ts` comprueba que el `<form>` tiene `method="dialog"` y que un `new Event('submit', { cancelable: true })` despachado en el formulario mientras Send está cargando no sube el contador (en reposo sí lo sube); el test existente de envío, segundo clic y "Finish" sigue en verde.
  - `button-page.component.html` usa `<form method="dialog" (submit)="onSubmit()">`; `onSubmit` no recibe el evento ni llama a `preventDefault()`, sale sin hacer nada si `sending()` es `true` y el comentario explica las dos cosas en una línea.
  - `smooth-ui-demo:test`, `smooth-ui-demo:lint` y `smooth-ui-demo:build` en verde.

- [x] **T13. Verificación del cambio.** FR-6, FR-8, criterio 3, criterio 5
- Hecho cuando:
  - `pnpm nx sync:check`, `pnpm nx format:check --all` y `pnpm nx run-many -t lint test build typecheck` están en verde.
  - El HTML prerenderizado de `docs/button` en `dist/apps/smooth-ui-demo/browser/` tiene el atributo `disabled` en los 6 `<button>` deshabilitados y `method="dialog"` en el `<form>`.
  - `git diff --stat` no incluye ningún `package.json` ni `pnpm-lock.yaml`.

## Cobertura

| Requisito          | Tareas                                |
| ------------------ | ------------------------------------- |
| FR-1               | T2                                    |
| FR-2               | T3, T7                                |
| FR-3               | T1, T3, T6                            |
| FR-4               | T1, T3                                |
| FR-5               | T7                                    |
| FR-6               | T4, T7, T11, T13                      |
| FR-7               | T4, T6, T7                            |
| FR-8               | T4, T6, T9, T11, T12, T13             |
| FR-9               | T1, T5                                |
| FR-10              | T2, T3                                |
| NFR-1              | T6, T7                                |
| NFR-2              | T7                                    |
| NFR-3              | T1, T3, T8, T10                       |
| NFR-4              | T10                                   |
| Casos límite 1 a 5 | T4, T5 (1); T2 (2); T6 (3); T4 (4, 5) |
| Criterios 2 y 3    | T9; T12, T13 (3)                      |
| Criterio 5         | T10, T13                              |

La validación en navegador queda para `/sdd-validate` (demo prerenderizada y servida, Chrome DevTools): contraste del texto en reposo, hover y pulsado de las 6 variantes en claro y oscuro (D9 ≥ 5,81:1), sombras y desplazamiento; altos 32/40/48 px, textos 12/14/16 px, radios, pill, flat y ancho completo centrado; anillo de foco con Tab en variantes y formas (3:1) y sin anillo tras clic; ancho idéntico en reposo y cargando (también nacido cargando y tras cambiar el texto) e indicador de 16 px centrado a 3:1; Enter y Espacio sobre el botón cargando y Enter en el campo del formulario sin envío, y clics en los bordes del botón y del host que no llegan; **antes de hidratar** con Slow 3G y CPU 4x (`click()` en Send y Enter en el campo en `DOMContentLoaded`: la URL no cambia, el contador queda en 1 tras hidratar, también con dos clics, y la consola sin errores; clic en un botón cargando con un `(click)` temporal que no se ejecuta; el envío nativo de un `submit` nacido cargando queda fuera de alcance, D13); anuncio "Loading" una vez con VoiceOver o NVDA, nada al nacer cargando, al terminar ni al cambiar el texto, y uno por botón; 375 px con texto largo, texto al 200 % y AXE sin violaciones en `/docs/button` en claro y oscuro (criterio 4); `prefers-reduced-motion` y `forced-colors: active` emulados; iconos con `dir="rtl"`; aviso en consola con un botón sin nombre; y, de forma temporal y sin commit, que `variant="link"`, `size="xl"`, `shape="rounded"`, `type="submit "` o `iconStart="nope"` en la demo hacen fallar el build.
