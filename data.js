// Listado de responsables de cocina por fecha
// Tareas: Vaciar lavavajillas, tirar bolsas de basura de la cocina
window.SCHEDULE = [
  { name: "Abigail Tomas",        date: "2026-06-05" },
  { name: "Aarón",                date: "2026-06-08" },
  { name: "Walid",                date: "2026-06-09" },
  { name: "Arturo Allepuz",       date: "2026-06-10" },
  { name: "Laura Mora",           date: "2026-06-11" },
  { name: "Ruben Miras Robles",   date: "2026-06-12" },
  { name: "Rodrigo Tera",         date: "2026-06-15" },
  { name: "Miguel Perez Sanchez", date: "2026-06-16" },
  { name: "Marcos Rodriguez",     date: "2026-06-17" },
  { name: "Alvaro Andres",        date: "2026-06-18" },
  { name: "Pere",                 date: "2026-06-19" },
  { name: "Celia",                date: "2026-06-22" },
  { name: "Maria Font",           date: "2026-06-23" },
  { name: "Fabianne",             date: "2026-06-24" },
  { name: "Carlos Llopis",        date: "2026-06-25" },
  { name: "Marta",                date: "2026-06-26" },
  { name: "Raquel Batalla",       date: "2026-06-29" },
  { name: "Paula Schmidt",        date: "2026-06-30" },
  { name: "Aline Perles",         date: "2026-07-01" },
  { name: "Stefania Sullis",      date: "2026-07-02" },
  { name: "Ninoska",              date: "2026-07-03" },
  { name: "Alex",                 date: "2026-07-06" },
  { name: "Victor",               date: "2026-07-07" },
  { name: "Maria Fernandez",      date: "2026-07-08" },
  { name: "Mercedes",             date: "2026-07-09" },
  { name: "Carlos",               date: "2026-07-10" },
  { name: "Pablo Claramunt",      date: "2026-07-13" },
  { name: "Luis Alejandro",       date: "2026-07-14" },
  { name: "Juan Daniel",          date: "2026-07-15" },
  { name: "Jose Miguel",          date: "2026-07-16" },
  { name: "Ricardo",              date: "2026-07-17" },
  { name: "Edgar",                date: "2026-07-20" },
  { name: "Santiago Andres",      date: "2026-07-21" },
  { name: "Borja Pastor",         date: "2026-07-22" },
  { name: "Pedro Martin",         date: "2026-07-23" },
  { name: "Ivan Ramirez",         date: "2026-07-24" },
  { name: "Maria Baquero",        date: "2026-07-27" },
  { name: "Miguel Aznar",         date: "2026-07-28" },
  { name: "Hugo",                 date: "2026-07-29" },
  { name: "Mario",                date: "2026-07-30" },
  { name: "Carlos Aparicio",      date: "2026-07-31" },
  { name: "Rino",                 date: "2026-08-03" },
  { name: "Quique",               date: "2026-08-04" },
  { name: "Javier Feliu",         date: "2026-08-05" }
];

window.TASKS = [
  {
    id: "lavavajillas",
    title: "Vaciar lavavajillas",
    category: "Cocina",
    accent: "primary",
    badgeClass: "bg-primary-fixed text-on-primary-fixed-variant",
    meta: "10 min",
    metaIcon: "alarm"
  },
  {
    id: "basura",
    title: "Tirar bolsas de basura de la cocina",
    category: "Cocina",
    accent: "primary",
    badgeClass: "bg-primary-fixed text-on-primary-fixed-variant",
    meta: "5 min",
    metaIcon: "delete"
  },
  {
    id: "recoger-cocina",
    title: "Recoger cocina",
    category: "Cocina",
    accent: "primary",
    badgeClass: "bg-primary-fixed text-on-primary-fixed-variant",
    meta: "15 min",
    metaIcon: "cleaning_services"
  },
  {
    id: "terraza",
    title: "Cerrar sombrillas de la terraza y ordenar las sillas",
    category: "Exterior",
    accent: "secondary",
    badgeClass: "bg-secondary-container text-on-secondary-container",
    meta: "Al aire libre",
    metaIcon: "wb_sunny"
  }
];
