# Accès privé et page de connexion

## Configuration

Les architectes choisissent dans Préférences → Accès privé : `public`, `all` ou `selected`. Tous les codes encore actifs ouvrent les mêmes pages et les mêmes fichiers privés. Il n’y a pas de compte visiteur ni de groupe d’accès.

1. `get_private_access` lit les réglages sans retourner les valeurs des codes.
2. `list_pages` et `list_media` permettent d’identifier les références existantes avant modification.
3. `update_private_access` accepte `mode`, `pageUids`, `mediaUids` et `loginPageUid`. Une sélection fournie remplace exactement cette sélection ; un champ absent est conservé. `loginPageUid: null` utilise la page fournie par Tilty.
4. `manage_private_access_passwords` accepte `action: "add"` avec `passwords`, ou `action: "update"` avec `passwordId` et `password`, ou `action: "revoke"` avec `passwordId`. La révocation supprime définitivement le code des réglages, sans historique des codes supprimés. `dryRun: true` prépare sans enregistrer.
5. `list_private_access_passwords` retourne uniquement les codes encore autorisés en clair et leurs identifiants. Utiliser cet outil seulement quand la demande nécessite les valeurs ; ne pas les recopier dans les templates, les exemples ou les résumés de projet.
6. Une publication complète applique les modifications au site. Après suppression, seules les sessions ouvertes avec ce code deviennent invalides. Supprimer tous les codes laisse les pages privées. Ajouter à nouveau la même valeur ne réactive pas les anciennes sessions.

## HTML d’une page personnalisée

Les sources HTML suivent le workflow normal : édition locale, build si nécessaire, synchronisation par Tilty puis vérification du template via le MCP. Le transfert MCP utilise `sync_source_files` après confirmation humaine, indépendamment de la publication.

```html
<form method="post">
  <label for="password">Mot de passe</label>
  <input id="password" type="password" name="password"
         autocomplete="current-password" required>
  <p ty-if="ty.access.state == 'denied'" ty-text="ty.access.message" role="alert"></p>
  <button type="submit">Entrer</button>
</form>
```

`name="password"` est le contrat du champ. Aucun `data-tilty-access`, attribut `ty-*` ou JavaScript n’est nécessaire. L’absence d’`action` soumet à l’URL courante. Le module ajoute la destination et le champ caché de sécurité ; ne pas fabriquer son jeton. Le mot de passe ne passe jamais dans la query string.

L’objet global réservé `ty` regroupe les informations de Tilty. `ty.access.state` et `ty.access.message` sont disponibles dans les expressions `ty-*`, y compris dans les scopes et listes. Les noms `access` et `accessMessage` restent des champs de contenu ordinaires. `ty.access.state` vaut `required` à l’ouverture de la connexion, `denied` après un refus et `granted` quand la page est accessible. Sur une page publique, `granted` ne signifie pas que le visiteur est connecté.

La connexion à l’administration Tilty et la session visiteur sont indépendantes. En aperçu, une connexion réussie renvoie à la page demandée et conserve le contexte CMS ou aperçu. La session du site publié est indépendante de la session d’aperçu.

Le texte peut rester libre : `<p ty-if="ty.access.state == 'denied'">Mot de passe incorrect.</p>`. `ty.access.message` fournit facultativement le message de Tilty : mauvais code, formulaire à recharger ou trop de tentatives ; il est vide sans refus. Aucun ID particulier ni message ajouté automatiquement. Utiliser `ty-if="ty.access.state != 'granted'"` pour masquer le formulaire une fois l’accès ouvert. Le site publié conserve du HTML préproduit pour chaque affichage ; ces expressions ne nécessitent pas de JavaScript.

La page choisie comme connexion et ses ressources restent publiques. Ne pas choisir une page en brouillon ni un visuel réservé aux visiteurs connectés. Le formulaire par défaut partage la feuille de style de la 404 : même typographie et présentation minimale en noir et blanc.

Une déconnexion peut utiliser un formulaire POST avec `<input type="hidden" name="logout" value="1">` et un bouton. Le module y ajoute aussi le jeton de sécurité.

## Lier une page privée

Pour un champ Page `page`, `ty-if="page"` vérifie que la référence est disponible dans le rendu. Une référence vers une page privée reste disponible. Les brouillons suivent les règles de visibilité du contexte courant. `page.meta.isPrivate` indique si la page liée est protégée, quel que soit l’état du visiteur.

```html
<div ty-if="page">
  <a ty-href="page">Ouvrir la page</a>
  <span ty-if="page.meta.isPrivate">Page privée</span>
</div>
```

## Adapter l’affichage du site

