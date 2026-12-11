---
id: ai-studio-agenda-webapp
locale: fr
slug: agenda-webapp-ai-studio
alternateSlug: ai-studio-agenda-webapp
title: Créer un Agenda Web dans le navigateur avec les bonnes pratiques Google AI Studio
description: >-
  Tutoriel complet et méthode agile pour concevoir un agenda Next.js stocké
  100 % dans le navigateur (IndexedDB / localStorage), avec import/export
  iCalendar (.ics) et JSON, tests unitaires et bonnes pratiques Google AI Studio.
category: Ingénierie IA & Agile
readTime: 9 min de lecture
updatedAt: Décembre 2026
published: true
tags:
  - Google AI Studio
  - IndexedDB
  - iCalendar (.ics)
  - Sprints Agiles
---

## Ce que vous allez construire (et démo en direct)

Testez directement l’application terminée sur [Ouvrir l’Agenda navigateur](/fr/ai-studio/agenda) (et sa version anglaise sur [/ai-studio/agenda](/ai-studio/agenda)). Elle inclut :

- **Persistance 100 % navigateur** : les événements, filtres et préférences sont enregistrés localement dans **IndexedDB** avec repli automatique vers **`localStorage`** et la mémoire de session.
- **Vues Mois, Semaine et Jour** : navigation fluide, mini-calendrier, recherche instantanée (titre, lieu, notes) et filtres par catégorie.
- **Récurrences et rappels** : répétition quotidienne, hebdomadaire, mensuelle ou annuelle (avec date de fin optionnelle) et rappels navigateur avec bannière intégrée.
- **Import & Export interopérables** : export complet ou filtré au format standard **iCalendar (`.ics`, RFC 5545)** ou **sauvegarde JSON versionnée**, et import avec aperçu préalable (**Fusionner** ou **Remplacer**).

> **Principe clé Google AI Studio :** ne demandez jamais à l’IA de générer un composant calendrier monolithique de 1 500 lignes en un seul prompt. Découpez votre application en **moteur métier pur**, **adaptateur de stockage résilient** et **sprints agiles verticaux** couverts par `node:test`.

## 1. Architecture : le navigateur comme backend

Séparer les calculs calendaires des APIs du navigateur et des composants React rend le code déterministe, testable en quelques millisecondes et facile à faire évoluer dans Google AI Studio :

```text
Logique pure (lib/agenda.ts)          ──► Validation, récurrences, moteurs .ics et JSON
        ▲
Adaptateur navigateur (lib/agenda-store.ts) ──► IndexedDB + repli localStorage / mémoire
        ▲
UI App Router (components/agenda/*)   ──► Grilles Mois/Semaine/Jour, Éditeur, Import/Export
```

### Pourquoi IndexedDB avec repli `localStorage` ?

| Mécanisme | Capacité & performance | Stratégie de résilience |
| :--- | :--- | :--- |
| **IndexedDB** (Principal) | Asynchrone, stores structurés (`events`, `meta`), supporte des milliers d’événements sans bloquer l’UI | Ouverture de `lelong-agenda-db` côté client et fermeture propre après transaction |
| **`localStorage`** (Repli) | Clé-valeur JSON synchrone (~5 Mo), utile si IndexedDB est restreint | Bascule transparente si `indexedDB.open()` échoue ou lève `SecurityError` |
| **Mémoire de session** (Filet) | Zéro plantage même en navigation privée stricte ou pré-rendu SSR | Garantit une application toujours fonctionnelle |

### Éviter le piège de la réinitialisation involontaire des données démo

Lorsque vous fournissez un jeu d’événements de démonstration, enregistrez un indicateur explicite `seeded` en métadonnée. N’injectez les données d’exemple **que** lorsque `seeded === null && events.length === 0`. Si l’utilisateur clique sur **Tout effacer**, conservez `seeded = true` afin qu’un rechargement respecte son agenda vide.

## 2. Moteur pur `.ics` (RFC 5545) & sauvegarde JSON

