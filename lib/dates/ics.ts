function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * Génère un fichier iCalendar (.ics) RFC 5545 pour les deux journées officielles JEB 2027.
 * Heures en UTC correspondant à Africa/Porto-Novo (UTC+1) : 09h00 = 08:00Z, 18h00 = 17:00Z.
 */
export function generateJebIcs(siteUrl = "https://jeb2027.vercel.app"): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BSFE ENSBBA//JEB 2027//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:JEB 2027 — Journée des Étudiants Biotechnologues",
    "BEGIN:VEVENT",
    "UID:jeb-2027-jour1@ensbba.bj",
    "DTSTAMP:20261219T000000Z",
    "DTSTART:20270205T080000Z",
    "DTEND:20270205T170000Z",
    `SUMMARY:${escapeIcsText("JEB 2027 — Jour 1 : Journée scientifique")}`,
    `DESCRIPTION:${escapeIcsText("Conférence/panel, présentations des filières, concours scientifiques, cérémonie de distinction, jeux (Jeu de Dame, jeux de cartes, Ludo, Baby-foot) et restauration. Programme complet : " + siteUrl + "/programme")}`,
    `LOCATION:${escapeIcsText("ENSBBA — Centre universitaire de Dassa-Zoumè, Bénin")}`,
    "END:VEVENT",
    "BEGIN:VEVENT",
    "UID:jeb-2027-jour2@ensbba.bj",
    "DTSTAMP:20261219T000000Z",
    "DTSTART:20270206T080000Z",
    "DTEND:20270206T170000Z",
    `SUMMARY:${escapeIcsText("JEB 2027 — Jour 2 : Cohésion & détente")}`,
    `DESCRIPTION:${escapeIcsText("Pique-nique par filière et promotion, jeux collectifs, compétitions inter-filières et prestations culturelles. Programme complet : " + siteUrl + "/programme")}`,
    `LOCATION:${escapeIcsText("ENSBBA — Centre universitaire de Dassa-Zoumè, Bénin")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.join("\r\n")}\r\n`;
}