La publication ajoute les classes et l’API JavaScript lorsque le mode du projet est `selected` ou `all`. Utiliser les classes directement sur les éléments.

| Classe | Connecté (`true`) | Déconnecté (`false`) | Inconnu (`null`) |
| --- | --- | --- | --- |
| `ty-display-if-private-ok` | Visible | Masqué | Masqué |
| `ty-display-if-private-not-ok` | Masqué | Visible | Masqué |
| `ty-hide-if-private-ok` | Masqué | Visible | Visible |
| `ty-hide-if-private-not-ok` | Visible | Masqué | Visible |

Quand un élément est masqué, Tilty applique `display: none !important`. Quand il est visible, ses styles habituels s’appliquent, y compris `display: flex`. Réserver ces classes aux éléments d’interface. Tout contenu confidentiel doit vivre sur une page protégée, car le HTML d’un élément masqué reste lisible par le navigateur.

```html
<div ty-if="page" class="d-flex ty-display-if-private-ok">
  <a ty-href="page">Ouvrir l’espace privé</a>
  <button type="button" class="ty-display-if-private-ok" data-logout>Se déconnecter</button>
</div>
<a ty-if="page" ty-href="page" class="ty-display-if-private-not-ok">Se connecter</a>
<p role="status" data-access-status></p>
```

## API JavaScript sur le site publié

- `window.Tilty.access.authorized` est une propriété en lecture seule. `true` indique l’accès accordé, `false` l’absence d’accès et `null` un état inconnu. Au chargement, un cache local par site peut fournir un état provisoire pendant au plus une minute. Le serveur vérifie la session dès le chargement.
- `await Tilty.access.check()` consulte le serveur et renvoie le booléen confirmé. Prévoir un message si la requête échoue.
- `await Tilty.access.logout()` ferme la session du site et met à jour son état. Sur le site publié, le script appelant choisit la suite, par exemple revenir à une page publique.
- `window` émet `tilty:accesschange` quand l’état connu change. Lire `event.detail.authorized`. Pour initialiser l’interface, lire aussi la propriété, car un premier événement a pu se produire avant l’installation de l’écouteur.
- L’API peut être absente sur un site public. Attendre `DOMContentLoaded` pour l’initialisation et vérifier `window.Tilty?.access`.

```js
document.addEventListener("DOMContentLoaded", () => {
  const access = window.Tilty?.access;
  if (!access) return;

  const status = document.querySelector("[data-access-status]");
  const show = authorized => {
    status.textContent = authorized === true ? "Connecté"
      : authorized === false ? "Déconnecté" : "Vérification de la session…";
  };

  show(access.authorized);
  window.addEventListener("tilty:accesschange", event => show(event.detail.authorized));
  document.querySelector("[data-logout]")?.addEventListener("click", async () => {
    try {
      await access.logout();
    } catch {
      status.textContent = "La déconnexion n’a pas abouti. Réessayez.";
    }
  });
});
```

Pour une action qui dépend d’une confirmation réseau, appeler `await access.check()` et traiter l’échec. La protection des pages et fichiers reste assurée par le serveur.

## Vérifier dans le CMS et sur le site publié

Dans le menu **Preview**, cocher **Visiteur connecté** simule l’accès au contenu protégé. Une connexion réussie par mot de passe coche aussi l’interrupteur. Le décocher ferme la session visiteur de l’aperçu et réaffiche le formulaire sur une page privée. Le bouton **Ouvrir la preview** reprend cet état dans le même navigateur. Le lien copié et le QR code vérifient la session visiteur.

La page « Recette — Accès privé » du site de démo montre les classes avec `d-flex`, affiche l’état JavaScript et propose un lien vers Pamplemousse. Pour la reproduire sur une autre instance, garder la recette publique et protéger Pamplemousse dans les réglages d’accès privé.

Sur le site publié, vérifier le lien privé en navigation déconnectée, se connecter via le formulaire, revenir à la page publique et vérifier les classes et `check()`. Tester `logout()` puis rouvrir le lien privé. Vérifier aussi l’accès direct aux fichiers privés, les langues et le fonctionnement en sous-dossier. Les pages protégées restent exclues des copies hors connexion. Sur un site publié qui active aussi la recherche, `tilty-search/{langue}.json` retourne les seuls documents publics à un invité et inclut les documents privés éligibles pour un visiteur autorisé. Le format reste un tableau de documents. Au changement `tilty:accesschange`, effacer les anciens résultats puis recharger cette même URL avec les cookies du site. Reconstruire l’index en mémoire et ignorer les réponses des requêtes lancées avant le changement.
