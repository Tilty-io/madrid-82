# Importer un fichier dans la médiathèque Tilty

- Avec une pièce jointe liée par le client, utiliser `upload_media` ou `upload_generated_media` pour une image générée liée à cet appel.
- Avec un fichier lisible sur le disque et un shell, utiliser l’envoi HTTP signé ci-dessous, disponible depuis MCP 0.3.176.
- Pour un petit fichier, `upload_local_media` reste disponible si le client peut composer directement l’appel base64.

## Envoi HTTP signé depuis le shell

1. Identifier le projet et le fichier autorisé. Calculer sa taille en octets et son SHA-256 en minuscules dans le shell. Par exemple, `wc -c < "$FILE"` et `sha256sum < "$FILE"`.
2. Appeler `create_media_upload_session` avec `fileName` (nom seul), `size` et `sha256`. Garder `uploadUrl` et `uploadReference` privés. La session expire au bout de dix minutes. La limite est celle de la médiathèque (3 Gio), sous réserve des limites HTTP de l’hébergement.
3. Dans le shell, définir `FILE` au chemin local et `UPLOAD_URL` au lien retourné, puis exécuter cette commande. Le shell lit directement le fichier et n’a besoin d’aucun identifiant OAuth.

```sh
curl --fail-with-body --silent --show-error \
  --header 'Content-Type: application/octet-stream' \
  --data-binary "@$FILE" "$UPLOAD_URL"
```

4. Après confirmation de la réception, appeler `finalize_media_upload` avec `uploadReference` sur la même connexion MCP. Les paramètres facultatifs `mediaScope` et `origin` permettent notamment de ranger une illustration dans les médias système. Relire le `media.uid` retourné avec `get_media` pour vérifier le nom, le type et la taille.

Le lien permet un seul dépôt complet. Si la réponse HTTP est perdue, tenter d’abord la finalisation. Si le serveur signale que le fichier manque, reprendre l’envoi tant que la session est valide. En cas d’expiration, créer une nouvelle session. Si la réponse de finalisation est perdue, chercher le média dans la médiathèque avant de préparer un nouvel import.

## Petit fichier composé en base64

`upload_local_media` reçoit les octets de tout fichier choisi et autorisé par l’utilisateur, y compris un fichier généré et enregistré localement par Codex Desktop. Depuis MCP 0.3.164, aucune liste de formats ne restreint cet import : images, PDF, vidéos, audio, documents, archives, fichiers binaires, sans extension ou vides utilisent le même transfert. Vérifier `ping` et la description actuelle de l’outil. Un chemin du poste client n’est pas lisible par un MCP distant : le runtime local lit le fichier et transmet ses octets. La connexion MCP porte l’authentification habituelle du projet ; aucun jeton de compte n’est à extraire ou à recopier.

1. Identifier la connexion du projet et le fichier exact. La demande de générer puis d’importer un média autorise l’import du résultat correspondant ; ne pas demander un nouvel accord pour ce même fichier.
2. Lire ce seul fichier dans le runtime local, calculer `size` et `sha256`, puis encoder ses octets en base64 standard. Transmettre l’objet par composition d’outils, sans afficher les octets ou les recopier dans le contexte du modèle.
3. Appeler `upload_local_media` avec `fileName` (nom seul, extension réelle), `size`, `sha256` (64 caractères hexadécimaux minuscules), `contentBase64`, et éventuellement `mediaScope` et `origin`.
4. Vérifier `uploaded=true`, puis relire `media.uid` avec `get_media` et contrôler le nom, le type et la taille retournés. Pour affecter le média, utiliser ensuite le contrat du champ demandé. Ne pas publier implicitement. Après un délai dépassé, rechercher d’abord le média avant de répéter une écriture.

Tilty vérifie le nom, la taille, le base64 et le SHA-256 avant tout stockage. Le type réel est détecté depuis les octets pour décrire le média. Les protections habituelles de la médiathèque s’appliquent, notamment la neutralisation des extensions exécutables et la conservation du nom d’origine. La limite de cet outil est de 50 Mio de fichier en un appel. Le base64 augmente la taille de la requête d’environ un tiers. Utiliser l’envoi signé si le client refuse ou tronque la requête. Les droits d’écriture et les scopes `tilty:read`, `tilty:write` et `tilty:media` restent requis pour une connexion OAuth utilisateur. L’import enregistre le fichier dans la médiathèque.

## Composition dans Codex local

Dans `functions.exec`, employer le runtime local disponible. Exemple avec `node_repl` : `selectedPath` doit être le chemin réel choisi, et `connectionPrefix` le namespace exact de la connexion vérifiée. Ne pas afficher `prepared` ni `args`.

```javascript
const candidates = ALL_TOOLS.filter(({ name, description }) =>
  name.startsWith(connectionPrefix) &&
  description.includes('Import any user-authorized local file')
);
if (candidates.length !== 1) throw new Error('Local media upload unavailable');
const prepared = await tools.mcp__node_repl__js({
  code: `var mediaFs = await import('node:fs/promises');
var mediaCrypto = await import('node:crypto');
var mediaPath = await import('node:path');
var mediaStat = await mediaFs.stat(${JSON.stringify(selectedPath)});
if (!mediaStat.isFile() || mediaStat.size > 52428800) throw new Error('File size outside 0 bytes–50 MiB');
var mediaBytes = await mediaFs.readFile(${JSON.stringify(selectedPath)});
if (mediaBytes.length !== mediaStat.size) throw new Error('Selected file changed; read it again');
nodeRepl.write(JSON.stringify({
  fileName: mediaPath.basename(${JSON.stringify(selectedPath)}),
  size: mediaBytes.length,
  sha256: mediaCrypto.createHash('sha256').update(mediaBytes).digest('hex'),
  contentBase64: mediaBytes.toString('base64')
}));`,
  title: 'Préparer le média local choisi pour Tilty'
});
if (prepared.isError) throw new Error('Local media preparation failed');
const args = JSON.parse(prepared.content.filter(c => c.type === 'text').map(c => c.text).join(''));
const result = await tools[candidates[0].name](args);
for (const block of result.content || []) if (block.type === 'text') text(block.text);
```

`JSON.stringify` est nécessaire : afficher directement l’objet avec `nodeRepl.write` peut tronquer une longue chaîne base64. Si le runtime ou le client tronque même le JSON, arrêter avant l’upload ; ne pas inventer les octets manquants, une URL publique ou un `file_id`.

Les clients qui fournissent déjà un vrai paramètre fichier continuent à utiliser `upload_generated_media(file=…)` ou `upload_media(file=…)`. Sans accès local au fichier exact et sans liaison client, demander de joindre le fichier. Une miniature du chat ou un identifiant interne ne constitue jamais une source.
