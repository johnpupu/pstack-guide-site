# Standards d'équipe et skills personnalisés

Corriger une IA dans le chat ne protège que la conversation en cours ; une nouvelle session reproduira exactement la même erreur. Un nouvel agent examine les fichiers qu'il ouvre et recopie les schémas voisins, si bien que les longues règles en prompt s'estompent rapidement.

Ce guide montre comment verrouiller les erreurs récurrentes hors de votre dépôt avec `/correct`, transformer les leçons de session en mises à jour de skills avec `/reflect`, créer et tester à l'aveugle des skills personnalisés avec `/automate-me`, `authoring-a-skill` et `eval`, et garder une documentation nette avec `/technical-writing`, `/unslop` et `/bro`. Pour configurer une page de boutons webhook via Tailscale avec `/make-bot-ui`, consultez [Référence spécialisée et glossaire](../reference/04-specialized-reference-and-glossary.md).

## Verrouiller les erreurs récurrentes hors du dépôt avec `/correct`

Dès qu'une même erreur se produit deux fois dans un dépôt, lancez `/correct` pour corriger le dépôt lui-même. La commande analyse les commits récents, les reverts, les commentaires de revue de PR et les commentaires de contournement pour regrouper les défaillances, puis applique la couche de garde-fou la plus robuste qui convient :

1. **Isolation architecturale** : Conservez un seul responsable par état et un seul point d'entrée par tâche, masquez les modules internes pour que les mauvais imports échouent, fusionnez les listes de synchronisation manuelles et supprimez les anciens schémas ainsi que le code mort.
2. **Types et vérifications statiques** : Faites échouer la compilation pour les états invalides. Si du code incorrect compile encore, ajoutez une règle de lint ou une vérification CI dont le message d'erreur nomme exactement le fichier ou la fonction à utiliser à la place. Sur les dépôts existants, appliquez d'abord la règle aux nouveaux changements.
3. **Tests comportementaux** : Corrigez ou supprimez les tests qui continuent de passer lorsque le comportement réel casse.
4. **Documentation et table des règles** : Ne consignez par écrit que les conventions qui exigent un jugement humain, tenez à jour une table reliant règles et mécanismes d'application, et supprimez une règle dès que la structure du code rend l'erreur impossible.

```text
/correct Les PR récentes continuent de contourner la machine à états des commandes et mettent directement à jour les champs en base, en sautant les callbacks. Audite l'historique des commits et les commentaires de revue pour repérer les erreurs récurrentes, bloque-les d'abord par les frontières de modules et le lint, et prouve que le nouveau contrôle détecte les erreurs passées.
```

**Ce que vous verrez ensuite** :

1. L'agent présente des preuves par catégorie d'erreur, explique la couche retenue et pourquoi les couches supérieures ont été écartées, commite les correctifs par catégorie et prouve que la même commande locale et CI intercepte les échecs historiques.
2. Toute dérogation nécessaire est annotée en ligne avec une justification, une date d'expiration et un approbateur.

## Transformer les leçons de session en modifications de skills avec `/reflect`

`/correct` met à jour votre dépôt produit ; `/reflect` met à jour les skills. Lancez `/reflect` avant de clore une session afin qu'il lise la transcription pour y relever vos corrections, les particularités de CLI découvertes par l'agent, le contexte du dépôt que vous avez dû préciser, les vérifications en direct oubliées et les skills qui ne se sont pas déclenchés.

Il ne conserve que les leçons toujours valables six mois plus tard, qui modifient le comportement futur et appartiennent aux skills utilisés durant la session, en retirant les SHA de commit, les numéros de version et les contrôles mieux gérés par un linter. Lorsqu'un skill aurait dû se déclencher mais ne l'a pas fait, il affine le champ `description` du skill.

```text
/reflect Passe en revue les commandes de test que j'ai corrigées et les vérifications sautées dans cette session, puis rédige des modifications durables pour les skills correspondants.
```

**Ce que vous verrez ensuite** :

1. L'agent présente trois listes (**modifications proposées**, **éléments écartés** et **candidats à l'automatisation**) et attend votre validation avant d'éditer les fichiers.
2. Il ne modifie jamais directement les caches de plugins en lecture seule. À la place, il copie le skill dans `.cursor/skills/<skill>/` ou `~/.cursor/skills/<skill>/` (`.agents/skills/` ou `~/.gemini/config/skills/` dans Antigravity) pour éditer la copie, et ne pousse ni n'ouvre jamais de PR automatiquement.

## Créer des skills de workflow personnalisés et les tester à l'aveugle (`eval`)

### Générer un skill de mode personnel et rédiger des skills de tâche

