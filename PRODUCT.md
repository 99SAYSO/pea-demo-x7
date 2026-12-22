# PRODUCT.md — Apps commerces Albi (ALASKAPP)

## What it is
Clément sells small web apps (PWA, opened from a link, installable) to independent shops in Albi. Each app is a working demo built for one shop, shown on his phone during a walk-in visit. Price: 990 € setup + 59 €/month.

## Who uses it
- **Customer** of the shop, on a phone, often outside or in a queue: orders ahead, books, keeps a loyalty card.
- **Shop owner / staff**, behind the counter or in the kitchen, hands busy: receives orders live, marks them ready, stamps loyalty, cuts sold-out items.
- **The sale moment**: Clément hands his phone to the owner. The app must feel like *their* shop in under 5 seconds, not like a template.

## Product truth (never invent)
- Shop names, addresses, phones, hours, menus and prices come from the shop's own site, Instagram, Google Maps or Deliveroo. Flag anything uncertain.
- No fake reviews, no invented customer counts or claims.
- Live sync between client and pro view (Firebase), demo data resettable.

## Brand commitments
- Every app gets its own visual world drawn from the shop itself (logo, signage, materials, menu habits). No shared template look, no glass tab bar, no emoji tiles, no hero carousel with dots.
- French copy, in the shop's own voice.

## Pinned directions (chosen by Clément, 2026-12-14)
- L'Atelier Gourmand: street-food poster — black and mustard, huge type, tacos built step by step like at the counter, order as a till ticket.
- Pilou: pastry chef's notebook — cream paper, their script logo, bûches as a shop window, order form like a notebook.
- Le Milano: Vieil Alby trattoria — Albi brick and terracotta, menu as the chalkboard on their façade, touches of green-white-red.
- Amapola (16/12, refait sur mesure) : leur propre calendrier Instagram (rond plein = midi et soir, demi-rond haut = midi, bas = soir, trait = fermé) devient l'outil de réservation. Crème papier, encre, émeraude, coquelicot discret, logo manuscrit « amapola. ». Besoin vendu : plus d'appels pendant le service. Fonction spéciale (idée ChatGPT) : tables de fête 24/31/1er janv. avec alerte désistement.
- Pizza d'Oc: handmade Occitan — hand-drawn line, anise green and charcoal, Occitan cross, size picker with three pizzas at real scale.

## Niveau exigé (demandé par Clément le 15/12)
Chaque app doit donner envie au commerçant dès le premier regard, et se comprendre sans explication.
- Ses vraies photos, son logo, ses couleurs, ses mots. Rien de générique.
- Du mouvement partout où il aide : entrée des écrans en cascade, photo d'accueil qui se pose, retour au toucher sur chaque bouton, feuilles qui glissent, et un moment fort à l'envoi d'une commande.
- Une action principale par écran, lisible en 2 secondes.
- Mouvement : transform et opacity seulement, ease-out fort, moins de 300 ms pour l'interface, prefers-reduced-motion respecté.
- Avant de livrer : test du parcours complet à deux téléphones, détecteur Impeccable à zéro, regard sur les captures.
- Références (demandé le 15/12) : avant chaque app, partir de ce qui marche dans les apps du même métier (commande à emporter, épicerie fine, librairie, barber…) et y mettre la direction artistique du commerce. Accueil : une grande photo, 2 ou 3 choix clairs, puis des sections séparées. Jamais de texte fin ou clair sur fond clair : vérifier la lisibilité des titres et des italiques.
- Photos produit (demandé le 15/12) : toujours recadrées et centrées sur le produit, en haute définition. Si la photo d'origine est faible (Instagram, Deliveroo), l'améliorer avec le ChatGPT de Clément sans changer le produit (même forme, mêmes étiquettes), puis comparer à l'original avant de l'utiliser. Si la photo d'origine est déjà nette, on garde l'originale.
- Références visuelles (demandé le 15/12, à retenir) : avant de dessiner, REGARDER de vraies apps sur Mobbin avec le Chrome de Clément (ex. mobbin.com/explore/mobile/screens/shop-storefront, visible sans compte), en capture d'écran, pas seulement lire des articles. Noter ce qu'on reprend (affichage, animations) et le dire à Clément.
- Caractère (demandé le 15/12) : la structure vient de ce qui marche (Mobbin), mais chaque app porte des éléments qu'on ne trouve que chez ce commerce : son enseigne et ses couleurs, ses mots, un objet ou un geste à lui. Ex. Milano : noir et jaune de l'enseigne, tricolore, festons du store, four animé, pizza qui se remplit part par part. Allegra : 1874, signature d'Astrid, tour d'Italie des produits, collines du logo. Une app « propre mais sans caractère » n'est pas finie.

## Duo ChatGPT + Claude (demandé par Clément le 15/12, pour chaque commerce)
1. ChatGPT (dans le Chrome de Clément) dessine la maquette : 3 écrans de téléphone côte à côte, à partir d'un prompt envoyé par Claude.
2. Claude reconstruit l'app d'après la maquette : vraies données (carte, prix, horaires, adresse), vraies photos (améliorées par ChatGPT si besoin, sans changer le produit), animations, commande + suivi en direct + fidélité + vue commerçant, corrections de lisibilité.
3. ChatGPT fait aussi les illustrations utiles (ex. cathédrale d'Albi pour Le Milano).
4. Ne jamais garder un plat ou un texte inventé par la maquette : seulement ce que le commerce vend vraiment.
5. Vidéo de démo de l'app : Hyperframes (skill installée dans /home/claude/hf/.agents/skills/hyperframes). Les animations DANS l'app restent en CSS.

Prompt type pour ChatGPT :
« Crée une maquette d'application mobile pour [NOM], [type de commerce] à Albi ([adresse]). Montre 3 écrans d'iPhone côte à côte : l'accueil, [écran principal : la carte / la réservation / la boutique], et [écran 3 : suivi de commande ou nous trouver]. Inspire-toi de leur identité : [couleurs, logo, enseigne, ambiance, détails du lieu]. Leurs vrais produits : [liste]. Style d'une vraie app premium d'aujourd'hui : typographie forte, grandes photos appétissantes, boutons clairs, beaucoup d'air, un détail graphique qui leur appartient. Textes en français. Format paysage, haute définition. »

## Animations : GPT-6.3 Astra (ajouté le 15/12/2026)
Pour toute animation qui doit impressionner (enfournement, cup qui se remplit, tampon, écran de confirmation), on ne fait plus de « bloc de couleur qui tourne ».
1. ChatGPT, mode **Work**, modèle **GPT-6.3 Astra**, effort **Élevé**.
2. Joindre la capture de l'app + la vraie photo produit. Brief : style, couleurs exactes, chorégraphie seconde par seconde, état en boucle pour le suivi.
3. Contraintes à toujours écrire : UN fichier HTML autonome, aucune librairie, SVG + CSS + JS (canvas autorisé), seule image externe = la photo de l'app, mobile 390x844, transform/opacity uniquement, prefers-reduced-motion, fonctions `playX()` + mode boucle, **code complet dans la réponse, pas de fichier ni de lien**.
4. Si ChatGPT demande « Allow ChatGPT to use your Chrome? » : **Refuser** (il teste dans son propre environnement).
5. Récupérer le code avec la lecture de page, le recréer dans `<app>/<nom>.html`, le filmer image par image (Playwright) pour vérifier, puis l'intégrer dans l'app en iframe (`?embed` pour la séquence, `#loop` pour la boucle).
Exemple : `milano/forno.html` (four à bois, pelle, vraie pizza, « Al forno ! »).

## Éléments animables : planche de sprites sur fond vert (ajouté le 15/12/2026)
Pour animer des objets réalistes (ingrédients qui tombent dans une cup, marque-page à tamponner, dragon qui vole) :
1. Dans la conversation de la maquette, demander à ChatGPT une planche d'éléments séparés, même style, sur **fond vert chroma #00FF00 parfaitement plat**, en grille.
2. Capturer la planche par quarts (zoom pleine résolution), détourer avec `/tmp/key.py` (clé verte + suppression du débordement vert), recadrer chaque élément, enregistrer en WebP avec transparence.
3. Animer en CSS (chute avec élan et écrasement, pluie de particules, balancement, vol sur `offset-path`).
Exemples : `i/cup/*` (Pasta e Amore), `st/img/v2/*` (Story Time).

## Règles ajoutées le 15/12/2026 (midi), à appliquer à chaque app
- Chaque nouvelle discussion ChatGPT : mode **Work** → modèle **GPT-6.3 Astra**, effort Minimal / Moyen / Élevé selon la demande (Élevé pour une animation) → puis envoyer.
- Maquette : demander **tous les écrans nécessaires**, pas seulement 3.
- **Utiliser les images de ChatGPT telles quelles** (décors, cartes, illustrations, plats), ne pas les redessiner en CSS. Lui demander de les **isoler** une par une pour les intégrer proprement.
- **Relecture obligatoire** de chaque app : parcourir chaque écran et chaque état animé image par image, chercher détourages ratés, éléments parasites, traits en trop.

## Méthode mise à jour le 15/12/2026 (12h30) : tout se fait chez ChatGPT d'abord
1. Une discussion ChatGPT par commerce (Work → GPT-6.3 Astra, effort Élevé pour l'animation). Lui expliquer le contexte complet : qui on est, le commerce (adresse, concept, vrais produits, vrais prix), l'objectif (le patron doit vouloir l'app au premier regard), qui fait quoi (lui : visuel + animations ; Claude : intégration dans la vraie app).
2. ChatGPT crée les écrans ET les anime (accueil, commande, suivi, fidélité…). Il publie une page de test (*.chatgpt.site).
3. Claude teste chaque écran comme un client, très pointilleux (détourage, liserés, proportions, réalisme, textes justes, logique des messages, mobile 390 px), et renvoie une liste de corrections numérotées. On itère chez ChatGPT tant que ce n'est pas parfait, car il peut régénérer ses images correctement.
4. Quand le rendu est validé : Claude porte le tout dans l'app réelle (Firebase, vue commerçant, suivi, fidélité), améliore ce qui peut l'être, relit, met en ligne.

## Quota ChatGPT (forfait Plus de Clément) — à surveiller à chaque session
- Deux limites : fenêtre de 5 h et limite hebdomadaire. Vérifier avant toute grosse tâche : bouton « Utilisation » en bas à gauche de ChatGPT (ex. 15/12 13h : 5 h = 57 % restants, semaine = 90 %).
- Astra est le modèle le plus gourmand (environ 5 à 45 messages par 5 h sur Plus). Sol en permet environ 3 fois plus, Luna énormément plus.
- Règle d'effort : Élevé uniquement pour créer une animation ou une nouvelle version complète ; Moyen pour une série de corrections ; Minimal pour une petite retouche ou une question.
- Regrouper toutes les corrections dans UN seul message numéroté (un aller-retour = une consommation).
- Images simples (planche d'éléments, une image isolée) : pas besoin d'Élevé.
- Ne jamais envoyer les propositions automatiques de ChatGPT (ex. « Fais-moi une vidéo de démo… ») : elles coûtent cher.
- Si le 5 h passe sous ~20 % : finir l'intégration côté Claude et reprendre ChatGPT après la remise à zéro.
- Projets ChatGPT : un projet « App · <commerce> » par commerce, chaque discussion rangée dedans.

## Règle 15/12 13h : reprendre le CODE de ChatGPT, jamais refaire de mémoire
- Quand ChatGPT a un rendu validé, télécharger son fichier HTML (bouton Télécharger de l'aperçu du fichier dans la discussion) sans redemander à Clément ; il arrive dans ~/Downloads (accès en lecture accordé).
- Extraire les images intégrées en fichiers, garder son HTML/CSS/JS tel quel. Ne toucher qu'au strict nécessaire : mode ?embed (pas d'en-tête), et brancher l'étape finale sur l'app réelle (postMessage → panier/Firebase/suivi).
- Exemple : Pasta e Amore, onglet « Ma cup » = cup/index.html?embed (V4 ChatGPT à l'identique) dans une iframe ; message {type:'pea-cup',ids} → addToCart + openCart.
- Après import d'une page ChatGPT : vérifier le cadrage dans l'app réelle (barre du haut, bouton client/restaurant, pastille de commande en cours, barre d'onglets, encoche iPhone) et caler les dimensions. Ex. cup : le parent envoie {type:'pea-top',top} à l'iframe, qui décale titre et cup d'autant.
- 15/12 13h35 : Pasta e Amore = 3 écrans ChatGPT intégrés à l'identique : home/ (accueil, ?embed, reçoit pea-home {plats,facade,points}, envoie pea-nav), cup/ (pea-cup), suivi/ (?demo=0, reçoit pea-track {status,n,name,lines,ready,times,total}). Réveillons/carte/fidélité/vue restaurant restent les miens.

## ORDRE OBLIGATOIRE avec ChatGPT (règle de Clément, 15/12 13h42)
1. ChatGPT crée d'abord les MOCKUPS (images) de tous les écrans du commerce.
2. Clément / Claude valident les mockups.
3. Ensuite seulement, ChatGPT CODE les écrans en reprenant fidèlement SES PROPRES mockups validés (les rejoindre au message ou les citer explicitement : « reproduis exactement le mockup X »).
4. Claude reprend son code à l'identique et branche les vraies données.
Ne jamais lui demander de coder un écran sans mockup validé au préalable.
- Règle 15/12 14h03 : après relecture de la maquette, toutes les corrections visuelles/contenu sont données à ChatGPT DANS le message « code-la » (liste numérotée), jamais retouchées dans son code après coup. Claude ne fait que brancher les vraies données (photos, prix/totaux, commandes, Firebase) à l'intégration.
- 15/12 14h20 : Pasta e Amore = 6 écrans ChatGPT intégrés à l'identique (home, cup, suivi, reveillons, carte, fidelite). Messages : pea-menu/pea-add/pea-item/pea-cart (carte), pea-rev → feuille « Votre réservation » (nom, tél) → sendRev (reveillons), pea-fid {stamps,n,qr} (fidélité). Seuls restent à moi : panier, fiche plat, suivi des réveillons, vue restaurant.

## Règle 16/12 (Clément) : l'interface, c'est Claude
- Clément trouve l'interface de Claude (mise en page, typo, textes) plus récente que celle de ChatGPT, qui peut faire « vieillot ».
- ChatGPT sert pour les idées, les images et les animations. Claude garde la main sur l'interface : en reprenant un fichier ChatGPT, moderniser la mise en page, la typo et les textes à sa façon au lieu de copier à l'identique.
- Maquettes ChatGPT : toujours exiger de vrais écrans d'app en production (niveau Uber Eats/Deliveroo), aucun décor illustré. Pasta e Amore : la fidélité reste la carte interactive de Claude (FIDV).

## Cartes 3D : chargement solide (22/12/2026)
- Toute carte 3D charge `3d/solide.js` (jamais `model-viewer` directement) puis appelle `Solide.start(PLATS,"sw.js")`. Le plat se donne avec `mv.setAttribute("src",…)`. Modèle à copier : `krousty/3d/`.
- Un `.glb` fait 1,5 Mo au plus. Un scan brut doit être allégé avant d'être mis en ligne.
- Si un `.glb` est remplacé sous le même nom, augmenter `VERSION` dans `3d/solide.js`.
- Un `sw.js` n'efface que ses propres caches (`startsWith("nom-")`), jamais ceux des autres boutiques.
