# YuTasks — Tareas de cocina

Aplicación web para tablet que muestra cada día la persona responsable de las tareas de cocina y permite marcarlas como completadas con un PIN.

## Estructura

- `index.html` — UI (Tailwind via CDN, Material Symbols, Plus Jakarta Sans + Inter).
- `data.js` — Configuración: PIN, listado de personas y catálogo de tareas.
- `schedule.json` — Copia en JSON puro del calendario para que n8n lo lea sin tener que evaluar JavaScript.
- `app.js` — Lógica: responsable del día/siguiente, persistencia en `localStorage`, modal del calendario, modal del PIN y confeti al completar.

## Configuración rápida

Editar `data.js`:

- `window.PIN` — 4 dígitos. Por defecto `"0000"`. Sirve de fallback para entradas sin PIN propio.
- `window.SCHEDULE` — array de `{ name, date, pin, photo }`. `date` en formato `YYYY-MM-DD`. `photo` admite ID de Google Drive, URL absoluta o `null`.
- `window.TASKS` — catálogo de tareas a marcar.

Cuando se modifique el calendario hay que **actualizar también `schedule.json`** para que el aviso matutino de Slack siga reflejando los cambios.

## Despliegue

Es estático. Funciona en GitHub Pages (`Settings → Pages → main / root`).

## Aviso matutino en Slack (n8n)

Workflow en `n8n-workflow.json`. Un único trigger:

1. **Schedule Trigger** a las 09:00.
2. **HTTP Request** a `https://raw.githubusercontent.com/Alexak98/YuTasks/main/schedule.json`.
3. **Code** que busca la entrada cuya fecha coincide con hoy y prepara el texto.
4. **Slack** envía el mensaje al canal configurado.

Para importarlo en n8n: menú de Workflows → Import from File → `n8n-workflow.json`. Configurar después la credencial y el canal de Slack en el último nodo.

El workflow es independiente de la tablet: lee directamente `schedule.json` del repo, así que aunque la tablet esté apagada el aviso se manda igual.
