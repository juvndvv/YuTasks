# YuTasks — Tareas de cocina

Aplicación web para tablet que muestra cada día la persona responsable de las tareas de cocina y permite marcarlas como completadas con un PIN.

## Estructura

- `index.html` — UI (Tailwind via CDN, Material Symbols, Plus Jakarta Sans + Inter).
- `data.js` — Configuración: PIN, URL del webhook de intercambio, listado de personas y catálogo de tareas.
- `schedule.json` — Copia en JSON puro del calendario para que n8n lo lea sin tener que evaluar JavaScript.
- `app.js` — Lógica: responsable del día/siguiente, persistencia en `localStorage`, modal del calendario (con intercambio de turnos), modal del PIN y confeti al completar.
- `n8n-workflow.json` — Workflow del aviso matutino de Slack (09:00).
- `n8n-swap-workflow.json` — Workflow del intercambio de turnos: recibe el cambio desde la tablet y hace commit en `data.js` + `schedule.json`.

## Configuración rápida

Editar `data.js`:

- `window.PIN` — 4 dígitos. Por defecto `"0000"`. Sirve de fallback para entradas sin PIN propio.
- `window.SWAP_WEBHOOK_URL` — URL de producción del webhook de n8n que persiste los intercambios (ver más abajo). Si queda vacío, el intercambio solo se aplica en la tablet.
- `window.SCHEDULE` — array de `{ name, date, pin, photo }`. `date` en formato `YYYY-MM-DD`. `photo` admite ID de Google Drive, URL absoluta o `null`.
- `window.TASKS` — catálogo de tareas a marcar.

Cuando se modifique el calendario a mano hay que **actualizar también `schedule.json`** para que el aviso matutino de Slack siga reflejando los cambios.

## Calendario e intercambio de turnos

El modal del calendario (botón 📅) solo muestra **hoy y fechas futuras**; los días pasados se ocultan.

Con el botón **Intercambiar** se entra en modo selección: se eligen dos personas, se confirma con el **PIN de quien inicia** y se intercambian las fechas (cada persona conserva su PIN y foto). El cambio se aplica al instante en la tablet y, si `window.SWAP_WEBHOOK_URL` está configurado, se envía al webhook de n8n que actualiza `data.js` y `schedule.json` en el repo (única fuente de verdad, el aviso de Slack queda correcto).

Workflow en `n8n-swap-workflow.json`:

1. **Webhook** (`POST /yutasks-swap`) recibe `{ swap: { dateA, dateB } }`.
2. **HTTP Request** lee `data.js` y `schedule.json` vía API de GitHub.
3. **Code** intercambia `name/pin/photo` entre los dos huecos de fecha y regenera ambos ficheros.
4. **HTTP Request (PUT)** hace commit de los dos ficheros.

Requiere una credencial **Header Auth** con un token de GitHub (`Authorization: Bearer <PAT>` con permiso de escritura en el repo). Tras importarlo: configurar la credencial en los nodos HTTP, activar el workflow y copiar la URL de producción del webhook en `window.SWAP_WEBHOOK_URL`.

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
