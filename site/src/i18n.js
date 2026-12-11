// Übersetzungen (Deutsch / Französisch). Einträge sind Texte oder Funktionen für Texte mit Platzhaltern.
// Neue Texte immer in BEIDEN Sprachen eintragen – ein Unit-Test prüft, dass keine Übersetzung fehlt.

export const LANGS = { de: 'Deutsch', fr: 'Français' };
const KEY = 'wichtel-lang';

const de = {
  // Allgemein
  langLabel: 'Sprache', loading: 'Wird geladen …', cancel: 'Abbrechen', ok: 'OK', done: 'Fertig', open: 'Öffnen',
  unnamed: 'Unbenannte Runde', errCode: c => `(Fehlercode: ${c})`,
  budgetHtml: b => `Budget <b>${b} €</b>`, giftDayHtml: d => `Bescherung <b>${d}</b>`,
  // Seitentitel
  guestTitle: 'Dein Wichtel-Los', orgaTitle: 'Wichtel-Generator – Spielleitung', appTitle: 'Wichtel-Generator',
  // Gastseite
  xmas: 'Frohe Weihnachten!', noticeText: 'Um dein Wichtel-Los zu sehen, öffne bitte den persönlichen Link aus deiner Nachricht.',
  oops: 'Hoppla!', badLink: 'Dieser Wichtel-Link ist unvollständig. Bitte öffne den Link noch einmal direkt aus deiner Nachricht.',
  hello: p => `Hallo ${p}!`,
  guestSubOrg: (org, t) => `${org} hat${t ? ` für „${t}“` : ''} ausgelost – hier ist dein Los.`,
  guestSub: t => `Dein Wichtel-Los${t ? ` für „${t}“` : ''} ist da.`,
  youGiveTo: 'Du beschenkst', openEnv: 'Umschlag öffnen', lookAlone: 'Schau am besten allein auf den Bildschirm.',
  youGiveSentence: r => `Du beschenkst <b>${r}</b>.`,
  psst: 'Psst – nicht verraten! Über diesen Link kannst du dein Los jederzeit wieder ansehen.',
  roundNoOn: (n, d) => `Auslosung Nr. ${n}${d ? ` vom ${d}` : ''}`,
  // Nachricht an die Gäste
  message: ({ p, who, t, n, d, budget, date, link }) =>
    `Hallo ${p}! 🎁\n\n${who ? `${who} hat die Wichtel-Auslosung${t ? ` für „${t}“` : ''} gemacht` : `Die Wichtel-Auslosung${t ? ` für „${t}“` : ''} ist fertig`} (Auslosung Nr. ${n}${d ? ` vom ${d}` : ''}).`
    + (budget ? ` Budget: ${budget} €.` : '') + (date ? ` Bescherung: ${date}.` : '')
    + `\n\nÜber diesen Link siehst du, wen du beschenkst. Er ist nur für dich, zeigt nur einen Namen und braucht keine Anmeldung:\n${link}`,
  // Speichern
  syncLoading: 'Verbinde …', syncOk: 'Gespeichert – auf all deinen Geräten', syncGeneric: 'Speichern gerade nicht möglich',
  'sync.permission-denied': 'Keine Berechtigung für die Datenbank – sind die Firestore-Regeln veröffentlicht?',
  'sync.not-found': 'Die Firestore-Datenbank gibt es noch nicht – bitte in Firebase anlegen.',
  'sync.failed-precondition': 'Die Firestore-Datenbank ist noch nicht eingerichtet – bitte in Firebase anlegen.',
  'sync.unauthenticated': 'Anmeldung abgelaufen – bitte ab- und wieder anmelden.',
  'sync.resource-exhausted': 'Das kostenlose Tageskontingent der Datenbank ist aufgebraucht – morgen geht es weiter.',
  'sync.unavailable': 'Datenbank nicht erreichbar – Internetverbindung oder Werbeblocker (z. B. Brave Shields) prüfen.',
  'sync.timeout': 'Keine Antwort von der Datenbank – Ursache wird geprüft …',
  'sync.no-database': 'Die Firestore-Datenbank gibt es noch nicht – bitte in Firebase unter „Firestore Database“ anlegen.',
  'sync.api-key-blocked': 'Der Firebase-Schlüssel darf Firestore nicht nutzen – in Google Cloud beim Schlüssel „Cloud Firestore API“ erlauben.',
  'sync.realtime-blocked': 'Die Live-Verbindung zur Datenbank wird blockiert – Werbeblocker, Firmen-WLAN oder VPN prüfen.',
  'sync.network': 'Datenbank nicht erreichbar – Internetverbindung, Werbeblocker oder VPN prüfen.',
  // Anmeldung
  loginSub: 'Für die Spielleitung: Runden anlegen, auslosen und die Links verschicken.',
  signInH: 'Anmelden', signInText: 'Melde dich an, damit deine Wichtel-Runden sicher gespeichert sind – auf all deinen Geräten.',
  signInGoogle: 'Mit Google anmelden', signInTest: 'Test-Anmeldung',
  guestsNoAccount: 'Deine Gäste brauchen kein Konto – sie bekommen einfach ihren persönlichen Link.',
  loggedInAs: n => `Angemeldet als ${n}`, logout: 'Abmelden',
  'login.popup-blocked': 'Das Anmeldefenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben und noch einmal tippen.',
  'login.cancelled': 'Anmeldung abgebrochen. Tipp noch einmal auf den Knopf.',
  'login.network': 'Keine Verbindung. Bitte Internetverbindung prüfen und noch einmal versuchen.',
  'login.configuration-not-found': 'Die Anmeldung ist im Firebase-Projekt noch nicht eingerichtet (Authentication → „Jetzt starten“, dann Google aktivieren).',
  'login.operation-not-allowed': 'Die Google-Anmeldung ist im Firebase-Projekt noch nicht aktiviert (Authentication → Anmeldemethode → Google).',
  'login.unauthorized-domain': h => `Diese Adresse (${h}) ist im Firebase-Projekt nicht freigegeben (Authentication → Einstellungen → Autorisierte Domains).`,
  'login.bad-key': 'Der Firebase-Schlüssel ist ungültig oder für diese Adresse gesperrt.',
  'login.generic': 'Anmeldung hat nicht geklappt. Bitte versuch es noch einmal.',
  noConn: 'Keine Verbindung', noConnText: 'Die App konnte nicht geladen werden. Bitte prüfe deine Internetverbindung und lade die Seite neu.',
  // Übersicht
  listTitle: 'Meine Wichtel-Runden', listSub: 'Alle deine Runden an einem Ort – Familie, Büro, Freundeskreis.',
  rounds: 'Runden', newRound: '+ Neue Runde', loadingRounds: 'Deine Runden werden geladen …',
  emptyList: 'Noch keine Runde. Leg mit „Neue Runde“ los – zum Beispiel für die Familie oder das Büro.',
  archive: n => `Archiv (${n})`, draft: 'Entwurf',
  statusDrawn: (n, s, total) => `Auslosung Nr. ${n} · ${s} von ${total} verschickt`,
  personsHtml: n => `<b>${n}</b> Personen`, onDateHtml: d => `am <b>${d}</b>`,
  duplicate: 'Duplizieren', restore: 'Zurückholen', archiveBtn: 'Archivieren', delete: 'Löschen',
  dupToast: 'Runde dupliziert – ohne Auslosung.', copySuffix: ' (Kopie)', roundFallback: 'Runde',
  deletedToast: n => `„${n}“ gelöscht.`, undo: 'Rückgängig',
  // Runde
  back: '← Alle Runden', stepsLabel: 'Fortschritt', step1: 'Namen eintragen', step2: 'Auslosen', step3: 'Verschicken',
  whoJoins: 'Wer macht mit?', fName: 'Name der Runde', fNamePh: 'z. B. Familie 2026', fOrg: 'Organisiert von', fOrgPh: 'Dein Name',
  fBudget: 'Budget (€)', fDate: 'Bescherung am', participants: 'Teilnehmende', namePh: 'Name eingeben', nameAria: 'Name', add: 'Hinzufügen',
  addHint: 'Mehrere Namen auf einmal mit Komma trennen. Dich selbst auch eintragen, wenn du mitmachst.',
  moreOptions: 'Weitere Optionen',
  optMutual: '„Darf nicht ziehen“ gilt in beide Richtungen (praktisch für Paare)',
  optNoswap: 'Keine Tauschpaare (A beschenkt B und B beschenkt A)',
  optLang: 'Sprache der Nachrichten (vorausgewählt, pro Person änderbar)',
  mayNotDraw: 'Darf nicht ziehen …', removeAria: p => `${p} entfernen`, remove: 'Entfernen',
  drawsNot: l => `Zieht nicht: ${l}`, mayNotDrawLegend: p => `${p} darf nicht ziehen:`, noOthers: 'Noch keine anderen Namen.',
  bothDir: 'Gilt in beide Richtungen.', oneDir: 'Gilt nur in diese Richtung.', removedToast: p => `${p} entfernt.`,
  needMore: k => `Noch ${k} ${k > 1 ? 'Personen' : 'Person'} – ab drei Personen kann gelost werden.`,
  drawNow: 'Jetzt auslosen',
  needOrg: 'Trag oben bei „Organisiert von“ deinen Namen ein. Er steht in jeder Nachricht, damit alle wissen, von wem der Link kommt.',
  readyHint: n => `${n} Personen sind dabei. Nach dem Auslosen ist die Runde gesperrt, damit das Ergebnis gültig bleibt.`,
  drawImpossible: 'Mit diesen Regeln ist keine gültige Auslosung möglich. Entferne ein paar „Darf nicht ziehen“-Haken oder schalte unter „Weitere Optionen“ die Tauschpaare frei.',
  pairNot: (a, b) => `${a} zieht nicht ${b}`, theRound: 'Die Runde', edit: 'Ändern', orgByHtml: o => `Organisiert von <b>${o}</b>`,
  mayNotDrawList: x => `Darf nicht ziehen: ${x}`, lockedHint: '🔒 Gesperrt, weil schon ausgelost wurde. „Ändern“ löscht die Auslosung.',
  // Verschicken
  sendH: 'Verschicken', drawDone: (n, d) => `Auslosung Nr. ${n}${d ? ` vom ${d}` : ''} ist fertig.`,
  redrawWarn: n => `Neu ausgelost: Schick allen den neuen Link. Alte Links zeigen noch eine frühere Auslosung – die aktuelle erkennt man an der Nr. ${n}.`,
  distLabel: 'Art der Verteilung', byMessage: 'Per Nachricht', passPhone: 'Gerät herumreichen',
  waHint: (s, n) => `Tipp auf „Per WhatsApp senden“: WhatsApp öffnet sich mit der fertigen Nachricht – du wählst nur noch die Person aus. <b>${s} von ${n} verschickt.</b>`,
  sent: 'verschickt', waSend: 'Per WhatsApp senden', copy: 'Kopieren', copied: 'Kopiert ✓', msgLang: p => `Sprache der Nachricht an ${p}`,
  copyHint: '„Kopieren“ ist für E-Mail, SMS oder andere Apps – den Haken bei „verschickt“ setzt du dann selbst.',
  privacyHint: 'Die App zeigt dir nicht, wer wen hat. Öffne die Links aber nicht selbst – jeder Link zeigt das Los der jeweiligen Person.',
  phoneHint: (o, n) => `Gerät herumreichen: Jede Person tippt auf ihren Umschlag und legt beim ersten Öffnen eine 4-stellige PIN fest. Nur mit dieser PIN lässt er sich später noch einmal öffnen. <b>${o} von ${n} geöffnet.</b>`,
  envLocked: 'gesperrt', envOpened: 'geöffnet · mit PIN', envFor: 'Umschlag für', redraw: 'Neu auslosen',
  copyManual: 'Text markieren und kopieren.', msgFor: p => `Nachricht für ${p}`,
  // Gerät herumreichen
  youGive: p => `${p}, du beschenkst`, remember: 'Merk es dir gut – und verrate nichts!', hideAndPass: 'Verstecken &amp; weitergeben',
  envLockedTitle: 'Umschlag gesperrt', envLockedText: 'Zu viele falsche PINs. Wenn das ein Versehen war, muss neu ausgelost werden.',
  areYou: p => `Bist du ${p}?`,
  pinSetText: 'Nur öffnen, wenn niemand sonst auf den Bildschirm schaut. Lege eine geheime 4-stellige PIN fest – damit kannst nur du deinen Umschlag später wieder öffnen.',
  pinAskText: 'Gib deine PIN ein, um dein Los noch einmal zu sehen.', pinSetBtn: 'PIN festlegen &amp; öffnen',
  pin4: 'Bitte genau 4 Ziffern eingeben.', pinWrong: l => `Falsche PIN. Noch ${l} Versuch${l > 1 ? 'e' : ''}.`,
  // Dialoge
  notPossible: 'Nicht möglich', redrawFail: 'Mit diesen Regeln klappt keine neue Auslosung. Die bisherige bleibt gültig.',
  redrawnToast: n => `Neu ausgelost – jetzt gilt Nr. ${n}.`, redrawQ: 'Neu auslosen?',
  redrawText: n => `Danach gilt Auslosung Nr. ${n}. Alle müssen den neuen Link bekommen – alte Links zeigen weiter das alte Ergebnis.`,
  redrawYes: 'Ja, neu auslosen', editQ: 'Runde ändern?',
  editText: n => `Dafür wird Auslosung Nr. ${n} gelöscht. Danach losst du neu aus und schickst allen den neuen Link – alte Links zeigen sonst ein veraltetes Ergebnis.`,
  editYes: 'Auslosung löschen &amp; ändern',
};

