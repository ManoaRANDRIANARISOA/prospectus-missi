# Missi Innovation — Portail Officiel, Services B2B & Progiciels Métiers

> **Site officiel :** [https://missi-innovation.web.app/](https://missi-innovation.web.app/) &bull; **English :** [/en](https://missi-innovation.web.app/en) &bull; **Madagascar :** [/mg](https://missi-innovation.web.app/mg)

Partenaire technologique & opérationnel de **A à Z** basé à Antananarivo (UTC+3), à destination des entreprises en **France / Europe / International** et à **Madagascar** :

- **Portail International (FR / EN)** : [https://missi-innovation.web.app/](https://missi-innovation.web.app/) &bull; [https://missi-innovation.web.app/en](https://missi-innovation.web.app/en) — Développement logiciel & web sur-mesure (dès 25 €/h), automatisation IA, et externalisation Service Client / SAV e-commerce (mailing, community management, Trustpilot, litiges & rétrofacturations dès 8 €/h).
- **Portail Madagascar (/mg)** : [https://missi-innovation.web.app/mg](https://missi-innovation.web.app/mg) — Progiciels hors-ligne, matériel caisse, sécurisation box fibre et accompagnement sur site sous 48h.
- **Sites Web & Référencement SEO** : [https://missi-innovation.web.app/web/site-vitrine](https://missi-innovation.web.app/web/site-vitrine) — Sites rapides optimisés SEO Google (Schema.org, Google Maps, hébergement Cloud 0 Ar/mois).
- **Study Agent Pro (Éducation)** : [https://missi-innovation.web.app/education/presentation-visuelle](https://missi-innovation.web.app/education/presentation-visuelle) — Également en éditions [Freinet](https://missi-innovation.web.app/education/study-agent-freinet), [Montessori](https://missi-innovation.web.app/education/study-agent-montessori) et [Study Home](https://missi-innovation.web.app/education/homeschooling-pwa).
- **ResiPro Suite (Hôtellerie & Resto)** : [https://missi-innovation.web.app/hotellerie/presentation-visuelle](https://missi-innovation.web.app/hotellerie/presentation-visuelle) &bull; [Dossier A4](https://missi-innovation.web.app/hotellerie/resipro)
- **ERP Société & TourAgent Pro** : [ERP PME](https://missi-innovation.web.app/entreprises/erp-societe) &bull; [Tour-Opérateurs](https://missi-innovation.web.app/tourisme/tour-operator) &bull; [Services IT & Sécurité](https://missi-innovation.web.app/services/prestations-sur-mesure-et-securite)
- **Configurateur de devis en ligne** : [https://missi-innovation.web.app/configurateur](https://missi-innovation.web.app/configurateur)

---

## 🏛️ Arborescence Modulaire (Normes Web & Production Ready)

Le projet adopte les standards de l'industrie :
- **Séparation Stricte Public / Privé** : Tout le contenu exposé en ligne réside dans `public/`. Les scripts, variables d'environnement (`.env`) et configurations système restent protégés à la racine.
- **Organisation par Domaine Métier** : Les pages sont regroupées par secteur d'activité (`education/`, `hotellerie/`, `tourisme/`, `entreprises/`, `services/`, `web/`, `docs/`).
- **URLs Propres (Kebab-case)** : Noms de fichiers explicites, modernes et optimisés SEO (`cleanUrls: true`).
- **Répertoire Complet des URLs** : Voir [**`docs-interne/ARBORESCENCE_URLS.md`**](docs-interne/ARBORESCENCE_URLS.md) pour la liste exhaustive de toutes les pages publiques, liens directs clients (manuels, éditions segmentées) et redirections 301.
- **Rétrocompatibilité Totale** : Règles de redirection 301 configurées dans `firebase.json` pour garantir que tout ancien lien partagé par email ou WhatsApp continue de fonctionner immédiatement.

```
prospectus-missi/
├── public/                                           # Racine publique servie aux utilisateurs
│   ├── index.html                                    # Portail International (FR)
│   ├── en/index.html                                 # Portail International (EN)
│   ├── mg/index.html                                 # Portail Catalogue Madagascar (FR-MG)
│   ├── configurateur.html                            # Configurateur de devis A4 (?secteur=...)
│   ├── mentions-legales.html                         # Mentions légales & CGV
│   ├── admin/index.html                              # Console admin privée (noindex)
│   │
│   ├── education/                                    # Pôle Éducation (Study Agent Pro & IEF)
│   │   ├── presentation-visuelle.html                # Dossier A4 HD (12 captures + zoom/pan)
│   │   ├── study-agent-freinet.html                  # Édition Pédagogie Freinet
│   │   ├── study-agent-montessori.html               # Édition Pédagogie Montessori
│   │   ├── homeschooling-pwa.html                    # Study Home PWA (Instruction en famille)
│   │   ├── offre-petite-structure.html               # Lien direct (< 300 élèves)
│   │   ├── offre-moyenne-structure.html              # Lien direct (300 à 1000 élèves)
│   │   ├── offre-grande-structure.html               # Lien direct (> 1000 élèves)
│   │   ├── proposition-papier-art.html               # Variante A/B : Style Atelier Papier d'Art
│   │   ├── proposition-bento-glass.html              # Variante A/B : Style Bento Glassmorphism
│   │   ├── perspectives-atelier-3d.html              # Perspectives & évolutions futures (Atelier 3D)
│   │   └── perspectives-bento-ui.html                # Perspectives & évolutions futures (Bento UI)
│   │
│   ├── hotellerie/                                   # Pôle Hôtellerie & Restauration (ResiPro)
│   │   ├── presentation-visuelle.html                # Dossier visuel 10 écrans + zoom/pan
│   │   └── resipro.html                              # Proposition A4 Hôtels, Lodges & Restaurants (4 pages)
│   │
│   ├── tourisme/                                     # Pôle Tour-Opérateurs & Réceptifs
│   │   └── tour-operator.html                        # Proposition TourAgent Pro (4 pages A4)
│   │
│   ├── entreprises/                                  # Pôle Entreprises & PME
│   │   └── erp-societe.html                          # Proposition ERP : Facturation NIF/STAT, Stocks & RH
│   │
│   ├── services/                                     # Pôle Services IT & Transformation Digitale
│   │   └── prestations-sur-mesure-et-securite.html   # Infogérance, Box Fibre & Dév Sur-Mesure
│   │
│   ├── web/                                          # Pôle Présence Numérique & Vitrine
│   │   └── site-vitrine.html                         # Offre Sites Vitrines Connectés (Thème Vert)
│   │
│   ├── docs/                                         # Manuels & Guides (Lien direct client/interne)
│   │   ├── guide-utilisateur.html                    # Manuel utilisateur intégral terrain
│   │   ├── guide-sauvegardes-multipostes.html        # Guide sauvegardes SQLite, réseau LAN & reprises
│   │   ├── guide-architecture-multi-tenant.html      # Guide SaaS Multi-Tenant & synchronisation Cloud
│   │   └── guide-opencode-llm-gratuits.html          # Guide outillage IA interne
│   │
│   └── assets/                                       # Ressources statiques optimisées (CSS, JS, WebP, SVG)
│
├── docs-interne/                                     # Documentation interne du dépôt
│   ├── ARBORESCENCE_URLS.md                          # Arborescence & liste complète des URLs visitables
│   └── checklist-actions-manuelles.md
├── commercial/                                       # Modèles et supports commerciaux
├── archive/                                          # Archives hors-production (non déployées)
├── scripts/                                          # Scripts d'automatisation & CI/CD
│   └── deploy-supabase.mjs                           # Déploiement automatisé vers Supabase Storage
├── firebase.json                                     # Configuration Firebase Hosting (cleanUrls + 301)
└── package.json                                      # Dépendances npm et scripts de lancement
```

---

## 🚀 Démarrage & Prévisualisation Locale

Pour lancer le serveur local de test :

```bash
# Lancer le serveur local sur le dossier public/
npm start
# ou
npm run dev
# ou
npx serve public -p 5000
```

Accédez à [http://localhost:5000](http://localhost:5000) pour afficher le catalogue d'accueil.

---

## 🌐 Déploiement en Ligne

### 1. Déploiement Firebase Hosting (Production)
Le site en production est hébergé sur :
👉 **https://missi-innovation.web.app**

Pour déployer les mises à jour en un clic :
```bash
npm run deploy:firebase
# ou
firebase deploy --only hosting
```
*Note : Grâce au dossier `public/`, seuls les fichiers web sont téléversés. Vos fichiers sensibles (`.env`, `scripts/`, etc.) sont physiquement isolés et exclus du serveur.*

### 2. Déploiement Supabase Storage (Alternative CDN)
Pour héberger et synchroniser les pages dans un bucket public Supabase :
```bash
npm run deploy:supabase
```
Le script `scripts/deploy-supabase.mjs` analyse le dossier `public/` et met à jour l'ensemble des fichiers avec leurs bons types MIME.

---

## 🔒 Intégrité des Liens & Conception
- **100% Hors-Ligne & Autonome** : Tous les fichiers HTML intègrent leurs styles CSS, polices et icônes sans dépendre d'un runtime externe.
- **Impression A4 Standardisée** : Chaque proposition commerciale intègre des règles CSS `@media print` calibrées au millimètre pour une impression physique impeccable.
- **Zéro Lien Mort** : L'ensemble des 78 liens relatifs et références d'images ont été scannés et validés.
