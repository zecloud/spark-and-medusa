# Planning Guide

Un site web convivial pour "La Bonne Pioche" - service de livraison à vélo de bières artisanales et tartinables, proposant des kits pique-nique et événements communautaires à Montesson.

**Experience Qualities**:
1. **Chaleureux** - Une atmosphère accueillante qui reflète l'esprit artisanal et local du service de livraison à vélo
2. **Gourmand** - Des visuels et une présentation qui donnent envie de découvrir les produits artisanaux
3. **Accessible** - Navigation simple et claire pour commander facilement des kits pique-nique

**Complexity Level**: Light Application (multiple features with basic state)
Ce site nécessite plusieurs pages (accueil, boutique, agenda, contact), une gestion de panier e-commerce basique, et une validation d'âge avec redirection.

## Essential Features

### Validation d'âge
- **Functionality**: Modal de vérification d'âge au premier chargement
- **Purpose**: Conformité légale pour la vente d'alcool
- **Trigger**: Chargement initial du site (si non déjà vérifié)
- **Progression**: Affichage modal → Saisie date de naissance → Validation → Si mineur: redirection GitHub → Si majeur: accès au site
- **Success criteria**: Les mineurs sont redirigés vers GitHub, les majeurs accèdent au site, la vérification persiste en session

### Page d'accueil
- **Functionality**: Présentation du concept et des services
- **Purpose**: Introduire "La Bonne Pioche" et son approche éco-responsable
- **Trigger**: Navigation vers l'accueil
- **Progression**: Hero section → Présentation des services → Call-to-action vers boutique
- **Success criteria**: Message clair sur le concept de livraison à vélo de produits artisanaux

### Boutique e-commerce (Kits Pique-Nique)
- **Functionality**: Catalogue de kits pique-nique avec panier d'achat
- **Purpose**: Permettre la commande de kits composés de bières et tartinables
- **Trigger**: Navigation vers la boutique
- **Progression**: Affichage des kits → Sélection quantité → Ajout au panier → Récapitulatif panier → Validation commande
- **Success criteria**: Les utilisateurs peuvent ajouter/retirer des articles, voir le total, et valider leur commande

### Page Agenda/Événements
- **Functionality**: Liste des événements à venir avec retours d'expérience
- **Purpose**: Partager les événements et créer une communauté
- **Trigger**: Navigation vers l'agenda
- **Progression**: Liste d'événements → Sélection événement → Affichage détails + témoignages → Ajout de retour (formulaire)
- **Success criteria**: Les événements sont clairement affichés et les utilisateurs peuvent laisser des retours

### Formulaire de contact
- **Functionality**: Formulaire pour contacter Sylvain
- **Purpose**: Permettre les demandes personnalisées et questions
- **Trigger**: Navigation vers contact ou CTA
- **Progression**: Remplissage formulaire (nom, email, message) → Validation → Confirmation envoi
- **Success criteria**: Validation des champs, message de confirmation, données persistées

## Edge Case Handling
- **Panier vide**: Message encourageant à découvrir les kits disponibles
- **Âge non vérifié**: Blocage de l'accès jusqu'à validation
- **Formulaires invalides**: Messages d'erreur clairs avec indication des champs à corriger
- **Événements sans témoignages**: Message invitant à être le premier à partager son expérience
- **Navigation directe**: La validation d'âge s'affiche même si l'utilisateur accède directement à une sous-page

## Design Direction
Le design doit évoquer l'authenticité artisanale, la convivialité des pique-niques, et l'engagement éco-responsable de la livraison à vélo. Ambiance chaleureuse de brasserie locale avec des touches vertes pour l'aspect écologique.

## Color Selection

- **Primary Color**: Ambre doré profond (oklch(0.65 0.15 75)) - Rappelle la bière artisanale et crée une atmosphère chaleureuse
- **Secondary Colors**: 
  - Vert sapin (oklch(0.45 0.12 155)) - Symbolise l'écologie et la livraison à vélo
  - Crème (oklch(0.95 0.02 85)) - Évoque les tartinables et apporte de la douceur
- **Accent Color**: Orange cuivré (oklch(0.70 0.18 45)) - Pour les CTAs et éléments importants, rappelle les houblons
- **Foreground/Background Pairings**: 
  - Background crème (oklch(0.95 0.02 85)): Texte brun foncé (oklch(0.25 0.03 75)) - Ratio 9.2:1 ✓
  - Primary ambre (oklch(0.65 0.15 75)): Texte blanc (oklch(1 0 0)) - Ratio 4.9:1 ✓
  - Accent orange (oklch(0.70 0.18 45)): Texte brun foncé (oklch(0.25 0.03 75)) - Ratio 6.8:1 ✓
  - Vert sapin (oklch(0.45 0.12 155)): Texte blanc (oklch(1 0 0)) - Ratio 7.2:1 ✓

## Font Selection
Les typographies doivent allier convivialité et lisibilité, avec une touche artisanale sans tomber dans le cliché rustique.

- **Typographic Hierarchy**: 
  - H1 (Titre principal): Bricolage Grotesque Bold/48px/tight letter spacing - Caractère unique pour le branding
  - H2 (Titres sections): Bricolage Grotesque SemiBold/36px/normal spacing
  - H3 (Sous-titres): Work Sans SemiBold/24px/normal spacing
  - Body (Texte courant): Work Sans Regular/16px/1.6 line-height
  - Small (Étiquettes): Work Sans Medium/14px/1.4 line-height

## Animations
Les animations doivent renforcer l'aspect convivial et la fluidité de navigation, en rappelant subtilement le mouvement du vélo.

Utiliser des transitions douces (300ms ease-in-out) pour les interactions courantes. Animations de hover sur les cartes de kits avec léger soulèvement. Micro-interaction satisfaisante lors de l'ajout au panier (bounce légère). Animation d'entrée progressive pour la modal d'âge avec backdrop blur.

## Component Selection
- **Components**: 
  - Dialog (validation d'âge, confirmation commande)
  - Card (kits pique-nique, événements, témoignages)
  - Button (CTAs avec variantes primary/secondary)
  - Form + Input + Textarea (contact et témoignages)
  - Badge (étiquettes produits, tags événements)
  - Separator (divisions de sections)
  - Scroll-area (liste panier si nombreux articles)
  - Calendar (affichage dates événements)
  
- **Customizations**: 
  - Composant Navbar personnalisé avec logo vélo
  - Composant CartButton avec indicateur de quantité
  - Composant ProductCard avec image, description et bouton ajout
  - Composant EventCard avec date prominent et liste témoignages
  
- **States**: 
  - Boutons: Hover avec légère élévation, active avec scale(0.98), disabled avec opacité réduite
  - Inputs: Focus avec ring ambre, error avec ring rouge
  - Cards: Hover avec shadow élevée et légère translation Y
  
- **Icon Selection**: 
  - Bicycle (navigation/livraison)
  - ShoppingCart (panier)
  - Calendar (événements)
  - Envelope (contact)
  - Plus/Minus (quantités)
  - Check (validation)
  - MapPin (localisation)
  
- **Spacing**: 
  - Sections principales: py-16 px-4
  - Cards: p-6 avec gap-4 en interne
  - Formulaires: gap-6 entre champs
  - Grille produits: gap-8
  
- **Mobile**: 
  - Navigation hamburger < 768px
  - Grille produits: 1 colonne mobile, 2 tablet, 3 desktop
  - Hero avec image en background mobile, côte à côte desktop
  - Footer stack vertical mobile, horizontal desktop
