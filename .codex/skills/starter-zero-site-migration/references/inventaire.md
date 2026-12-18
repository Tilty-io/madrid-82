# Inventaire du vieux site et validation des modèles

## Demander les accès disponibles

Présenter une checklist : FTP/FTPS/SFTP ; serveur SSH et panneau d'hébergement ; BDD en lecture seule ou export ; administration CMS ; zones privées ; dépôt Git. Chercher d'abord les accès déjà fournis par l'environnement. Demander leur disponibilité et leur mode de fourniture sécurisé, jamais de coller les secrets dans le chat.

Pour Git, demander l'URL du dépôt et les droits de lecture, puis la branche, le tag ou le commit correspondant au site en ligne si connu. Comparer avec les fichiers déployés ; ne pas assimiler la branche principale à la production. Utiliser les mécanismes d'authentification autorisés par le dépôt et la skill GitHub installée lorsqu'elle est disponible.

Les accès au vieux site servent à la collecte et sont traités maintenant. Les comptes et raccordements des services du nouveau site sont traités dans la phase de fin.

## Collecter et croiser les preuves

Travailler en lecture seule. Ne pas envoyer de formulaire, téléverser de pièce jointe ou modifier le vieux site pendant l'inventaire.

- Rapprocher sitemap, navigation, liens internes, CMS, BDD, fichiers et dépôt lorsqu'ils sont accessibles.
- Distinguer contenu de page, URL, variante linguistique, template, brouillon, redirection et anomalie. Un HTTP 200 ou une présence au sitemap ne suffit pas à qualifier une page fonctionnelle.
- Relever URLs exactes, chaînes de redirection, métadonnées, titres, indexabilité, accueil, 404 et négociation de langue.
- Inventorier compositions, composants récurrents, états interactifs, breakpoints, comportements au scroll et transitions.
- Inventorier textes et médias ensemble : images éditoriales ou décoratives, fonds CSS, vidéos, MP4/WebM, images d'attente, documents, versions, ordre et liens de téléchargement.
- Identifier les données communes, les références entre pages et les champs consommés par plusieurs templates.
- Recenser les services externes et dépendances privées sans lancer leur raccordement.

Utiliser les gabarits [pages](../assets/dossier/pages.csv) et [médias](../assets/dossier/medias.csv). Les tableaux versionnés ne contiennent pas de mots de passe, jetons, URLs signées ni exports privés. Conserver les originaux nécessaires dans un emplacement protégé, référencé sans secret, avec date et empreintes lorsque pertinent.

Avec le seul accès public, inventorier ce qui est réellement observable. Signaler les contenus privés, hors navigation, états et données non vérifiables. Ne pas annoncer une exhaustivité supérieure aux preuves.

## Proposer le découpage des modèles

Présenter un tableau : nom du modèle, rôle, pages du vieux site associées, compositions et variantes, particularités justifiant séparation ou regroupement. Inclure accueil et 404 même si leur rendu réutilise une composition.

Faire valider **le découpage uniquement** avant de créer modèles ou pages du nouveau site. L'agent prend en charge les types de champs et leurs réglages. Ni un modèle par URL, ni un modèle générique pour tout le site ne constituent une règle par défaut.

Consigner les choix sur anomalies, pages supprimées, tests, champs vides et documents manquants. Faire approuver les changements de découpage ultérieurs avant leur application. Les inconnues locales n'empêchent pas les travaux indépendants.
