/* =========================================================
   CONFIGURATION — tout ce qui est « en attente » se remplit ici
   ========================================================= */

export type Etape = { heure: string; texte: string }
export type Evenement = {
  titre: string
  lieu: string
  heure: string          // '' => non affichée
  famille?: boolean      // cérémonie réservée à la famille
  carte: string          // adresse utilisée pour la carte intégrée
  lien: string           // lien Google Maps partagé par le couple ('' => lien généré)
  deroule?: Etape[]      // heure '' => petit trait en attente
}
export type Jour = { n: number; jour: string; evenements: Evenement[] }
export type Hotel = { ville: string; nom: string; tel: string }

export const CONFIG = {
  // URL /exec du déploiement Apps Script. Vide => mode démo.
  API_URL: '',
  JOUR_J: '2027-01-09T00:00:00+01:00',
  DATE_LIMITE: '2026-12-20T23:59:59+01:00',

  maries: { elle: 'Créole', lui: 'Bertin' },
  familles: ['FOPA', 'GOUEZE'],

  jours: [
    {
      n: 7,
      jour: 'Jeudi',
      evenements: [
        {
          titre: 'La dote',
          lieu: 'Bangangté',
          heure: '',
          famille: true,
          carte: 'Bangangté, Cameroun',
          lien: '',
          deroule: [
            { heure: '', texte: 'Arrivée et installation des familles, avec apéritif' },
            { heure: '', texte: 'Début de la cérémonie' },
            { heure: '', texte: 'Ouverture du buffet' },
          ],
        },
      ],
    },
    {
      n: 9,
      jour: 'Samedi',
      evenements: [
        {
          titre: 'Mariage civil',
          lieu: "Communauté Urbaine de Bafoussam, suivi d'un vin d'honneur à l'esplanade",
          heure: '11h',
          carte: 'Communauté Urbaine de Bafoussam, Cameroun',
          lien: '',
        },
        {
          titre: 'Réception et Soirée de Gala',
          lieu: 'Résidence familiale, descente SPC avant le contrôle mixte',
          heure: '19h',
          carte: 'Descente SPC avant le contrôle mixte, Bafoussam, Cameroun',
          lien: '',
        },
      ],
    },
  ] satisfies Jour[],

  hebergements: [
    { ville: 'Bangangté', nom: 'Hôtel Le Majestic', tel: '242484818' },
    { ville: 'Bangangté', nom: 'Hôtel Cristal Foua Ndigong', tel: '243489116' },
    { ville: 'Bangangté', nom: 'Hôtel Jenyf', tel: '674849342' },
    { ville: 'Bafoussam', nom: 'NEFAR HOTEL', tel: '655696457' },
  ] satisfies Hotel[],

  // Filtre Snapchat (collaborateur) : lien du filtre et/ou image du snapcode
  snapchat: { lien: '', image: '' },

  // Photos du couple, ex: ['/photos/1.jpg']. Vide => section masquée.
  photos: [] as string[],
}
