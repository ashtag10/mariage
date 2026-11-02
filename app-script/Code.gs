// ============================================================
//  API RSVP - Mariage Créole & Bertin
//  À coller dans : Google Sheet > Extensions > Apps Script
// ============================================================

const SHEET_NAME = 'Invites';
const EMAIL_NOTIF = 'dzessedrusy@gmail.com';
// Date limite : 20 décembre 2026 à 23h59 (heure du Cameroun)
const DATE_LIMITE = new Date('2026-12-20T23:59:59+01:00');

// Position des colonnes (1 = colonne A)
const COL = {
  ID: 1,       // A : identifiant unique de la personne (P001, P002...)
  BILLET: 2,   // B : identifiant du billet (B001...) partagé par le couple/la famille
  NOM: 3,      // C : nom de la personne
  TEL: 4,      // D : téléphone (au minimum sur la ligne du contact principal)
  STATUT: 5,   // E : Présent / Absent (rempli par le script)
  DATE: 6,     // F : date de la réponse (rempli par le script)
  MESSAGE: 7   // G : mot laissé aux mariés (rempli sur la ligne du contact principal)
};
const NB_COLS = 7;

// ---------- Utilitaires ----------

// Ramène n'importe quel format (+237 6 99..., 00237..., 699 99 99 99) aux 9 chiffres locaux
function normalize_(tel) {
  let d = String(tel || '').replace(/\D/g, '');
  if (d.startsWith('00237')) d = d.slice(5);
  else if (d.startsWith('237') && d.length > 9) d = d.slice(3);
  return d.slice(-9);
}

function getData_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
  const lastRow = sh.getLastRow();
  const values = lastRow < 2 ? [] : sh.getRange(2, 1, lastRow - 1, NB_COLS).getValues();
  return { sh, values };
}

// Index (dans values) de la ligne dont le téléphone correspond, -1 sinon
function findIndex_(values, tel) {
  const q = normalize_(tel);
  if (q.length !== 9) return -1;
  return values.findIndex(r => r[COL.TEL - 1] !== '' && normalize_(r[COL.TEL - 1]) === q);
}

function estCloture_() {
  return new Date() > DATE_LIMITE;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---------- GET : recherche par numéro ----------
// Appel : <URL>?tel=699999999
// Renvoie uniquement les membres du billet trouvé, jamais toute la liste.
function doGet(e) {
  try {
    const tel = e && e.parameter ? e.parameter.tel : '';
    const { values } = getData_();
    const idx = findIndex_(values, tel);
    if (idx < 0) return json_({ ok: false, error: 'Numéro introuvable dans la liste des invités.' });

    const billet = values[idx][COL.BILLET - 1];
    const membres = values
      .filter(r => r[COL.BILLET - 1] === billet)
      .map(r => ({
        id: r[COL.ID - 1],
        nom: r[COL.NOM - 1],
        statut: r[COL.STATUT - 1] || ''
      }));

    return json_({ ok: true, billet, membres, cloture: estCloture_() });
  } catch (err) {
    return json_({ ok: false, error: 'Erreur serveur.' });
  }
}

// ---------- POST : enregistrement des réponses ----------
// Corps attendu (envoyé en text/plain) :
// { "tel": "699999999",
//   "reponses": { "P001": "Présent", "P002": "Absent" },
//   "message": "Félicitations !" }   // facultatif
function doPost(e) {
  if (estCloture_()) {
    return json_({ ok: false, error: 'La date limite de confirmation (20 décembre 2026) est dépassée. Merci de contacter directement les mariés.' });
  }

  const lock = LockService.getScriptLock();
  let resume = null;

  try {
    lock.waitLock(10000); // évite que deux soumissions simultanées se marchent dessus

    const body = JSON.parse(e.postData.contents);
    const reponses = body.reponses || {};
    const message = String(body.message || '').trim().slice(0, 500);
    const { sh, values } = getData_();

    // On revérifie le numéro : on ne peut modifier QUE les membres de son propre billet
    const idx = findIndex_(values, body.tel);
    if (idx < 0) return json_({ ok: false, error: 'Numéro introuvable.' });

    const billet = values[idx][COL.BILLET - 1];
    const now = new Date();
    const lignes = [];

    values.forEach((r, i) => {
      if (r[COL.BILLET - 1] !== billet) return;
      const statut = reponses[r[COL.ID - 1]];
      if (statut !== 'Présent' && statut !== 'Absent') return;
      sh.getRange(i + 2, COL.STATUT, 1, 2).setValues([[statut, now]]);
      lignes.push(`- ${r[COL.NOM - 1]} : ${statut}`);
    });

    if (lignes.length === 0) return json_({ ok: false, error: 'Aucune réponse valide reçue.' });

    if (message) sh.getRange(idx + 2, COL.MESSAGE).setValue(message);

    resume = {
      billet,
      contact: values[idx][COL.NOM - 1],
      tel: values[idx][COL.TEL - 1],
      lignes,
      message
    };
  } catch (err) {
    return json_({ ok: false, error: 'Erreur serveur.' });
  } finally {
    lock.releaseLock();
  }

  // Notification email (hors verrou ; un échec d'envoi n'annule pas la réponse)
  try {
    MailApp.sendEmail({
      to: EMAIL_NOTIF,
      subject: `RSVP ${resume.billet} – ${resume.contact}`,
      body:
        `Nouvelle réponse reçue pour le billet ${resume.billet}\n` +
        `Contact : ${resume.contact} (${resume.tel})\n\n` +
        resume.lignes.join('\n') +
        (resume.message ? `\n\nMot pour les mariés :\n${resume.message}` : '')
    });
  } catch (err) { /* quota ou autre : la réponse est déjà enregistrée dans le Sheet */ }

  return json_({ ok: true, maj: resume.lignes.length });
}