Isoler le parseur et le sérialiseur iCalendar dans `lib/agenda.ts` permet de valider tous les cas limites avec `node:test` :

```ts
// En RFC 5545, DTEND sur VALUE=DATE est exclusif (+1 jour), contrairement aux dates inclusives de l'UI.
if (event.allDay) {
  const exclusiveEnd = addDaysToDateKey(event.end.slice(0, 10), 1);
  lines.push(`DTSTART;VALUE=DATE:${formatIcsDateOnly(event.start.slice(0, 10))}`);
  lines.push(`DTEND;VALUE=DATE:${formatIcsDateOnly(exclusiveEnd)}`);
}
```

### Quatre règles RFC 5545 indispensables

1. **Dépliage des lignes (unfolding)** : la norme RFC 5545 replie les lignes dépassant 75 octets avec `\r\n `. Appliquez `icsContent.replace(/\r?\n[ \t]/g, '')` avant de découper les propriétés pour ne jamais tronquer un titre long.
2. **Échappement des caractères** : échappez `\`, `;`, `,` et les retours ligne (`\n`) dans `SUMMARY`, `DESCRIPTION` et `LOCATION` à l’export, puis déséchappez dans l’ordre inverse à l’import.
3. **Horodatages locaux vs UTC** : stocker les heures locales au format `YYYY-MM-DDTHH:mm` évite les décalages lors de changements de fuseau, tout en convertissant proprement les dates UTC (`...Z`) importées.
4. **Aperçu avant écriture** : analysez d’abord le fichier `.ics` ou `.json` dans un `ImportPreviewResult` (`validEvents`, `duplicateIds`, `skippedCount`) pour laisser l’utilisateur choisir **Fusionner** ou **Remplacer**.

## 3. Bonnes pratiques Google AI Studio appliquées à cet agenda

Pour construire une application interactive multi-vues de qualité production dans Google AI Studio :

1. **Ancrer les invariants dès le Sprint 0** : précisez la stack (`Next.js 15+ App Router`, `Tailwind v4`, contraste clair/sombre, `lucide-react`) et la parité bilingue (`/ai-studio/agenda` ↔ `/fr/ai-studio/agenda`) avant de générer du code.
2. **Couvrir les modules purs avec `node:test`** : testez les récurrences (notamment les fins de mois comme le 31 janvier ramené au 28 février), l’échappement `.ics` aller-retour et la déduplication via `npx --yes tsx --test`.
3. **Privilégier le HTML natif accessible** : utilisez `<button>`, `<input>` avec `<label>`, `<select>` et des modales `role="dialog"` fermables avec `Échap`. Évitez les `<div>` cliquables.
4. **Soigner le rendu Desktop (`1440px`) et Mobile (`390px`)** : sur mobile, la vue Mois affiche des repères colorés compacts et un panneau **Événements du jour sélectionné** juste sous la grille pour rester 100 % exploitable sans défilement horizontal.
5. **Exécuter la boucle complète de vérification** : validez `npm run verify` (`test`, `typecheck`, `lint`, `build`) puis inspectez les pages rendues dans Chromium headless.

## 4. Plan d’implémentation agile en 5 sprints verticaux

Plutôt qu’un découpage horizontal risqué, livrez **5 tranches verticales complètes et vérifiables** :

| Sprint | Objectif vertical | Rôles de vérification | Critère de sortie |
| :--- | :--- | :--- | :--- |
| **Sprint 1** | Modèle métier, récurrences, moteurs `.ics` & JSON | **Architecte** (`lib/` pur) + **QA** (`node:test`) | `tsx --test lib/agenda.test.ts` au vert |
| **Sprint 2** | Adaptateur IndexedDB + repli `localStorage`, routes EN/FR & sitemap | **Stockage** (fallback) + **Architecte** (`lib/i18n.ts`) | `agenda-store.test.ts` & `i18n.test.ts` au vert |
| **Sprint 3** | Vues Mois/Semaine/Jour, mini-calendrier, recherche, modale d’édition | **Frontend & A11y** (clair/sombre, `tabular-nums`, `390px`) | CRUD complet + persistance après rechargement |
| **Sprint 4** | Export `.ics`/`.json`, aperçu d’import glisser-déposer, rappels | **Sécurité** (parsing sûr) + **Frontend** (états vide/erreur) | Aller-retour export → suppression → import validé |
| **Sprint 5** | Documentation, tutoriel bilingue, `npm run verify` & audit Playwright | **QA** (tests + captures desktop/mobile Chromium) | Zéro erreur console, lint ou build |

### Modèle de prompt Agile réutilisable dans Google AI Studio

```markdown
### Objectif du Sprint
[Une tranche verticale précise, ex. : « Ajouter l’aperçu d’import .ics/.json avec modes Fusionner et Remplacer. »]

