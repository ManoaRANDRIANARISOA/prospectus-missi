# Arborescence Complète & Répertoire des URLs Visitables — Missi Innovation

Ce document recense l'intégralité de l'arborescence du dépôt `prospectus-missi` ainsi que **toutes les URLs visitables** en production (`https://missi-innovation.web.app`, hébergement Firebase Hosting avec `cleanUrls: true`) et en prévisualisation locale (`npx serve public -p 5000`).

---

## 1. Portails Principaux & Navigation Publique

Ces pages constituent le parcours visiteur principal et sont reliées dans la navigation du site :

| Pôle / Rôle | Fichier Source | URL Production | Usage |
| :--- | :--- | :--- | :--- |
| **Portail International (FR)** | `public/index.html` | `https://missi-innovation.web.app/` | Accueil international (Ingénierie Offline-First, IA, SAV E-commerce) |
| **International Portal (EN)** | `public/en/index.html` | `https://missi-innovation.web.app/en` | Version anglaise du portail international |
| **Portail Madagascar (FR-MG)** | `public/mg/index.html` | `https://missi-innovation.web.app/mg` | Catalogue officiel des progiciels & services IT à Madagascar |
| **Configurateur de Devis** | `public/configurateur.html` | `https://missi-innovation.web.app/configurateur` | Simulateur modulaire de devis A4 (Paramètres `?secteur=` supportés ci-dessous) |
| **Mentions Légales & CGV** | `public/mentions-legales.html` | `https://missi-innovation.web.app/mentions-legales` | Informations légales, confidentialité & conditions générales |

### Paramètres URL du Configurateur (`/configurateur?secteur=...`)
- Éducation (Écoles classiques) : `https://missi-innovation.web.app/configurateur?secteur=education`
- Édition Pédagogie Freinet : `https://missi-innovation.web.app/configurateur?secteur=freinet`
- Édition Pédagogie Montessori : `https://missi-innovation.web.app/configurateur?secteur=montessori`
- Study Home (Instruction en famille) : `https://missi-innovation.web.app/configurateur?secteur=studyhome` (alias : `homeschool`, `homeschooling`)
- Hôtellerie & Restauration (ResiPro) : `https://missi-innovation.web.app/configurateur?secteur=hotellerie` (alias : `hotel`, `resipro`)
- Tourisme & Réceptifs (TourAgent) : `https://missi-innovation.web.app/configurateur?secteur=tourisme` (alias : `tour`, `tour-operator`)
- Entreprises & PME (ERP Société) : `https://missi-innovation.web.app/configurateur?secteur=entreprise` (alias : `entreprises`, `erp`, `pme`)
- Prestations Libres & Sur-Mesure : `https://missi-innovation.web.app/configurateur?secteur=libre` (alias : `sur-mesure`, `it`, `web`, `vitrine`)

---

## 2. Prospectus & Offres Publiques (Maillés dans la Navigation Client)

Toutes ces pages sont destinées aux clients finaux et accessibles via des liens cohérents depuis `/mg`, les pages sectorielles ou les présentations visuelles :

| Secteur | Fichier Source | URL Production | Lié depuis |
| :--- | :--- | :--- | :--- |
| **Éducation — Study Agent Pro (12 écrans)** | `public/education/presentation-visuelle.html` | `https://missi-innovation.web.app/education/presentation-visuelle` | `/mg` (onglet Éducation & Footer) |
| **Éducation — Édition Freinet** | `public/education/study-agent-freinet.html` | `https://missi-innovation.web.app/education/study-agent-freinet` | `/mg`, `presentation-visuelle`, `study-agent-montessori` |
| **Éducation — Édition Montessori** | `public/education/study-agent-montessori.html` | `https://missi-innovation.web.app/education/study-agent-montessori` | `/mg`, `presentation-visuelle`, `study-agent-freinet` |
| **Éducation — Study Home PWA (IEF)** | `public/education/homeschooling-pwa.html` | `https://missi-innovation.web.app/education/homeschooling-pwa` | `/mg`, `presentation-visuelle`, Freinet & Montessori |
| **Hôtellerie — ResiPro (10 écrans)** | `public/hotellerie/presentation-visuelle.html` | `https://missi-innovation.web.app/hotellerie/presentation-visuelle` | `/mg` (onglet Hôtellerie & Footer) |
| **Hôtellerie — Dossier Commercial A4** | `public/hotellerie/resipro.html` | `https://missi-innovation.web.app/hotellerie/resipro` | `/mg`, `/hotellerie/presentation-visuelle`, `/web/site-vitrine` |
| **Tourisme — TourAgent Pro** | `public/tourisme/tour-operator.html` | `https://missi-innovation.web.app/tourisme/tour-operator` | `/mg` (onglet Tourisme & Footer) |
| **Entreprises — ERP Société & Commerce** | `public/entreprises/erp-societe.html` | `https://missi-innovation.web.app/entreprises/erp-societe` | `/mg` (onglet Entreprises & Footer) |
| **Services IT & Sécurité Box Fibre** | `public/services/prestations-sur-mesure-et-securite.html` | `https://missi-innovation.web.app/services/prestations-sur-mesure-et-securite` | `/mg` (section Services IT & Footer) |
| **Web — Sites Vitrines Connectés** | `public/web/site-vitrine.html` | `https://missi-innovation.web.app/web/site-vitrine` | `/mg`, `prestations-sur-mesure-et-securite`, `resipro`, `tour-operator` |

