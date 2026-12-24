(async () => {
  const { API, $, zeige, text } = window.TF, token = new URLSearchParams(location.search).get('token');
  const euro = p => Number(p).toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €';
  const tag = d => /^\d{4}-\d\d-\d\d/.test(d || '') ? d.slice(0, 10).split('-').reverse().join('.') : d || '-';
  const fertig = () => { zeige($('#laden'), false); zeige($('#angebot'), false); zeige($('#fertig'), true); $('#fertig').focus(); };
  if (!token) { text($('#laden'), 'Dieser Link ist ungültig. Bitte öffnen Sie den Link aus unserer E-Mail.'); return; }
  try {
    const r = await fetch(API + '/inquiries/quote-data/' + encodeURIComponent(token)), d = await r.json();
    if (!r.ok) throw 0;
    if (d.status === 'confirmed') { fertig(); return; }
    text($('#abholort'), d.abholort); text($('#zielort'), d.zielort); text($('#datum'), tag(d.abholdatum)); text($('#zeit'), d.abholzeit + ' Uhr');
    text($('#fahrgaeste'), String(d.fahrgaeste)); text($('#price'), euro(d.quoted_price));
    zeige($('#laden'), false); zeige($('#angebot'), true);
  } catch (e) { text($('#laden'), 'Die Fahrt konnte nicht geladen werden. Bitte versuchen Sie es noch einmal oder rufen Sie uns an.'); return; }
  const k = $('#confirmBtn');
  k.addEventListener('click', async () => {
    k.disabled = true; text(k, 'Wird bestätigt'); zeige($('#nein'), false);
    try { const r = await fetch(API + '/inquiries/confirm/' + encodeURIComponent(token), { method: 'POST' }); if (!r.ok) throw 0; fertig(); }
    catch (e) { text($('#nein'), 'Das hat nicht geklappt. Bitte versuchen Sie es noch einmal oder rufen Sie uns an.'); zeige($('#nein'), true); k.disabled = false; text(k, 'Verbindlich bestätigen'); }
  });
})();