### Checklists des rôles d’experts (exécution directe)
- Architecte : Garder le parsing et la fusion purs dans lib/agenda.ts ; préserver la parité /ai-studio/agenda <-> /fr/ai-studio/agenda.
- Frontend & A11y : Utiliser boutons/labels natifs, tabular-nums, contraste clair/sombre et mise en page mobile 390px.
- Stockage & Sécurité : Rejeter proprement les fichiers invalides avec alerte claire ; préserver le repli IndexedDB -> localStorage.
- QA : Ajouter des tests node:test dans lib/agenda.test.ts, exécuter npm run verify et contrôler le rendu navigateur.

### Critères d’acceptation
1. Charger un fichier .ics ou .json affiche les compteurs valides, doublons et ignorés avant toute écriture.
2. Confirmer Fusionner ou Remplacer met à jour le stockage navigateur et survit au rechargement.
3. Tous les tests unitaires, TypeScript, ESLint et le build Next.js passent sans erreur.
```

## 5. Boucle de tests et validation finale

Exécutez la porte de sortie automatisée après chaque sprint :

```bash
# Tests unitaires et garde-fous du dépôt
npm test

# Validation agile complète (tests + typecheck + lint + build Next.js)
npm run verify
```

Contrôlez ensuite `/ai-studio/agenda` et `/fr/ai-studio/agenda` en rendu réel sur ordinateur (`1440x900`) et mobile (`390x844`) :
1. Vérifiez l’affichage des événements de démonstration en vues **Mois**, **Semaine** et **Jour**.
2. Créez un événement récurrent, rechargez la page et confirmez sa persistance locale.
3. Exportez en `.ics` et `.json`, videz l’agenda, réimportez le fichier exporté et vérifiez la restauration complète sans erreur console.

## Liens utiles

Spécifications officielles, références API navigateur, documentations et dépôts GitHub utilisés pour cette architecture :

| Catégorie | Ressource | Lien |
| :--- | :--- | :--- |
| Application en direct | Agenda Web Navigateur (ce site) | [/fr/ai-studio/agenda](/fr/ai-studio/agenda) |
| Site officiel | Google AI Studio | [aistudio.google.com](https://aistudio.google.com/) |
| Documentation officielle | MDN Web Docs — API IndexedDB | [developer.mozilla.org — IndexedDB](https://developer.mozilla.org/fr/docs/Web/API/IndexedDB_API) |
| Documentation officielle | Spécification IETF RFC 5545 — iCalendar | [datatracker.ietf.org — RFC 5545](https://datatracker.ietf.org/doc/html/rfc5545) |
| Documentation officielle | Documentation Next.js App Router | [nextjs.org/docs](https://nextjs.org/docs) |
| Documentation officielle | MDN Web Docs — API Notifications | [developer.mozilla.org — Notifications API](https://developer.mozilla.org/fr/docs/Web/API/Notifications_API) |
| Dépôt GitHub | Next.js (`vercel/next.js`) | [github.com/vercel/next.js](https://github.com/vercel/next.js) |
| Dépôt GitHub | SDK Google GenAI JS/TS (`googleapis/js-genai`) | [github.com/googleapis/js-genai](https://github.com/googleapis/js-genai) |
| Profil GitHub | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |
