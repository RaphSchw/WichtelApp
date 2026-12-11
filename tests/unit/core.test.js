import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pack, unpack, draw, messageFor, linkFor, newGroup, recipient, waLink, fmtDate, personLang } from '../../site/src/core.js';
import { DICT, tr } from '../../site/src/i18n.js';
import fs from 'node:fs';

const group = (people, ex = {}, opts = {}) => ({ ...newGroup('Familie 2026', 'Lisa'), people, ex, ...opts });

test('pack/unpack: Umlaute und Emoji bleiben erhalten', () => {
  const v = ['Jürgen', 'Ömer', 'Straße 🎄', 25, '2026-12-24'];
  assert.deepEqual(unpack(pack(v)), v);
});

test('pack: nur Zeichen, die sicher im #-Teil eines Links stehen', () => {
  assert.match(pack({ m: { 'Ä': 'ß', a: 'b' } }), /^[a-z2-7]+$/);
});

test('unpack: kaputte Eingaben ergeben null statt einem Fehler', () => {
  for (const bad of ['', 'abc', 'ÄÖÜ', '!!!', 'aaaaaaaaaaaaaaaa']) assert.equal(unpack(bad), null);
});

test('draw: gültige Zuordnung – jede Person schenkt und wird beschenkt, niemand sich selbst', () => {
  const P = ['Anna', 'Ben', 'Clara', 'David', 'Gisela', 'Markus'];
  for (let i = 0; i < 300; i++) {
    const m = draw(group(P));
    assert.deepEqual(Object.keys(m).sort(), [...P].sort());
    assert.deepEqual(Object.values(m).sort(), [...P].sort());
    for (const p of P) assert.notEqual(m[p], p);
  }
});

test('draw: Ausnahmen und Tauschpaar-Regel werden eingehalten', () => {
  const P = ['Anna', 'Ben', 'Clara', 'David', 'Gisela'];
  const ex = { Anna: ['Ben'], Ben: ['Anna'], Clara: ['David'] };
  for (let i = 0; i < 300; i++) {
    const m = draw(group(P, ex, { noswap: true }));
    assert.notEqual(m.Anna, 'Ben'); assert.notEqual(m.Ben, 'Anna'); assert.notEqual(m.Clara, 'David');
    for (const p of P) assert.notEqual(m[m[p]], p, `Tauschpaar ${p} ↔ ${m[p]}`);
  }
});

test('draw: unmögliche Regeln ergeben null', () => {
  const P = ['Anna', 'Ben', 'Clara'];
  assert.equal(draw(group(P, { Anna: ['Ben', 'Clara'] })), null);
  assert.equal(draw(group(['Anna', 'Ben'])), null, 'weniger als drei Personen');
});

test('draw: drei Personen mit Tauschpaar-Verbot ergeben einen Kreis', () => {
  const m = draw(group(['A', 'B', 'C'], {}, { noswap: true }));
  assert.equal(m[m[m.A]], 'A');
});

test('Nachricht: nennt Organisatorin, Nr., Budget, Datum und enthält einen gültigen Link', () => {
  const g = group(['Anna', 'Ben', 'Clara']);
  Object.assign(g, { budget: '25', date: '2026-12-24', round: 2, drawnAt: '2026-11-22', res: pack({ Anna: 'Ben', Ben: 'Clara', Clara: 'Anna' }) });
  const base = 'https://example.github.io/wichteln/';
  const msg = messageFor(g, 'Anna', base);
  assert.match(msg, /^Hallo Anna!/);
  assert.match(msg, /Lisa hat die Wichtel-Auslosung für „Familie 2026“ gemacht \(Auslosung Nr\. 2 vom 22\.11\.2026\)/);
  assert.match(msg, /Budget: 25 €\. Bescherung: 24\.12\.2026\./);
  const link = linkFor(g, 'Anna', base);
  assert.ok(msg.endsWith(link));
  assert.ok(link.startsWith(base + '#w-'));
  assert.deepEqual(unpack(link.split('#w-')[1]), ['Familie 2026', 'Anna', 'Ben', '25', '2026-12-24', 2, '2026-11-22', 'Lisa', 'de']);
  assert.equal(recipient(g, 'Clara'), 'Anna');
  assert.ok(waLink(g, 'Anna', base).startsWith('https://wa.me/?text=Hallo%20Anna!'));
});

