/**
 * „Flughafen München“ ohne PLZ versteht Google als Stadtmitte (38 statt 11 km ab Freising),
 * „Munich Airport“/„MUC“ als Punkt am Rand des Geländes (7 km). Steht im Feld nur der Name des
 * Flughafens, wird deshalb die vollständige Adresse eingesetzt. Alles andere (Hotels am Flughafen,
 * andere Flughäfen, Adressen mit PLZ) bleibt unverändert.
 */
const NAME = /^(flughafen|airport|muc|terminal|t[12])$/;
const FILLER = /^(m(ü|ue|u)nchen|munich|international|franz|josef|strau(ß|ss)|deutschland|germany|de|[12])$/;

export function fullAirportAddress(address: string): string {
  const words = address.normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
    .flatMap((w) => (/^terminal[12]$/.test(w) ? ['terminal', w.slice(-1)] : [w]));
  if (!words.some((w) => NAME.test(w)) || !words.every((w) => NAME.test(w) || FILLER.test(w))) return address;
  const terminals = [...new Set(words.map((w) => w.match(/^t?([12])$/)?.[1]).filter(Boolean))];
  return `Flughafen München, ${terminals.length === 1 ? `Terminal ${terminals[0]}, ` : ''}85356 München-Flughafen`;
}

/** Adresse des Flughafens im Hero-Formular (index.html, #hxApt). */
export const AIRPORT_ADDRESS = 'Flughafen München, Nordallee 25, 85356 München-Flughafen';
// Zusätze aus den Google-Vorschlägen („Terminal 2 (Gates G-H), 85356 Oberding“, „Terminal 1d“ …)
const DETAIL = /^(85356|nordallee|oberding|freising|hallbergmoos|gates?|ebene|abflug|ankunft|[a-h]|\d{1,2}[a-h]?)$/;

/**
 * Nur für die Distanz: Jede Schreibweise des Flughafens (Terminal 1/2, Gates, Nordallee) zählt als derselbe
 * Punkt wie im Hero-Formular. Google misst sonst je nach Vorschlag 13–16 km ab Erding, also 43,50–50 €.
 * Gebucht wird weiter die eingegebene Adresse, damit der Fahrer das Terminal sieht.
 */
export function distanceAddress(address: string): string {
  const words = address.normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const isAirport = words.some((w) => NAME.test(w)) && words.some((w) => /^(85356|muc|m(ü|ue|u)nchen|munich)$/.test(w));
  return isAirport && words.every((w) => NAME.test(w) || FILLER.test(w) || DETAIL.test(w)) ? AIRPORT_ADDRESS : address;
}
