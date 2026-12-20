// Génère metadonnees.json à partir des textes de la fiche (aucun secret).
import { readFileSync, writeFileSync } from 'node:fs';
const chw = readFileSync(new URL('../chrome-web-store/fiche.md', import.meta.url), 'utf8').split('\r\n').join('\n');
const desc = /## Description longue\n\n([\s\S]*?)\n\n## Objectif unique/.exec(chw)[1]
  .replace('Code public : https://github.com/tourmentin/tourmentin. Contact : contact@tourmentin.fr', 'Code public : https://github.com/tourmentin/tourmentin\nContact : contact@tourmentin.fr');
const summary = "Outil collaboratif anti-hameçonnage : signalez un site, et Tourmentin prévient quand une page imite un service officiel français. L'analyse se fait dans votre navigateur ; vos saisies ne le quittent jamais.";
if (summary.length > 250) throw new Error('résumé trop long : ' + summary.length);
const licence = readFileSync(new URL('../../LICENSE', import.meta.url), 'utf8');
const politique = "Politique de confidentialité complète : https://tourmentin.fr/confidentialite/\n\nL'analyse des pages se fait dans votre navigateur. Vos mots de passe et vos saisies ne le quittent jamais. Une page n'est signalée à tourmentin.fr que si vous le décidez (réglage « Envoi » : jamais, après confirmation, ou automatique pour vos propres signalements). L'extension télécharge chaque heure des listes signées qui ne contiennent que des adresses. Pas de publicité, pas de statistiques d'usage, pas de revente de données. Responsable : DE-TENTES ET CLAPOTIS, contact@tourmentin.fr.";
const out = {
  addon: {
    default_locale: 'fr',
    slug: 'tourmentin',
    name: { fr: 'Tourmentin' },
    summary: { fr: summary },
    description: { fr: desc },
    homepage: { fr: 'https://tourmentin.fr' },
    support_email: { fr: 'contact@tourmentin.fr' },
    categories: { firefox: ['privacy-security'], android: ['privacy-security'] },
    is_experimental: false,
    requires_payment: false,
  },
  version: {
    custom_license: { name: { 'en-US': 'AGPL-3.0-or-later' }, text: { 'en-US': licence } },
    approval_notes: readFileSync(new URL('./notes-examinateur.md', import.meta.url), 'utf8'),
    release_notes: { fr: "Sur un site officiel vérifié, l'icône de Tourmentin porte désormais un petit bouclier vert : vous le voyez dans la barre d'outils sans rien ouvrir. Il disparaît au moindre doute. La liste des sites officiels s'enrichit (logiciels de paie et de comptabilité, messageries, banques, hôtellerie, services publics). Aucune donnée supplémentaire n'est collectée." },
  },
  eula_policy: { privacy_policy: { fr: politique } },
};
writeFileSync(new URL('./metadonnees.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log('metadonnees.json écrit ; description', desc.length, 'caractères');