Pour que les agents respectent de façon constante votre style de réponse, votre niveau d'exigence en vérification et vos habitudes de PR, exécutez `/automate-me`. Il recherche un skill `-mode` personnel existant (en n'exploitant que l'historique depuis la dernière modification en cas de mise à jour), lance des sous-agents en parallèle sur des tranches de transcription de l'espace de travail, conserve les schémas confirmés entre tranches et comble les lacunes par des questions à choix multiples. Il appelle ensuite `/create-skill` pour générer `<handle>-mode` (avec `disable-model-invocation: true` par défaut), exécute `/unslop` et ouvre une PR depuis un worktree propre.

```text
/automate-me Analyse mes chats dans cet espace de travail sur les trois dernières semaines et transforme mes habitudes récurrentes concernant la vérification, la taille des PR et les réponses concises en un skill de mode personnel. Montre-moi le brouillon avant d'ouvrir une PR.
```

Pour rédiger ou mettre à jour un skill dédié à une tâche unique, passez par `/poteto-mode` afin que le playbook `authoring-a-skill` s'exécute. Il valide `name`, `description` et les références de chemin, supprime le texte qui ne modifie pas les décisions, référence les skills voisins par leur chemin au lieu de les recopier, ajoute des cas de test pour les skills structurels et livre via `opening-a-pr`.

```text
/poteto-mode Écris un skill projet pour vérifier la rétrocompatibilité des migrations de base de données avant mise en production. Suis authoring-a-skill pour valider les déclencheurs, les chemins et les exemples, puis prépare-le dans un worktree isolé.
```

### Tester à l'aveugle les modifications de skills avec `eval`

Demander directement à un modèle si un nouveau skill est meilleur produit des réponses biaisées, car il reprend en miroir les noms des règles. Exécutez plutôt le playbook `eval` sous `/poteto-mode` :

1. **Rédiger une grille privée** : Définissez de 3 à 6 critères visibles uniquement par le juge.
2. **Supprimer tout identifiant** : Préparez des répertoires isolés et des prompts utilisateur réalistes. N'incluez jamais de mots comme `eval`, `test`, `judge`, `rubric`, `score`, `compare`, `benchmark`, `candidate` ou `arena` dans les chemins, noms de fichiers ou prompts, et ne demandez jamais aux workers d'indiquer quels skills ils ont chargés.
3. **Lancer une revue parallèle à l'aveugle et vérifier les transcriptions** : Exécutez plusieurs modèles en parallèle comme avec `/arena`, faites noter des identifiants anonymisés par un juge issu d'une autre famille de modèles, puis inspectez vous-même les transcriptions locales pour vérifier quels fichiers ont été ouverts et lisez les sorties avant de livrer.

## Garder une documentation nette avec `/technical-writing`, `/unslop` et `/bro`

- **`/technical-writing`** : Audite les documents et RFC sur quatre couches. Choisissez un seul mode Diátaxis (tutoriel, guide pratique, référence ou explication) sans mélanger, rédigez les procédures au « vous » et à la voix active (jamais « simplement », « facile » ou « rapidement »), placez les conditions avant les actions, limitez-vous à une instruction par phrase et passez l'ensemble dans `/unslop`.
- **`/unslop`** : Supprime le remplissage IA, les modificateurs vides, les tirets, les émojis décoratifs et le jargon abstrait, en remplaçant les termes vagues par des mécanismes concrets ou des chiffres.
- **`/bro`** : Lorsque la dernière réponse d'un agent est noyée sous le jargon, tapez `/bro` pour obtenir immédiatement une reformulation plus courte en langage simple.

```text
/technical-writing Audite docs/release.md, supprime les explications hors sujet mêlant les genres, réécris les étapes en instructions directes et vérifie chaque chemin de fichier.
```

```text
/unslop Supprime le remplissage IA, les tirets et les métaphores abstraites de ce brouillon de postmortem tout en conservant les faits concrets et les chiffres.
```

```text
/bro
```

## Aller plus loin

- Comprendre le chargement paresseux, les adaptateurs multi-hôtes et la conception de la mémoire dans le code : [Architecture, adaptateurs et automatisation sûre](../explanation/02-architecture-and-safe-automation.md)
- Découvrir les limites de coût, quand sortir de `/poteto-mode` et la FAQ de dépannage : [Limites de coût, mises à niveau et FAQ de dépannage](./14-cost-boundaries-and-troubleshooting.md)
- Consulter les détails de câblage Tailscale pour `/make-bot-ui`, les 16 règles TypeScript et le glossaire : [Référence spécialisée et glossaire](../reference/04-specialized-reference-and-glossary.md)
