# Dump Party Backend

API REST développée avec Node.js, Express et MongoDB pour la plateforme Dump Party.

Ce backend permet la gestion complète d'une plateforme de réservation d'activités et de prestations :
authentification utilisateurs, gestion des prestataires, activités, réservations, paiements simulés, notifications et administration.

Le projet a été conçu avec une architecture modulaire afin de faciliter la maintenance et l'évolution de l'application.

---

## Technologies utilisées

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose

### Authentification & sécurité

- JSON Web Token (JWT)
- bcryptjs (hash des mots de passe)
- Middleware de rôles (CLIENT, PROVIDER, ADMIN)
- Rate limiting
- Validation des données

### Tests & qualité

- Vitest
- Supertest
- ESLint

### Services

- Upload d'images
- Gestion SMTP pour les emails
- Génération de documents PDF

---

## Fonctionnalités principales

### Authentification

- Création de compte utilisateur
- Connexion sécurisée avec JWT
- Vérification d'adresse email
- Réinitialisation de mot de passe
- Gestion des rôles

Rôles disponibles :

```text
CLIENT      utilisateur classique
PROVIDER    prestataire proposant des activités
ADMIN       administrateur de la plateforme
```

---

## Gestion des prestataires

- Création d'un profil prestataire
- Validation par un administrateur
- Modification du profil
- Activation ou suspension du compte

Un prestataire commence avec le statut `DRAFT` avant validation.

---

## Activités et packs

Gestion complète :

- création
- modification
- recherche
- filtres
- archivage logique

Les prestataires peuvent gérer leurs propres contenus.

---

## Réservations

Cycle de réservation :

```text
Client
  |
  | crée une demande
  |
Prestataire
  |
  | accepte ou refuse
  |
Paiement
  |
Facture générée
```

Le paiement est simulé dans cette version.

---

## Administration

Un espace administrateur permet :

- gestion des utilisateurs
- validation des prestataires
- modération des contenus
- suivi des signalements
- consultation des statistiques

La création du premier administrateur se fait via un script sécurisé.

---

## Upload de fichiers

Le système d'upload permet :

- vérification du format
- limitation de taille
- optimisation des images
- stockage local ou externe

Formats images acceptés :

```text
JPEG
PNG
WebP
```

---

## Architecture du projet

```text
src/

├── common/
│   ├── middlewares/
│   ├── utils/
│   └── validators/
│
├── config/
│   └── database
│
├── modules/
│   ├── auth/
│   ├── users/
│   ├── activities/
│   ├── bookings/
│   └── admin/
│
├── routes/
│
├── app.js
└── server.js
```

L'application suit une séparation claire :

```text
Routes
  ↓
Controllers
  ↓
Services
  ↓
Models MongoDB
```

---

## Installation

Cloner le projet :

```bash
git clone <repository-url>
cd dump-party-backend
```

Installer les dépendances :

```bash
npm install
```

Créer le fichier d'environnement :

```bash
cp .env.example .env
```

Configurer :

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/dump-party
JWT_SECRET=your_secret
```

Lancer en développement :

```bash
npm run dev
```

---

## Scripts disponibles

```bash
npm run dev      # lancement développement

npm start        # lancement production

npm test         # tests automatisés

npm run lint     # analyse du code
```

---

## Tests API

Les principales fonctionnalités ont été testées avec :

- tests unitaires
- tests d'intégration API
- scénarios utilisateurs complets

Exemples de scénarios :

```text
Inscription
Connexion
Création activité
Réservation
Paiement
Administration
```

---

## Sécurité

Mesures mises en place :

- mots de passe hashés avec bcrypt
- authentification JWT
- contrôle des permissions par rôle
- limitation des requêtes sensibles
- validation des entrées utilisateur
- protection des routes privées

---

## Evolutions possibles

Améliorations prévues :

- intégration d'un vrai système de paiement
- notifications temps réel
- stockage cloud complet des médias
- amélioration du dashboard administrateur

---

## Auteur

Projet réalisé dans le cadre d'une formation en développement web.

Développé par Abdoulaye Traoré.
