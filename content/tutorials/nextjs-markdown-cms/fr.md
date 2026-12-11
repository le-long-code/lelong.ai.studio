---
id: nextjs-markdown-cms
locale: fr
slug: cms-markdown-nextjs
alternateSlug: nextjs-markdown-cms
title: CMS Markdown résilient aux redémarrages sous Next.js 15
description: >-
  Architecture d’un CMS Markdown bilingue adapté aux conteneurs éphémères :
  brouillons IndexedDB côté navigateur, aperçu en direct et export JSON en un
  seul fichier.
category: Architecture & CMS
readTime: 6 min de lecture
updatedAt: Décembre 2026
published: true
tags:
  - Next.js 15
  - CMS Markdown
  - IndexedDB
---

## Pourquoi les brouillons navigateur surpassent la session serveur

Les conteneurs gratuits et instances Cloud Run peuvent redémarrer ou passer à zéro instance à tout moment. Conserver des modifications non publiées en mémoire serveur ou dans `/tmp` expose à une perte silencieuse en cours de session.

En enregistrant les brouillons dans **IndexedDB** côté navigateur tout en conservant les contenus validés sous forme de **fichiers Markdown suivis par Git (`content/**/*.md`)**, on obtient :

- **Résilience totale aux redémarrages :** les brouillons survivent aux redéploiements et rafraîchissements du navigateur.
- **Serveur strictement en lecture seule :** aucun endpoint d’écriture public à sécuriser.
- **Commits déterministes :** export d’un fichier unique `cms-bundle.json` ne contenant que le diff exact (ajouts, modifications, suppressions).

## Organisation des fichiers de contenu

Chaque page bilingue est stockée sous `content/` avec validation stricte du frontmatter YAML :

```text
content/
  tutorials/
    nextjs-markdown-cms/
      en.md
      fr.md
  legal/
    privacy/
      en.md
      fr.md
```

## Contrat de parité bilingue

Chaque document déclare `id`, `locale`, `slug` et `alternateSlug` afin que le sélecteur de langue et les balises `hreflang` restent synchronisés même lorsque les slugs sont traduits :

```yaml
---
id: nextjs-markdown-cms
locale: fr
slug: cms-markdown-nextjs
alternateSlug: nextjs-markdown-cms
title: CMS Markdown résilient aux redémarrages sous Next.js 15
category: Architecture & CMS
readTime: 6 min de lecture
published: true
---
```

## Flux d’export et d’import d’aperçu

| Étape | Action | Couche de stockage |
| :--- | :--- | :--- |
| 1. Rédaction | Éditer frontmatter et Markdown localement | `IndexedDB` navigateur |
| 2. Aperçu | Activer le mode Aperçu sur les routes réelles | Surcharge client sur base SSR |
| 3. Export | Télécharger `cms-bundle.json` (ou archive `.zip`) | Sérialisation côté client |
| 4. Commit | Importer `cms-bundle.json` pour appliquer le diff dans `content/` | Dépôt Git |

Le rendu Markdown passe exclusivement par `react-markdown` et `remark-gfm` sans injection HTML brute, et les moteurs exécutables (`---js`) sont désactivés dès le parsing.

## Liens utiles

Sites officiels, documentations de référence et dépôts GitHub utilisés dans cette architecture :

| Catégorie | Ressource | Lien |
| :--- | :--- | :--- |
| Site officiel | Framework Next.js | [nextjs.org](https://nextjs.org/) |
| Documentation officielle | Documentation Next.js App Router | [nextjs.org/docs/app](https://nextjs.org/docs/app) |
| Documentation officielle | Référence MDN API IndexedDB | [developer.mozilla.org — IndexedDB](https://developer.mozilla.org/fr/docs/Web/API/IndexedDB_API) |
| Dépôt GitHub | `remarkjs/react-markdown` | [github.com/remarkjs/react-markdown](https://github.com/remarkjs/react-markdown) |
| Dépôt GitHub | `eemeli/yaml` (Parseur & Sérialiseur YAML) | [github.com/eemeli/yaml](https://github.com/eemeli/yaml) |
| Profil GitHub | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |

