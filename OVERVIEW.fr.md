# Notes Obsidian

Parcourez vos notes Markdown en lecture seule dans Paseo. Le plugin fonctionne sur
la machine qui héberge le coffre. Si vos coffres sont répartis sur plusieurs machines,
sélectionnez l’hôte voulu dans Paseo. Pour modifier les notes, utilisez Obsidian.

Ce plugin indépendant n’est ni affilié à Obsidian ni approuvé par Obsidian.
La gemme identifie l’application compatible et l’insigne en bas à droite indique
la plateforme Paseo.

## Configuration

Paseo 0.16.0 ou une version ultérieure est nécessaire sur chaque hôte. Activez les
plugins sur chaque machine, puis ouvrez les paramètres de Notes Obsidian dans Paseo
ou depuis la colonne des coffres. Aucun compte ni identifiant supplémentaire n’est requis.

- Ajoutez jusqu’à 20 chemins absolus par hôte. Le préfixe `~/` est accepté. Sur un serveur
  sans Obsidian, indiquez le dossier synchronisé. Les chemins enregistrés sont représentés
  par un numéro et un nom de dossier. Vérifiez le numéro si plusieurs noms sont identiques.
- La détection automatique facultative lit le fichier local `obsidian.json` d’Obsidian
  dans le dossier de configuration de macOS, Linux ou Windows. Si le fichier est absent
  ou illisible, les chemins manuels restent disponibles. Les dossiers inaccessibles sont grisés.

## Fonctionnalités

- Ouvrez les notes depuis la commande « Ouvrir Notes Obsidian ». Parcourez les dossiers
  ou triez les notes par date de modification. Les écrans larges présentent trois colonnes ;
  les écrans étroits affichent une vue à la fois. Sur le Web, les colonnes sont redimensionnables.
- Recherchez dans un coffre ou dans tous les coffres de l’hôte actif. La recherche combine
  les noms de fichiers, les mots du texte, les tags du corps et des métadonnées, ainsi que
  les filtres `#tag`, `tag:`, `path:`, `ext:` et `re:`. Les flèches et Entrée permettent de
  sélectionner un résultat sur le Web.
- Consultez le plan, les occurrences dans la note et les liens sortants Markdown ou
  wikiliens. L’historique de navigation est limité à la session. Les liens internes
  s’ouvrent depuis le panneau des liens, pas directement depuis le texte.
- Le lecteur affiche notamment les tableaux, listes de tâches, blocs de code et images
  intégrées. Une alerte permet de recharger une note modifiée ailleurs ou de revenir à la
  liste après sa suppression. Vous pouvez aussi actualiser la note manuellement.
- Le dernier coffre et la dernière note, les dossiers dépliés, la disposition des colonnes,
  les recherches récentes (20 au maximum) et la fermeture de la bannière sont mémorisés
  par appareil. L’interface suit la langue de Paseo : français, anglais ou chinois simplifié.
  L’anglais sert de langue de repli. Les erreurs non reconnues affichent un message générique.

## Accès aux données et autorisations

Le plugin lit les fichiers et leurs métadonnées sans modifier les coffres ni la configuration
d’Obsidian. Il vérifie que les chemins résolus restent dans les coffres configurés.
L’exploration ignore les liens symboliques et les entrées dont le nom commence par un point.
Les notes, les résultats et les images locales passent de l’hôte au client par les canaux
RPC de Paseo. Les images locales sont transférées en binaire sans service tiers.

Le plugin ne collecte aucune télémétrie. Si une note contient des images HTTP ou HTTPS
distantes, le moteur Markdown de Paseo contacte leurs serveurs pour les afficher.
Les boutons communautaires ouvrent sur demande le formulaire de signalement ou la liste
des demandes de fusion sur GitHub, sans joindre de chemin, de recherche ni de contenu de note.
La commande de copie place le chemin absolu de la note dans le presse-papiers de l’appareil.

## Limites

- La recherche ne traverse pas les hôtes. Elle affiche au maximum 100 résultats. La vue
  des notes récentes est limitée à 1 000 notes ; l’arborescence ne l’est pas.
- La requête ne doit pas dépasser 200 caractères. Le filtre `re:` n’accepte pas d’espaces
  et examine au plus les 128 premiers Ko de chaque fichier. Les fichiers de plus de 2 Mo
  sont exclus de la lecture du contenu. La recherche traite jusqu’à 16 fichiers à la fois.
- Chaque note peut afficher jusqu’à 40 images de 8 Mo maximum chacune. Les images SVG
  ne sont visibles que sur ordinateur et sur le Web.
- La note ouverte est vérifiée toutes les 10 secondes et la liste toutes les 15 secondes.
  Le cache des dossiers et des noms de fichiers dure 30 secondes. Une modification limitée
  à une image ne déclenche pas d’alerte.
- Le plan reconnaît les titres commençant par des dièses. La recherche dans une note
  mène à la section correspondante sans surligner le texte. Il n’y a pas de vue graphique.
