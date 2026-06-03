# YuTasks — Tareas de cocina

Aplicación web para tablet que muestra cada día la persona responsable de las tareas de cocina y permite marcarlas como completadas con un PIN.

## Estructura

- `index.html` — UI (Tailwind via CDN, Material Symbols, Plus Jakarta Sans + Inter).
- `data.js` — Configuración: PIN, URL del webhook de n8n, listado de personas y catálogo de tareas.
- `app.js` — Lógica: responsable del día/siguiente, persistencia en `localStorage`, modal del calendario, modal del PIN, confeti al completar y envío de estado al webhook.

## Configuración rápida

Editar `data.js`:

- `window.PIN` — 4 dígitos. Por defecto `"0000"`.
- `window.WEBHOOK_URL` — URL del webhook de n8n. Dejar vacío para desactivar.
- `window.SCHEDULE` — array de `{ name, date, photo }`. `date` en formato `YYYY-MM-DD`. `photo` admite ID de Google Drive, URL absoluta o `null`.
- `window.TASKS` — catálogo de tareas a marcar.

## Despliegue

Es estático. Funciona en GitHub Pages (`Settings → Pages → main / root`).

## Integración con n8n + Slack

La tablet envía una **foto del estado actual** al webhook de n8n:

- En cada carga de la página.
- Cada vez que se marca o desmarca una tarea (tras validar el PIN).

### Payload

```json
{
  "date": "2026-06-03",
  "taskDate": "2026-06-03",
  "responsible": "Quique",
  "responsibleIsToday": true,
  "tasks": [
    { "id": "lavavajillas", "title": "Vaciar lavavajillas", "done": true,  "doneAt": "2026-06-03T10:15:00.000Z" },
    { "id": "basura",       "title": "Tirar bolsas de basura de la cocina", "done": false, "doneAt": null }
  ],
  "total": 4,
  "completed": 1,
  "pending": ["Tirar bolsas de basura de la cocina", "Recoger cocina", "Cerrar sombrillas de la terraza y ordenar las sillas"],
  "sentAt": "2026-06-03T10:15:00.000Z"
}
```

### Workflow recomendado en n8n

Un único workflow con **dos triggers** y memoria persistente vía `getWorkflowStaticData`:

#### 1. Trigger: Webhook (recibe la foto)

- Nodo **Webhook** (`POST`, ruta `/yutasks`). La URL resultante va a `window.WEBHOOK_URL` en `data.js`.
- Nodo **Code** justo después:

  ```js
  const data = $getWorkflowStaticData('global');
  data.lastSnapshot = $json.body;
  data.lastSnapshotAt = new Date().toISOString();
  return [{ json: { ok: true } }];
  ```

- Nodo **Respond to Webhook** devolviendo `{ "ok": true }`.

#### 2. Trigger: Schedule (chequeo a las 19:00)

- Nodo **Schedule Trigger** → cron `0 19 * * *` (zona horaria del workspace).
- Nodo **Code**: decide si hay que alertar.

  ```js
  const data = $getWorkflowStaticData('global');
  const snap = data.lastSnapshot;
  const today = new Date().toISOString().slice(0, 10);

  // Sin actividad hoy: enviar aviso genérico
  if (!snap || snap.date !== today) {
    return [{
      json: {
        alert: true,
        reason: "no-activity",
        text: `:warning: Hoy (${today}) no se ha registrado actividad en YuTasks. Revisa que las tareas de cocina se hayan hecho.`
      }
    }];
  }

  // Hay actividad pero quedan tareas pendientes
  if (snap.pending && snap.pending.length > 0) {
    const list = snap.pending.map(t => `• ${t}`).join("\n");
    return [{
      json: {
        alert: true,
        reason: "pending",
        text: `:rotating_light: *${snap.responsible}* ha dejado tareas sin marcar hoy (${today}):\n${list}`
      }
    }];
  }

  // Todo hecho: no alertar
  return [{ json: { alert: false } }];
  ```

- Nodo **IF**: condición `{{$json.alert}} === true`.
- Rama **true** → nodo **Slack** *Send Message*, canal a elegir, `text` = `{{$json.text}}`.
- Rama **false** → sin acción.

### Notas

- El campo `responsibleIsToday` es `false` cuando el día actual no tiene asignación (fin de semana o fuera de rango) y la app está mostrando al próximo responsable. En ese caso `pending` reflejará el estado del próximo día, no de hoy; ajusta la lógica si quieres ignorar esos casos.
- Si el tablet pasa todo el día apagado, n8n no recibirá actualizaciones y el chequeo de las 19h emitirá el aviso `no-activity`. Esto es intencional.
