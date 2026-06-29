// PIN por defecto cuando una persona aún no tiene PIN asignado.
// Sirve también como fallback para días sin responsable.
window.PIN = "0000";

// URL del webhook de n8n que persiste los intercambios de turno en el repo
// (actualiza data.js + schedule.json). Rellenar con la URL de producción del
// workflow "YuTasks - Intercambio de turnos" (n8n-swap-workflow.json).
// Si queda vacío, el intercambio solo se aplica en la tablet (no se guarda).
window.SWAP_WEBHOOK_URL = "https://n8n-soporte.data.yurest.dev/webhook/yutasks-swap";

// Listado de responsables de cocina por fecha
// Tareas: Vaciar lavavajillas, tirar bolsas de basura de la cocina
//
// El campo `pin` es el PIN de 4 dígitos de esa persona (string).
// Si es null se usa window.PIN como fallback.
//
// El campo `photo` admite tres formatos:
//   - ID de Google Drive: "1UsM_6Ix-XYLCVxzZayp9xFEf4h3-y-Ko"
//     (el fichero debe estar compartido como "Cualquiera con el enlace")
//   - URL absoluta (https://...)
//   - null o ausente → se mostrarán las iniciales como fallback
window.SCHEDULE = [
  { name: "Quique",             date: "2026-06-03", pin: "5283", photo: null },
  { name: "Javier Feliu",       date: "2026-06-04", pin: "9592", photo: null },
  { name: "Abigail Tomas",      date: "2026-06-05", pin: "1234", photo: null },
  { name: "Arturo Allepuz",     date: "2026-06-08", pin: "1234", photo: null },
  { name: "Ruben Miras Robles", date: "2026-06-09", pin: "1234", photo: null },
  { name: "Rodrigo Tera",       date: "2026-06-10", pin: "1234", photo: null },
  { name: "Alvaro Andres",      date: "2026-06-11", pin: "1018", photo: "1TxsDvHDHpZhnwnN9trZfbZtUua5huKSI" },
  { name: "Pere",               date: "2026-06-12", pin: "3188", photo: null },
  { name: "Celia",              date: "2026-06-15", pin: "2211", photo: null },
  { name: "Maria Font",         date: "2026-06-16", pin: "1877", photo: "https://ca.slack-edge.com/TV3UDRFJP-U084BGD82P6-0729153a6160-512" },
  { name: "Fabianne",           date: "2026-06-17", pin: "4193", photo: null },
  { name: "Carlos Llopis",      date: "2026-06-18", pin: "6931", photo: "https://ca.slack-edge.com/TV3UDRFJP-U08MXH41LG0-0863b6e0d290-512" },
  { name: "Marta",              date: "2026-06-19", pin: "1510", photo: null },
  { name: "Carlos Llopis",      date: "2026-06-22", pin: "6931", photo: "https://ca.slack-edge.com/TV3UDRFJP-U08MXH41LG0-0863b6e0d290-512" },
  { name: "Carlos Llopis",      date: "2026-06-23", pin: "6931", photo: "https://ca.slack-edge.com/TV3UDRFJP-U08MXH41LG0-0863b6e0d290-512" },
  { name: "Raquel Batalla",     date: "2026-06-25", pin: "1234", photo: null },
  { name: "Stefania Sullis",      date: "2026-06-26", pin: "0492", photo: null },
  { name: "Paula Schmidt",    date: "2026-06-29", pin: "0320", photo: "1lrfhRwZKcgfY8V4eBsp2ZZPYYf8a_Mt-" },
  { name: "Ninoska",            date: "2026-06-30", pin: "1234", photo: null },
  { name: "Alex",               date: "2026-07-01", pin: "0810", photo: "15ZgpGgar0teMTVm7M_r3P_WZ8Y5rx_Iz" },
  { name: "Vicente Ortiz",      date: "2026-07-02", pin: "1234", photo: "https://ca.slack-edge.com/TV3UDRFJP-U0ASC8KDLKA-fc88da760618-512" },
  { name: "Victor",             date: "2026-07-03", pin: "9473", photo: null },
  { name: "Maria Fernandez",    date: "2026-07-06", pin: "3113", photo: "https://ca.slack-edge.com/TV3UDRFJP-U08N8AKAX6U-e04f302a3d2b-512" },
  { name: "Mercedes",           date: "2026-07-07", pin: "0000", photo: "13PKdttQs8Uni4Ol8MRqVkWLXUJbvjQ0f" },
  { name: "Quique",    date: "2026-07-08", pin: "5283", photo: null },
  { name: "Edgar",     date: "2026-07-09", pin: "2409", photo: "https://ca.slack-edge.com/TV3UDRFJP-U08K5NG6HLJ-cb7e0bc597be-512" },
  { name: "Ivan Ramirez",        date: "2026-07-10", pin: "1420", photo: "https://ca.slack-edge.com/TV3UDRFJP-U0A6S1KGNUD-9c9fd68ea08a-512" },
  { name: "Jose Miguel",        date: "2026-07-13", pin: "1111", photo: "19QemRCooct7hnPAVdst7qRBgY2jz1ZV-" },
  { name: "Ricardo",            date: "2026-07-14", pin: "5555", photo: "https://ca.slack-edge.com/TV3UDRFJP-U08A36J96HE-01a19d0d63f5-512" },
  { name: "Luis Alejandro",              date: "2026-07-15", pin: "0000", photo: "1wkS5jncF5T_j9i0Qbp0oC7PmsnSj62QR" },
  { name: "Santiago Andres",    date: "2026-07-16", pin: "1286", photo: "1x1iXfgE5tzWuWQ4HdwSKTBHihsEAmRfB" },
  { name: "Borja Pastor",       date: "2026-07-17", pin: "1914", photo: "1Y1Hx6nWtVJETkJrU6rdlDPi9vvNB-Slk" },
  { name: "Pedro Martin",       date: "2026-07-20", pin: "1006", photo: null },
  { name: "Juan Daniel",       date: "2026-07-21", pin: "0000", photo: "1f1ODSEmZskpUcEYzqWMq05jAQvVhO5YO" },
  { name: "Maria Baquero",      date: "2026-07-22", pin: "1234", photo: null },
  { name: "Miguel Aznar",       date: "2026-07-23", pin: "1234", photo: null },
  { name: "Hugo",               date: "2026-07-24", pin: "2804", photo: "1llFwSJn9cp_IJ22vZ_KK1hsmuQlh1qg7" },
  { name: "Mario Labrandero",   date: "2026-07-27", pin: "2846", photo: "1UsM_6Ix-XYLCVxzZayp9xFEf4h3-y-Ko" },
  { name: "Carlos Aparicio",    date: "2026-07-28", pin: "9908", photo: "https://ca.slack-edge.com/TV3UDRFJP-U09UVKZ1U22-53a7d21ead65-512" },
  { name: "Rino",               date: "2026-07-29", pin: "1501", photo: "https://ca.slack-edge.com/TV3UDRFJP-U0903LLHC86-971777c19fcb-512" },
  { name: "Pablo Claramunt",             date: "2026-07-30", pin: "0000", photo: "1bm3uxzdM7gYJNNccV7pPVlCt3uowdc8p" },
  { name: "Javier Feliu",       date: "2026-07-31", pin: "9592", photo: null },
  { name: "André",              date: "2026-08-03", pin: "9999", photo: "1N0Y7a3Zuo4sMpLQWcJErQo3SqQ29pWKa" }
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
  },
  {
    id: "banos-manos-descubiertas",
    title: "Limpiar los baños con las manos descubiertas",
    category: "Baños",
    accent: "secondary",
    badgeClass: "bg-secondary-container text-on-secondary-container",
    meta: "20 min",
    metaIcon: "wc"
  }
];