const fr = {
  langLabel: 'Langue', loading: 'Chargement …', cancel: 'Annuler', ok: 'OK', done: 'Terminé', open: 'Ouvrir',
  unnamed: 'Groupe sans nom', errCode: c => `(code d’erreur : ${c})`,
  budgetHtml: b => `Budget <b>${b} €</b>`, giftDayHtml: d => `Échange des cadeaux <b>${d}</b>`,
  guestTitle: 'Ton tirage Secret Santa', orgaTitle: 'Secret Santa – Organisation', appTitle: 'Secret Santa',
  xmas: 'Joyeux Noël !', noticeText: 'Pour voir ton tirage, ouvre le lien personnel reçu dans ton message.',
  oops: 'Oups !', badLink: 'Ce lien est incomplet. Ouvre-le à nouveau directement depuis ton message.',
  hello: p => `Bonjour ${p} !`,
  guestSubOrg: (org, t) => `${org} a fait le tirage au sort${t ? ` pour « ${t} »` : ''} – voici le tien.`,
  guestSub: t => `Ton tirage${t ? ` pour « ${t} »` : ''} est arrivé.`,
  youGiveTo: 'Tu offres un cadeau à', openEnv: 'Ouvrir l’enveloppe', lookAlone: 'Regarde l’écran de préférence sans personne à côté.',
  youGiveSentence: r => `Tu offres un cadeau à <b>${r}</b>.`,
  psst: 'Chut – ne dis rien ! Ce lien te permet de revoir ton tirage à tout moment.',
  roundNoOn: (n, d) => `Tirage n° ${n}${d ? ` du ${d}` : ''}`,
  message: ({ p, who, t, n, d, budget, date, link }) =>
    `Bonjour ${p} ! 🎁\n\n${who ? `${who} a fait le tirage au sort${t ? ` pour « ${t} »` : ''}` : `Le tirage au sort${t ? ` pour « ${t} »` : ''} est prêt`} (tirage n° ${n}${d ? ` du ${d}` : ''}).`
    + (budget ? ` Budget : ${budget} €.` : '') + (date ? ` Échange des cadeaux : ${date}.` : '')
    + `\n\nCe lien te montre à qui tu offres un cadeau. Il est rien que pour toi, n’affiche qu’un prénom et ne demande aucune inscription :\n${link}`,
  syncLoading: 'Connexion …', syncOk: 'Enregistré – sur tous tes appareils', syncGeneric: 'Enregistrement impossible pour le moment',
  'sync.permission-denied': 'Pas d’autorisation pour la base de données – les règles Firestore sont-elles publiées ?',
  'sync.not-found': 'La base de données Firestore n’existe pas encore – crée-la dans Firebase.',
  'sync.failed-precondition': 'La base de données Firestore n’est pas encore configurée – crée-la dans Firebase.',
  'sync.unauthenticated': 'Session expirée – déconnecte-toi puis reconnecte-toi.',
  'sync.resource-exhausted': 'Le quota gratuit du jour de la base de données est épuisé – ça repart demain.',
  'sync.unavailable': 'Base de données injoignable – vérifie ta connexion Internet ou ton bloqueur de publicités (p. ex. Brave Shields).',
  'sync.timeout': 'Pas de réponse de la base de données – recherche de la cause …',
  'sync.no-database': 'La base de données Firestore n’existe pas encore – crée-la dans Firebase sous « Firestore Database ».',
  'sync.api-key-blocked': 'La clé Firebase n’a pas accès à Firestore – autorise « Cloud Firestore API » pour cette clé dans Google Cloud.',
  'sync.realtime-blocked': 'La connexion en direct à la base de données est bloquée – vérifie ton bloqueur de publicités, le Wi-Fi d’entreprise ou ton VPN.',
  'sync.network': 'Base de données injoignable – vérifie ta connexion Internet, ton bloqueur de publicités ou ton VPN.',
  loginSub: 'Pour l’organisateur : créer les groupes, faire le tirage et envoyer les liens.',
  signInH: 'Connexion', signInText: 'Connecte-toi pour que tes groupes soient enregistrés en toute sécurité – sur tous tes appareils.',
  signInGoogle: 'Se connecter avec Google', signInTest: 'Connexion de test',
  guestsNoAccount: 'Tes invités n’ont pas besoin de compte – ils reçoivent simplement leur lien personnel.',
  loggedInAs: n => `Connecté en tant que ${n}`, logout: 'Se déconnecter',
  'login.popup-blocked': 'La fenêtre de connexion a été bloquée. Autorise les fenêtres pop-up pour ce site et réessaie.',
  'login.cancelled': 'Connexion annulée. Appuie à nouveau sur le bouton.',
  'login.network': 'Pas de connexion. Vérifie ta connexion Internet et réessaie.',
  'login.configuration-not-found': 'La connexion n’est pas encore configurée dans le projet Firebase (Authentication → « Commencer », puis activer Google).',
  'login.operation-not-allowed': 'La connexion Google n’est pas encore activée dans le projet Firebase (Authentication → Mode de connexion → Google).',
  'login.unauthorized-domain': h => `Cette adresse (${h}) n’est pas autorisée dans le projet Firebase (Authentication → Paramètres → Domaines autorisés).`,
  'login.bad-key': 'La clé Firebase n’est pas valide ou est bloquée pour cette adresse.',
  'login.generic': 'La connexion n’a pas fonctionné. Réessaie.',
  noConn: 'Pas de connexion', noConnText: 'L’appli n’a pas pu se charger. Vérifie ta connexion Internet et recharge la page.',
  listTitle: 'Mes groupes Secret Santa', listSub: 'Tous tes groupes au même endroit – famille, bureau, amis.',
  rounds: 'Groupes', newRound: '+ Nouveau groupe', loadingRounds: 'Chargement de tes groupes …',
  emptyList: 'Aucun groupe pour l’instant. Commence avec « Nouveau groupe » – par exemple pour la famille ou le bureau.',
  archive: n => `Archives (${n})`, draft: 'Brouillon',
  statusDrawn: (n, s, total) => `Tirage n° ${n} · ${s} sur ${total} envoyés`,
  personsHtml: n => `<b>${n}</b> personnes`, onDateHtml: d => `le <b>${d}</b>`,
  duplicate: 'Dupliquer', restore: 'Restaurer', archiveBtn: 'Archiver', delete: 'Supprimer',
  dupToast: 'Groupe dupliqué – sans tirage.', copySuffix: ' (copie)', roundFallback: 'Groupe',
  deletedToast: n => `« ${n} » supprimé.`, undo: 'Annuler',
  back: '← Tous les groupes', stepsLabel: 'Progression', step1: 'Ajouter les noms', step2: 'Tirer au sort', step3: 'Envoyer',
  whoJoins: 'Qui participe ?', fName: 'Nom du groupe', fNamePh: 'p. ex. Famille 2026', fOrg: 'Organisé par', fOrgPh: 'Ton prénom',
  fBudget: 'Budget (€)', fDate: 'Échange des cadeaux le', participants: 'Participants', namePh: 'Saisir un prénom', nameAria: 'Prénom', add: 'Ajouter',
  addHint: 'Sépare plusieurs prénoms par des virgules. Ajoute-toi aussi si tu participes.',
  moreOptions: 'Plus d’options',
  optMutual: '« Ne peut pas tirer » s’applique dans les deux sens (pratique pour les couples)',
  optNoswap: 'Pas d’échange croisé (A offre à B et B offre à A)',
  optLang: 'Langue des messages (présélectionnée, modifiable pour chaque personne)',
  mayNotDraw: 'Ne peut pas tirer …', removeAria: p => `Retirer ${p}`, remove: 'Retirer',
  drawsNot: l => `Ne tire pas : ${l}`, mayNotDrawLegend: p => `${p} ne peut pas tirer :`, noOthers: 'Pas encore d’autres prénoms.',
  bothDir: 'S’applique dans les deux sens.', oneDir: 'S’applique uniquement dans ce sens.', removedToast: p => `${p} retiré.`,
  needMore: k => `Encore ${k} personne${k > 1 ? 's' : ''} – le tirage est possible à partir de trois personnes.`,
  drawNow: 'Lancer le tirage',
  needOrg: 'Indique ton prénom dans « Organisé par ». Il figure dans chaque message, pour que chacun sache de qui vient le lien.',
  readyHint: n => `${n} personnes participent. Après le tirage, le groupe est verrouillé pour que le résultat reste valable.`,
  drawImpossible: 'Aucun tirage valable avec ces règles. Retire quelques coches « Ne peut pas tirer » ou autorise les échanges croisés dans « Plus d’options ».',
  pairNot: (a, b) => `${a} ne tire pas ${b}`, theRound: 'Le groupe', edit: 'Modifier', orgByHtml: o => `Organisé par <b>${o}</b>`,
  mayNotDrawList: x => `Ne peut pas tirer : ${x}`, lockedHint: '🔒 Verrouillé, car le tirage a déjà eu lieu. « Modifier » supprime le tirage.',
  sendH: 'Envoyer', drawDone: (n, d) => `Le tirage n° ${n}${d ? ` du ${d}` : ''} est prêt.`,
  redrawWarn: n => `Nouveau tirage : envoie le nouveau lien à tout le monde. Les anciens liens montrent encore un tirage précédent – le bon se reconnaît au n° ${n}.`,
  distLabel: 'Mode de distribution', byMessage: 'Par message', passPhone: 'Faire passer l’appareil',
  waHint: (s, n) => `Appuie sur « Envoyer par WhatsApp » : WhatsApp s’ouvre avec le message prêt – il ne reste qu’à choisir la personne. <b>${s} sur ${n} envoyés.</b>`,
  sent: 'envoyé', waSend: 'Envoyer par WhatsApp', copy: 'Copier', copied: 'Copié ✓', msgLang: p => `Langue du message pour ${p}`,
  copyHint: '« Copier » sert pour l’e-mail, les SMS ou d’autres applis – coche alors « envoyé » toi-même.',
  privacyHint: 'L’appli ne te montre pas qui offre à qui. N’ouvre pas les liens toi-même – chaque lien montre le tirage de la personne concernée.',
  phoneHint: (o, n) => `Faire passer l’appareil : chaque personne appuie sur son enveloppe et choisit un code PIN à 4 chiffres à la première ouverture. Elle ne pourra la rouvrir qu’avec ce code. <b>${o} sur ${n} ouvertes.</b>`,
  envLocked: 'verrouillée', envOpened: 'ouverte · avec PIN', envFor: 'Enveloppe pour', redraw: 'Refaire le tirage',
  copyManual: 'Sélectionne le texte et copie-le.', msgFor: p => `Message pour ${p}`,
  youGive: p => `${p}, tu offres un cadeau à`, remember: 'Retiens-le bien – et ne dis rien !', hideAndPass: 'Cacher et passer',
  envLockedTitle: 'Enveloppe verrouillée', envLockedText: 'Trop de codes PIN erronés. Si c’était une erreur, il faut refaire le tirage.',
  areYou: p => `Es-tu ${p} ?`,
  pinSetText: 'N’ouvre que si personne d’autre ne regarde l’écran. Choisis un code PIN secret à 4 chiffres – ainsi, personne d’autre ne pourra rouvrir ton enveloppe.',
  pinAskText: 'Saisis ton code PIN pour revoir ton tirage.', pinSetBtn: 'Choisir le PIN et ouvrir',
  pin4: 'Saisis exactement 4 chiffres.', pinWrong: l => `Code PIN erroné. Encore ${l} essai${l > 1 ? 's' : ''}.`,
  notPossible: 'Impossible', redrawFail: 'Aucun nouveau tirage possible avec ces règles. Le tirage actuel reste valable.',
  redrawnToast: n => `Nouveau tirage – le n° ${n} est désormais valable.`, redrawQ: 'Refaire le tirage ?',
  redrawText: n => `Le tirage n° ${n} deviendra valable. Tout le monde doit recevoir le nouveau lien – les anciens liens montrent toujours l’ancien résultat.`,
  redrawYes: 'Oui, refaire le tirage', editQ: 'Modifier le groupe ?',
  editText: n => `Le tirage n° ${n} sera supprimé. Tu referas ensuite le tirage et enverras le nouveau lien à tout le monde – sinon les anciens liens montrent un résultat périmé.`,
  editYes: 'Supprimer le tirage et modifier',
};