---

## 3. Documents Fournis Uniquement par Lien Direct (Hors Navigation Principale)

Ces pages sont volontairement **exclues des boutons de navigation publique** (manuels d'exploitation, fiches tarifaires par tranche d'effectif envoyées en prospection ciblée, variantes A/B et maquettes d'architecture) :

### A. Propositions Éducation Segmentées & Variantes A/B
| Document | Fichier Source | URL Directe |
| :--- | :--- | :--- |
| Offre Petite Structure (< 300 élèves) | `public/education/offre-petite-structure.html` | `https://missi-innovation.web.app/education/offre-petite-structure` |
| Offre Moyenne Structure (300–1000 élèves) | `public/education/offre-moyenne-structure.html` | `https://missi-innovation.web.app/education/offre-moyenne-structure` |
| Offre Grande Structure (> 1000 élèves) | `public/education/offre-grande-structure.html` | `https://missi-innovation.web.app/education/offre-grande-structure` |
| Proposition A4 Papier d'Art | `public/education/proposition-papier-art.html` | `https://missi-innovation.web.app/education/proposition-papier-art` |
| Proposition Bento Glass (Variante A/B) | `public/education/proposition-bento-glass.html` | `https://missi-innovation.web.app/education/proposition-bento-glass` |
| Perspectives d'Avenir — Atelier 3D | `public/education/perspectives-atelier-3d.html` | `https://missi-innovation.web.app/education/perspectives-atelier-3d` |
| Perspectives d'Avenir — Bento UI | `public/education/perspectives-bento-ui.html` | `https://missi-innovation.web.app/education/perspectives-bento-ui` |

### B. Manuels Utilisateurs & Guides Techniques (`/docs/*`)
| Guide | Fichier Source | URL Directe |
| :--- | :--- | :--- |
| Manuel Utilisateur Intégral Study Agent Pro | `public/docs/guide-utilisateur.html` | `https://missi-innovation.web.app/docs/guide-utilisateur` |
| Guide Sauvegardes SQLite & Topologie Multi-Postes | `public/docs/guide-sauvegardes-multipostes.html` | `https://missi-innovation.web.app/docs/guide-sauvegardes-multipostes` |
| Guide Architecture SaaS Multi-Tenant | `public/docs/guide-architecture-multi-tenant.html` | `https://missi-innovation.web.app/docs/guide-architecture-multi-tenant` |
| Guide Opencode & LLM Gratuits (Interne) | `public/docs/guide-opencode-llm-gratuits.html` | `https://missi-innovation.web.app/docs/guide-opencode-llm-gratuits` |

---

## 4. Back-Office Privé (NoIndex)

| Rôle | Fichier Source | URL Production | Protection |
| :--- | :--- | :--- | :--- |
| Console Administration & Demandes RDV | `public/admin/index.html` | `https://missi-innovation.web.app/admin` | Authentification Firebase Auth + header `X-Robots-Tag: noindex, nofollow` |

---

## 5. Anciennes URLs Redirigées (301 dans `firebase.json`)

- `/prospectus_presentation_visuelle.html` → `/education/presentation-visuelle`
- `/proposition_commerciale_petite_structure.html` → `/education/offre-petite-structure`
- `/proposition_commerciale_moyenne_structure.html` → `/education/offre-moyenne-structure`
- `/proposition_commerciale_grande_structure.html` → `/education/offre-grande-structure`
- `/proposition_commerciale.html` → `/education/proposition-papier-art`
- `/proposition_commerciale_bento_glass.html` → `/education/proposition-bento-glass`
- `/perspectives_ameliorations_atelier_3d.html` → `/education/perspectives-atelier-3d`
- `/perspectives_ameliorations_bento_ui.html` → `/education/perspectives-bento-ui`
- `/proposition_commerciale_societe.html` → `/entreprises/erp-societe`
- `/resipro_proposition_commerciale.html` → `/hotellerie/resipro`
- `/onepage_site_vitrine_commerciale.html` → `/web/site-vitrine`
- `/guide_utilisateur_et_avantages_pro.html` → `/docs/guide-utilisateur`
- `/guide_sauvegardes_et_topologie_multipostes.html` → `/docs/guide-sauvegardes-multipostes`
- `/multi-tenant-guide.html` → `/docs/guide-architecture-multi-tenant`
- `/education/freinet` et `/freinet` → `/education/study-agent-freinet`
- `/img/*` → `/assets/img/*`

---

## 6. Structure Complète du Dépôt

```text
prospectus-missi/
├── public/
│   ├── index.html                                    # Portail International FR
│   ├── en/index.html                                 # Portail International EN
│   ├── mg/index.html                                 # Portail Catalogue Madagascar
│   ├── configurateur.html                            # Configurateur modulaire A4 (?secteur=...)
│   ├── mentions-legales.html                         # Mentions légales & CGV
│   ├── sitemap.xml / robots.txt / llms.txt           # SEO & indexation
│   ├── admin/index.html                              # Back-office privé Firebase Auth
│   ├── education/
│   │   ├── presentation-visuelle.html                # Dossier Study Agent Pro (12 écrans)
│   │   ├── study-agent-freinet.html                  # Édition Pédagogie Freinet
│   │   ├── study-agent-montessori.html               # Édition Pédagogie Montessori
│   │   ├── homeschooling-pwa.html                    # Study Home PWA (IEF & Familles)
│   │   ├── offre-petite-structure.html               # Lien direct (< 300 élèves)
│   │   ├── offre-moyenne-structure.html              # Lien direct (300–1000 élèves)
│   │   ├── offre-grande-structure.html               # Lien direct (> 1000 élèves)
│   │   ├── proposition-papier-art.html               # Variante A/B Papier d'Art
│   │   ├── proposition-bento-glass.html              # Variante A/B Bento Glass
│   │   ├── perspectives-atelier-3d.html              # Perspectives (Atelier 3D)
│   │   └── perspectives-bento-ui.html                # Perspectives (Bento UI)
│   ├── hotellerie/
│   │   ├── presentation-visuelle.html                # ResiPro Suite (10 écrans)
│   │   └── resipro.html                              # Dossier Commercial A4 (4 pages)
│   ├── tourisme/
│   │   └── tour-operator.html                        # TourAgent Pro (4 pages)
│   ├── entreprises/
│   │   └── erp-societe.html                          # ERP Société & Commerce (4 pages)
│   ├── services/
│   │   └── prestations-sur-mesure-et-securite.html   # Services IT, Box Fibre & Sur-Mesure
│   ├── web/
│   │   └── site-vitrine.html                         # Sites Vitrines Connectés (Thème Vert)
│   ├── docs/                                         # Manuels par lien direct uniquement
│   │   ├── guide-utilisateur.html
│   │   ├── guide-sauvegardes-multipostes.html
│   │   ├── guide-architecture-multi-tenant.html
│   │   └── guide-opencode-llm-gratuits.html
│   └── assets/
│       ├── css/                                      # booking.css, intl.css, main.css, admin.css
│       ├── js/                                       # water-canvas.js, booking.js, intl.js, main.js, admin.js, site-config.js
│       └── img/                                      # Captures WebP, brand/*.svg, clients/*
├── docs-interne/
│   ├── ARBORESCENCE_URLS.md                          # Ce répertoire complet des URLs
│   └── checklist-actions-manuelles.md
├── commercial/                                       # Kits & modèles commerciaux internes
├── scripts/deploy-supabase.mjs                       # Déploiement CDN Supabase
├── firebase.json / firestore.rules                   # Config Hosting (cleanUrls + 301) & Firestore
└── README.md
```
