# YuTasks — Tareas de cocina

Aplicación web pensada para una **tablet** que muestra cada día la persona responsable de las tareas de cocina:

- Vaciar lavavajillas
- Tirar bolsas de basura de la cocina

## Estructura

- `index.html` — UI (Tailwind via CDN, Material Symbols, Plus Jakarta Sans + Inter).
- `data.js` — Listado de personas con su fecha asignada y catálogo de tareas.
- `app.js` — Lógica: selección del responsable de hoy/mañana, persistencia de tareas completadas en `localStorage`, modal con el calendario completo, auto-refresco a medianoche.

## Cómo funciona

1. Al cargar, lee la fecha del dispositivo y busca en `SCHEDULE` la entrada con esa fecha.
2. Si no hay entrada (fin de semana o fuera de rango), muestra al **próximo responsable** con la insignia *Próximo* y bloquea el check-off (no se puede marcar tareas para días futuros).
3. El bloque inferior muestra siempre el **siguiente responsable** en el calendario.
4. El botón del calendario abre un listado completo del turno.
5. Las tareas completadas se guardan por fecha en `localStorage` (clave `yutasks.completed.v1`).

## Despliegue

Es estático — basta con servirlo desde cualquier servidor o GitHub Pages.

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/Alexak98/YuTasks.git
git branch -M main
git push -u origin main
```

Para activar GitHub Pages: Settings → Pages → Source: `main` / root.

## Modificar el calendario

Editar `data.js`. Cada entrada es `{ name, date }` con `date` en formato `YYYY-MM-DD`.
