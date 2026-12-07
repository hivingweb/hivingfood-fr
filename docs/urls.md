# URL publiques de référence — www.hivingfood.fr

Ne jamais casser une de ces adresses sans redirection dans `vercel.json` (voir CLAUDE.md §4). Source : sitemap.xml au 2026-12-07 (nouveau site, branche modif/nouveau-site).

## Pages du nouveau site (2026-12-07)

- https://www.hivingfood.fr/
- https://www.hivingfood.fr/roster/
- https://www.hivingfood.fr/campagnes/
- https://www.hivingfood.fr/studios.html
- https://www.hivingfood.fr/carnet/
- https://www.hivingfood.fr/food/evenementiel.html (page de l'ancien site gardée telle quelle : pas d'équivalent dans le nouveau site)
- https://www.hivingfood.fr/expertises/
- https://www.hivingfood.fr/expertises/gastronomie.html
- https://www.hivingfood.fr/expertises/restaurant.html
- https://www.hivingfood.fr/expertises/grande-distribution.html
- https://www.hivingfood.fr/expertises/vins-spiritueux.html
- https://www.hivingfood.fr/expertises/nutrition-sport.html
- https://www.hivingfood.fr/expertises/patisserie-boulangerie.html
- https://www.hivingfood.fr/expertises/glossaire.html
- https://www.hivingfood.fr/campagnes/<talent>-<marque>.html (28 pages, liste complète dans sitemap.xml)
- https://www.hivingfood.fr/talents/<talent>.html (15 fiches : abellini, aleratable, andji, bash, chefologue, chester, dorian, drice, flo, julios, kilian, qistoh, salur, swiss, timos)
- https://www.hivingfood.fr/mentions-legales.html et https://www.hivingfood.fr/politique-confidentialite.html (pages du dépôt, inchangées)

## Blog (articles inchangés)

- https://www.hivingfood.fr/blog/marketing-influence-food (l'ancienne adresse en .html et la version avec / final redirigent ici)
- https://www.hivingfood.fr/blog/comment-choisir-agence-influence-food
- https://www.hivingfood.fr/blog/influenceur-food-tiktok-2026
- https://www.hivingfood.fr/blog/location-studio-cuisine-paris
- https://www.hivingfood.fr/blog/tarifs-campagne-influence-food-2026
- https://www.hivingfood.fr/blog/tendances-food-marketing-2026
- https://www.hivingfood.fr/blog/brief-campagne-influence-food-modele
- https://www.hivingfood.fr/blog/top-10-agences-influence-food-2026
- https://www.hivingfood.fr/blog/spark-ads-food-2026
- https://www.hivingfood.fr/blog/ia-food-marketing-2026
- https://www.hivingfood.fr/blog/top-influenceurs-food-france

## Anciennes adresses redirigées (301, dans vercel.json)

Ancien site remplacé le 2026-12-07 (copie complète sur les branches sauvegarde/ancien-site et sauvegarde/ancien-site-2026-12-07) :

- /food/agence.html → /
- /food/talents.html → /roster/
- /food/studios.html → /studios.html
- /food/campagnes.html → /campagnes/
- /food/blog.html → /carnet/
- /food/article.html → /carnet/ · /food/campagne.html → /campagnes/ · /food/talent.html → /roster/ (anciens gabarits)
- /food/agence-influenceurs-gastronomie/ → /expertises/gastronomie.html
- /food/influence-restaurant/ → /expertises/restaurant.html
- /food/influence-grande-distribution/ → /expertises/grande-distribution.html
- /food/influence-vins-spiritueux/ → /expertises/vins-spiritueux.html
- /food/influence-nutrition-sport/ → /expertises/nutrition-sport.html
- /food/influence-patisserie-boulangerie/ → /expertises/patisserie-boulangerie.html
- /food/glossaire-influence-food/ → /expertises/glossaire.html
- /food/campagnes/metro/ et /campagnes/metro → /campagnes/qistoh-metro.html
- /food/campagnes/… (picard, coyote-20-ans, feastables, levis-paris, uber-eats, bmw-ix3, tefal, galeries-lafayette) → /campagnes/
- /campagnes/president et /campagnes/picard → /campagnes/
- /talents/chefologue → /talents/chefologue.html
- /talents/chester-foodies → /talents/chester.html
- /talents/drice-cook → /talents/drice.html
- /talents/julios → /talents/julios.html
- /talents/killian-franceschi → /talents/kilian.html
- /talents/qistoh → /talents/qistoh.html
- /talents/vincent-salur → /talents/salur.html
- /talents/damien-pichon, eliot-pastry, julia, mohamed-patissier, peppe, romeo-san-food, spicy-noemie → /roster/ (pas de fiche dans le nouveau site)

Anciennes pages de l'import OVH (destinations mises à jour le 2026-12-07 pour éviter les redirections en chaîne) :

- /agence-influence-food → /
- /influenceurs-food → /roster/
- /studio-food → /studios.html
- /campagnes-influence-food → /campagnes/
- /evenementiel → /food/evenementiel.html
- /reserver/ → https://hivingstudio.fr/pages/devis.html (ancien module de réservation PHP non repris)

Anciennes pages du site SËNSE (supprimées du dépôt le 2026-11-09) :

- /projects et /projects/… → /campagnes/
- /case-study et /case-study/… → /campagnes/
- /blogs et /blogs/… → /carnet/
- /about et /about/… → /
- /expertise et /expertise/… → /expertises/
- /talent et /talent/… → /roster/ (n'affecte pas /talents/…)
- /contact et /contact/… → /
- /200.html → /

Doublon du blog :

- /blog/marketing-influence-food.html et /blog/marketing-influence-food/ → /blog/marketing-influence-food

## Médias

Les vidéos `.mp4` et `.webm` et les modèles `.glb` sont redirigés vers Vercel Blob (`hivingfood-fr/<même chemin>`), voir docs/medias.md.
