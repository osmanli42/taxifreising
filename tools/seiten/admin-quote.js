(async () => {
  const { API, $, zeige, text } = window.TF, token = new URLSearchParams(location.search).get('token');
  const url = API + '/inquiries/quote/' + encodeURIComponent(token || '');
  const fertig = (t, x) => { if (t) { text($('#f-titel'), t); text($('#f-text'), x); } zeige($('#laden'), false); zeige($('#angebot'), false); zeige($('#fertig'), true); $('#fertig').focus(); };
  const nein = m => { text($('#nein'), m); zeige($('#nein'), !!m); };
  if (!token) { text($('#laden'), 'Ungültiger Link, es fehlt der Token.'); return; }
  try {
    const r = await fetch(url), d = await r.json();
    if (!r.ok || d.error) { text($('#laden'), 'Anfrage nicht gefunden.'); return; }
    if (d.status === 'confirmed') { fertig('Buchung bestätigt.', 'Der Kunde hat das Angebot über ' + d.quoted_price + ' € bestätigt.'); return; }
    if (d.status === 'quoted') { fertig('Angebot bereits versendet.', 'Das Angebot über ' + d.quoted_price + ' € ist beim Kunden.'); return; }
    const ks = [[d.kindersitz_baby, 'Babyschale'], [d.kindersitz_kinder, 'Kindersitz'], [d.kindersitz_sitz, 'Sitzerhöhung']].filter(x => x[0] > 0).map(x => x[0] + ' x ' + x[1]).join(', ');
    const tag = /^\d{4}-\d\d-\d\d/.test(d.abholdatum || '') ? d.abholdatum.slice(0, 10).split('-').reverse().join('.') : d.abholdatum || '-';
    const w = { customerName: [d.anrede, d.vorname, d.nachname].filter(Boolean).join(' '), abholort: d.abholort, zielort: d.zielort, datum: tag + ' um ' + (d.abholzeit || '-') + ' Uhr', fahrgaeste: d.fahrgaeste, gepaeck: d.gepaeck ? d.gepaeck + ' Stück' : '', fahrzeug: d.fahrzeug, flugnummer: d.flugnummer, kindersitz: ks, anmerkungen: d.anmerkungen, customerPhone: d.phone, customerEmail: d.email };
    Object.keys(w).forEach(k => text($('#' + k), String(w[k] || '-')));
    zeige($('#laden'), false); zeige($('#angebot'), true);
  } catch (e) { text($('#laden'), 'Verbindungsfehler, bitte die Seite neu laden.'); return; }
  const k = $('#submitBtn');
  k.addEventListener('click', async () => {
    const price = parseFloat($('#price').value);
    if (!(price > 0)) { nein('Bitte einen gültigen Preis eingeben.'); $('#price').focus(); return; }
    nein(''); k.disabled = true; text(k, 'Wird gesendet');
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ price, admin_note: $('#note').value || null }) });
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.error || 'Unbekannter Fehler'); }
      fertig();
    } catch (e) { nein('Nicht gesendet: ' + e.message); k.disabled = false; text(k, 'Angebot senden'); }
  });
})();
