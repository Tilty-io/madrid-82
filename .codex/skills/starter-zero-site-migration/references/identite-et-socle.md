# Identité graphique, puis socle commun

## Caler l'identité avant le layout

Lire [starter-zero-style-compliance](../../starter-zero-style-compliance/SKILL.md) et ses sources de vérité avant toute intervention UI. Observer le vieux site et porter les choix dans les fondations du nouveau site :

- Polices réellement utilisées, fichiers disponibles, graisses ou axes variables, hiérarchie, tailles, interlignes, interlettrage et adaptations responsive.
- Couleurs et leur rôle : palette, surfaces, textes, accents, états et modes de thème.
- Logo, déclinaisons utiles, dimensions et règles d'utilisation.
- Favicon et déclarations effectivement nécessaires, vérifiées dans le navigateur.
- Variables DaisyUI : arrondis, bordures, dimensions, reliefs et effets.

Centraliser les polices, classes typographiques, tokens et variables de thème. Choisir les polices, palettes et modes d'après le vieux site et l'identité validée pour ce chantier. Adapter explicitement les réglages du starter à cette identité. Toute couleur nécessaire non couverte passe par la décision centralisée prévue par la skill de conformité.

Présenter les démos techniques adaptées, notamment couleurs, typographie et thème, avec un serveur Vite et des liens vérifiés. Faire valider cette identité avant de construire le socle commun.

## Caler le socle avant de détailler les modèles

Construire layout, navigation, footer et leurs états desktop, tablette et mobile. Mesurer largeur utile, marges, positionnement, empilements, éléments fixes, menus, sous-menus, changement de langue et comportement au scroll.

Réutiliser les composants disponibles lorsque leur comportement convient. Faire passer les interactions par Alpine selon les conventions du dépôt. La fidélité et la conformité au système de styles se vérifient ensemble.

Préparer des variables globales soignées pour les données véritablement communes : menus, footer, logos partagés, coordonnées et libellés génériques. Les textes et traductions restent dans Tilty. Un contenu propre à une page conserve sa responsabilité éditoriale même lorsqu'une autre page en affiche un aperçu.

Suivre le [module de contenu partagé](../../tilty-structured-content/SKILL.md) pour structures, prévisualisation et impact global. Appliquer les règles d'[architecture éditoriale](architecture-editoriale.md) : libellés clairs, groupes utiles, médias complets et items identifiables.

## Valider le socle

Effectuer une [passe pixel perfect](recette-pixel-perfect.md) sur les versions et états observés, avec leurs interactions et temporalités. Tester également l'édition des globals et le comportement après rafraîchissement Tilty.

Présenter le résultat, les liens utiles et les écarts ouverts. Obtenir l'accord sur le socle avant la réalisation détaillée des modèles. Le raccordement des services, y compris suivi statistique et envoi des formulaires, conserve sa phase dédiée de fin ; les branchements hérités non validés restent inactifs.
