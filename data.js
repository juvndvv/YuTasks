// PIN requerido para marcar / desmarcar tareas (4 dígitos).
// Cambiar este valor cuando se decida el PIN definitivo.
window.PIN = "0000";

// URL del webhook de n8n que recibirá el estado actual de las tareas.
// Dejar en cadena vacía para desactivar el envío.
window.WEBHOOK_URL = "";

// Listado de responsables de cocina por fecha
// Tareas: Vaciar lavavajillas, tirar bolsas de basura de la cocina
//
// El campo `photo` admite tres formatos:
//   - ID de Google Drive: "1UsM_6Ix-XYLCVxzZayp9xFEf4h3-y-Ko"
//     (el fichero debe estar compartido como "Cualquiera con el enlace")
//   - URL absoluta (https://...)
//   - null o ausente → se mostrarán las iniciales como fallback
window.SCHEDULE = [
  { name: "Quique",               date: "2026-06-03", photo: null },
  { name: "Javier Feliu",         date: "2026-06-04", photo: null },
  { name: "Abigail Tomas",        date: "2026-06-05", photo: null },
  { name: "Aarón",                date: "2026-06-08", photo: null },
  { name: "Walid",                date: "2026-06-09", photo: null },
  { name: "Arturo Allepuz",       date: "2026-06-10", photo: null },
  { name: "Laura Mora",           date: "2026-06-11", photo: null },
  { name: "Ruben Miras Robles",   date: "2026-06-12", photo: null },
  { name: "Rodrigo Tera",         date: "2026-06-15", photo: null },
  { name: "Miguel Perez Sanchez", date: "2026-06-16", photo: null },
  { name: "Marcos Rodriguez",     date: "2026-06-17", photo: null },
  { name: "Alvaro Andres",        date: "2026-06-18", photo: "1TxsDvHDHpZhnwnN9trZfbZtUua5huKSI" },
  { name: "Pere",                 date: "2026-06-19", photo: null },
  { name: "Celia",                date: "2026-06-22", photo: null },
  { name: "Maria Font",           date: "2026-06-23", photo: null },
  { name: "Fabianne",             date: "2026-06-24", photo: null },
  { name: "Carlos Llopis",        date: "2026-06-25", photo: null },
  { name: "Marta",                date: "2026-06-26", photo: null },
  { name: "Raquel Batalla",       date: "2026-06-29", photo: null },
  { name: "Paula Schmidt",        date: "2026-06-30", photo: "1lrfhRwZKcgfY8V4eBsp2ZZPYYf8a_Mt-" },
  { name: "Aline Perles",         date: "2026-07-01", photo: null },
  { name: "Stefania Sullis",      date: "2026-07-02", photo: null },
  { name: "Ninoska",              date: "2026-07-03", photo: null },
  { name: "Alex",                 date: "2026-07-06", photo: "15ZgpGgar0teMTVm7M_r3P_WZ8Y5rx_Iz" },
  { name: "Vicente Ortiz",        date: "2026-07-07", photo: null },
  { name: "Victor",               date: "2026-07-08", photo: null },
  { name: "Maria Fernandez",      date: "2026-07-09", photo: null },
  { name: "Mercedes",             date: "2026-07-10", photo: "13PKdttQs8Uni4Ol8MRqVkWLXUJbvjQ0f" },
  { name: "Carlos",               date: "2026-07-13", photo: null },
  { name: "Pablo Claramunt",      date: "2026-07-14", photo: "1bm3uxzdM7gYJNNccV7pPVlCt3uowdc8p" },
  { name: "Luis Alejandro",       date: "2026-07-15", photo: "1wkS5jncF5T_j9i0Qbp0oC7PmsnSj62QR" },
  { name: "Juan Daniel",          date: "2026-07-16", photo: "1f1ODSEmZskpUcEYzqWMq05jAQvVhO5YO" },
  { name: "Jose Miguel",          date: "2026-07-17", photo: "19QemRCooct7hnPAVdst7qRBgY2jz1ZV-" },
  { name: "Ricardo",              date: "2026-07-20", photo: null },
  { name: "Edgar",                date: "2026-07-21", photo: null },
  { name: "Santiago Andres",      date: "2026-07-22", photo: "1x1iXfgE5tzWuWQ4HdwSKTBHihsEAmRfB" },
  { name: "Borja Pastor",         date: "2026-07-23", photo: "1Y1Hx6nWtVJETkJrU6rdlDPi9vvNB-Slk" },
  { name: "Pedro Martin",         date: "2026-07-24", photo: null },
  { name: "Ivan Ramirez",         date: "2026-07-27", photo: null },
  { name: "Maria Baquero",        date: "2026-07-28", photo: null },
  { name: "Miguel Aznar",         date: "2026-07-29", photo: null },
  { name: "Hugo",                 date: "2026-07-30", photo: "1llFwSJn9cp_IJ22vZ_KK1hsmuQlh1qg7" },
  { name: "Mario Labrandero",     date: "2026-07-31", photo: "1UsM_6Ix-XYLCVxzZayp9xFEf4h3-y-Ko" },
  { name: "Carlos Aparicio",      date: "2026-08-03", photo: null },
  { name: "Rino",                 date: "2026-08-04", photo: null },
  { name: "Quique",               date: "2026-08-05", photo: null },
  { name: "Javier Feliu",         date: "2026-08-06", photo: null },
  { name: "André",                date: "2026-08-07", photo: "1N0Y7a3Zuo4sMpLQWcJErQo3SqQ29pWKa" }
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