export const DICT = { de, fr };
export const isLang = l => Object.prototype.hasOwnProperty.call(DICT, l);

/** Gewählte Sprache: zuerst die eigene Auswahl, dann der Vorschlag (z. B. aus dem Gast-Link), dann die Browsersprache. */
export function detectLang(suggested) {
  try { const s = localStorage.getItem(KEY); if (isLang(s)) return s; } catch (e) {}
  if (isLang(suggested)) return suggested;
  const nav = typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language || '']) : [];
  for (const l of nav) { const k = String(l).slice(0, 2).toLowerCase(); if (isLang(k)) return k; }
  return 'de';
}

let current = 'de';
export const getLang = () => current;
export function setLang(l, remember = false) {
  current = isLang(l) ? l : 'de';
  if (remember) { try { localStorage.setItem(KEY, current); } catch (e) {} }
  if (typeof document !== 'undefined') document.documentElement.lang = current;
  return current;
}

/** Text in einer bestimmten Sprache. Fehlt ein Eintrag, wird Deutsch genommen. */
export function tr(lang, key, ...args) {
  const v = (DICT[lang] && key in DICT[lang]) ? DICT[lang][key] : de[key];
  if (v === undefined) return key;
  return typeof v === 'function' ? v(...args) : v;
}
/** Text in der aktuellen Sprache. */
export const t = (key, ...args) => tr(current, key, ...args);

/** Sprachauswahl als <select>; id muss auf der Seite eindeutig sein. */
export const langSelectHtml = (id = 'lang') =>
  `<label class="langsel"><span class="sr">${t('langLabel')}</span><select id="${id}" aria-label="${t('langLabel')}">${
    Object.entries(LANGS).map(([k, v]) => `<option value="${k}"${k === current ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`;