test('Nachricht ohne Organisatorin und ohne Datum bleibt lesbar', () => {
  const g = { ...group(['A', 'B', 'C']), org: '', res: pack({ A: 'B', B: 'C', C: 'A' }) };
  const msg = messageFor(g, 'A', 'https://x.test/');
  assert.match(msg, /Die Wichtel-Auslosung für „Familie 2026“ ist fertig \(Auslosung Nr\. 1\)\./);
  assert.equal(fmtDate(''), '');
});

test('Nachricht auf Französisch, pro Person wählbar; Gast-Link trägt die Sprache', () => {
  const g = group(['Anna', 'Ben', 'Clara']);
  Object.assign(g, { budget: '25', date: '2026-12-24', round: 1, drawnAt: '2026-11-22', res: pack({ Anna: 'Ben', Ben: 'Clara', Clara: 'Anna' }), langs: { Clara: 'fr' } });
  assert.equal(personLang(g, 'Anna'), 'de');
  assert.equal(personLang(g, 'Clara'), 'fr');
  const msg = messageFor(g, 'Clara', 'https://x.test/');
  assert.match(msg, /^Bonjour Clara ! 🎁/);
  assert.match(msg, /Lisa a fait le tirage au sort pour « Familie 2026 » \(tirage n° 1 du 22\.11\.2026\)\. Budget : 25 €\. Échange des cadeaux : 24\.12\.2026\./);
  assert.equal(unpack(msg.split('#w-')[1])[8], 'fr');
  assert.match(messageFor(g, 'Anna', 'https://x.test/'), /^Hallo Anna!/);
});

test('Alte Runden ohne Sprachfeld schreiben weiter deutsch', () => {
  const g = { ...group(['A', 'B', 'C']), res: pack({ A: 'B', B: 'C', C: 'A' }) };
  delete g.lang; delete g.langs;
  assert.equal(personLang(g, 'A'), 'de');
  assert.match(messageFor(g, 'A', 'https://x.test/'), /^Hallo A!/);
});

test('Übersetzungen vollständig: jeder Text in Deutsch und Französisch, gleiche Art', () => {
  const de = Object.keys(DICT.de), fr = Object.keys(DICT.fr);
  assert.deepEqual(de.filter(k => !fr.includes(k)), [], 'fehlt auf Französisch');
  assert.deepEqual(fr.filter(k => !de.includes(k)), [], 'fehlt auf Deutsch');
  for (const k of de) assert.equal(typeof DICT.fr[k], typeof DICT.de[k], `Typ von ${k}`);
});

test('Jeder im Code benutzte Text existiert im Wörterbuch', () => {
  const used = new Set();
  for (const f of ['guest.js', 'orga.js', 'core.js']) {
    const src = fs.readFileSync(new URL(`../../site/src/${f}`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/\bt\(\s*'([^']+)'/g)) used.add(m[1]);
    for (const m of src.matchAll(/\btr\([^,]+,\s*'([^']+)'/g)) used.add(m[1]);
  }
  const missing = [...used].filter(k => !(k in DICT.de) && !k.endsWith('.'));
  assert.deepEqual(missing, []);
  assert.ok(used.size > 50, `nur ${used.size} Texte gefunden – sind die Seiten übersetzt?`);
});

test('Alte Links aus der Version vor der Übersetzung lassen sich weiter lesen', () => {
  const fx = JSON.parse(fs.readFileSync(new URL('../fixtures/v1.json', import.meta.url), 'utf8'));
  for (const [p, tok] of Object.entries(fx.guestTokens)) {
    const o = unpack(tok);
    assert.equal(o.length, 8, 'alter Link ohne Sprachfeld');
    assert.equal(o[1], p); assert.equal(o[2], fx.expected[p]);
  }
  assert.equal(recipient(fx.group, 'Anna'), fx.expected.Anna);
});
