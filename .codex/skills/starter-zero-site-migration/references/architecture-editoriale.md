# Architecture éditoriale et pilote

## Construire un pilote représentatif

Après validation du découpage, de l'identité et du socle, choisir une page couvrant les structures récurrentes et les difficultés du site. Documenter ce qu'elle couvre et ce qui sera contrôlé dans d'autres variantes. Utiliser de vrais contenus, langues et médias dans Tilty.

Lire [tiltyfication](../../tiltyfication/SKILL.md), puis les modules d'attributs, CEL, contenu structuré et développement de templates selon le besoin. L'analyse et le typage sont pris en charge automatiquement par l'agent à partir du HTML et des données vérifiées. Les suggestions du Guesser restent heuristiques.

Ne pas demander une approbation de chaque type de champ. Respecter les confirmations spécifiques annoncées par les outils pour une écriture, un impact global ou une perte de données.

## Organiser par unités éditoriales

- Grouper titre, texte, médias et liens d'une même section dans une unité cohérente.
- Créer un objet pour une unité éditoriale durable ; ne pas créer un objet pour chaque wrapper HTML.
- Employer une liste lorsqu'une collection est réellement répétable et éditable. Des étapes fixes ne deviennent pas automatiquement une liste.
- Utiliser une seule donnée lorsque le même titre alimente à la fois l'ancre et sa section.
- Conserver l'ordre et les variantes observés. Ne pas inventer de relation entre pages à partir de noms ressemblants.
- Donner aux champs des noms métier stables et des libellés lisibles ; éviter une arborescence racine remplie de noms techniques.

Les globals portent des décisions éditoriales communes. Un aperçu de page affiché sur une autre page peut rester porté par sa page propriétaire et être lu par référence. Rechercher les consommateurs inter-templates et les miroirs avant de changer un chemin.

## Inclure tous les médias

Pour chaque unité, couvrir images, vidéos, variantes de fichiers, images d'attente, documents, fonds et références à d'autres pages. Une vidéo peut demander plusieurs formats et une image d'attente. Réutiliser les images déjà détenues par les pages d'un carrousel plutôt que les recopier.

Reprendre les textes alternatifs localisés vérifiés ; la description localisée du média peut les alimenter lorsque c'est bien la source éditoriale retenue. Conserver l'alt vide pour une image décorative et le caractère décoratif des fonds. Ne pas inventer de description traduite ou déduire la langue d'un PDF de celle de sa page.

## Soigner et montrer l'édition

Présenter une arborescence textuelle avec les vrais libellés, groupes et enfants lorsqu'elle facilite la compréhension du pilote ou d'une restructuration. Elle doit inclure les médias dès sa première proposition. Elle soutient la validation du résultat, sans introduire un accord champ par champ.

Régler libellés, ordre, regroupements, aides, aperçus, valeurs par défaut et composants d'édition pertinents. Pour les items de liste, choisir une valeur distinctive : titre d'actualité, nom de document ou libellé de menu.

Consulter les [métadonnées d'administration](../../tilty-template-development/references/architecture-patches.md) : utiliser uniquement les options exposées, les icônes supportées et les enfants compatibles. Vérifier dans l'arbre rempli que les libellés sont réellement distinctifs ; une série de « Page » reste un défaut même si l'option d'affichage d'une valeur est activée.

## Recetter puis généraliser

Vérifier les contenus et médias localisés, le HTML riche, les liens, listes et références. Contrôler ajout, modification, tri et états vides pertinents. Vérifier les interactions après rafraîchissement Tilty.

Faire une [comparaison pixel perfect](recette-pixel-perfect.md), puis présenter les liens et obtenir l'accord sur le pilote. Si l'utilisateur a explicitement délégué la validation du pilote, consigner cette portée, terminer les contrôles requis et poursuivre sans redemander le même accord ; une simple demande d'autonomie ne vaut pas délégation de tous les jalons.

Conserver les preuves du pilote et [réutiliser les contrôles acquis](execution-et-progression.md#réutiliser-les-contrôles-acquis) pour intégrer les pages suivantes par lots. Les autres modèles et variantes sont contrôlés par l'agent, avec une nouvelle validation utilisateur si le découpage change. Un contrôle isolé encore bloqué reste ouvert et ne retient que les travaux qui en dépendent réellement.

Si une architecture déjà remplie doit être réorganisée, lire [restructuration](restructuration.md) avant d'agir.
