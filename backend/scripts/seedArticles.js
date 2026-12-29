// scripts/seedArticles.js — vrais articles de lancement du média DeckLab
// (DEC-079). Contenu original rédigé pour DeckLab, FR + traduction EN,
// couvertures SVG originales (/uploads/blog/covers) et illustrations.
// ⚠️ Le seed POSSÈDE ses 9 slugs : il rafraîchit leur contenu à chaque
// exécution (une édition admin de ces articles serait écrasée). Les articles
// créés par l'admin sous d'autres slugs ne sont jamais touchés.
// Auteur : le premier superadmin (sinon admin) trouvé.
// Usage : npm run blog:seed
import "../loadEnv.js";
import mongoose from "mongoose";
import Article from "../models/ArticleModel.js";
import Category from "../models/CategoryModel.js";
import User from "../models/UserModel.js";

// NB : pas de catégorie « techniques de mix » — décision propriétaire :
// les techniques vivent dans la DJ Academy, le blog est le média d'actu.
const CATEGORIES = [
  { slug: "actus", nameFr: "Actus électro", nameEn: "Electronic news" },
  { slug: "portraits", nameFr: "Portraits", nameEn: "Portraits" },
  { slug: "actus-materiel", nameFr: "Actus & matériel", nameEn: "News & gear" },
  { slug: "business", nameFr: "Business & carrière", nameEn: "Business & career" },
  { slug: "culture-dj", nameFr: "Culture DJ", nameEn: "DJ culture" },
  { slug: "guides", nameFr: "Guides pratiques", nameEn: "Practical guides" },
];

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const ARTICLES = [
  {
    slug: "elfigo-15-ans-prodige-ibiza-quatre-platines",
    featured: true, // sélection de la rédaction au lancement
    cover: "/uploads/blog/covers/elfigo.svg",
    category: "portraits",
    publishedAt: daysAgo(0),
    title: "Elfigo, 15 ans, quatre platines, zéro laptop : le prodige d'Ibiza que les festivals s'arrachent",
    excerpt:
      "Il a découvert le DJing devant un set de Tomorrowland regardé avec son père. Six ans plus tard, il a joué trois fois sur la Mainstage virtuelle de ses rêves, rempli l'Accor Arena et signé chez Spinnin' Records. Portrait d'un gamin pressé qui mixe comme les anciens.",
    content: `Il y a des parcours qui ressemblent à un montage accéléré. Celui d'Elfigo tient en une phrase : un enfant de Bruxelles regarde un set de Tomorrowland avec son père, demande des cours de DJing, et six ans plus tard c'est lui que l'on filme derrière les platines du festival. Le franco-belge, installé à Ibiza avec sa famille, a 15 ans — et déjà une carrière que des DJs de 30 ans lui envient.

## Quatre CDJ, pas de laptop, pas de sync

![La config scénique d'Elfigo : quatre CDJ-3000 autour d'un mixer quatre voies — pas d'ordinateur|right](/uploads/blog/covers/elfigo-setup.svg)

Ce qui frappe d'abord chez Elfigo, ce n'est pas son âge : c'est sa configuration. Quatre Pioneer CDJ-3000, pas d'ordinateur sur scène, pas de synchronisation automatique. Des mashups construits en direct, à l'oreille et à la main, dans la grande tradition du métier. À l'heure où le débat « sync ou pas sync » déchire encore les forums, le gamin a tranché à sa façon : il fait les deux écoles à la fois — la technique des anciens, l'énergie et les codes de sa génération.

Son style ? Une tech house à haut régime qu'il fusionne avec les classiques des années 80 et 90 — house, reggae, pop, trip-hop, hip-hop. Lui-même résume son approche d'une formule qui ferait un bon titre d'album : « là où la nostalgie rencontre la prochaine dimension ». Ses influences revendiquées — Daft Punk, DJ Snake, Justice — disent l'ancrage français de sa culture musicale.

## De la chambre bruxelloise à l'Accor Arena

Le parcours est méthodique derrière le conte de fées. Des cours hebdomadaires à Bruxelles dès ses 8 ans, des heures de pratique quotidienne, puis le grand saut : la famille s'installe à Ibiza, où l'adolescent affûte son art en résidences de beach clubs et en soirées privées — l'école la plus exigeante qui soit pour apprendre à lire une salle.

La suite s'enchaîne vite : trois passages par Tomorrowland (dont un set remarqué à Tomorrowland Winter 2026, à 14 ans, et la scène Crystal Garden à l'été 2026), la Fun Radio Ibiza Experience devant 20 000 personnes à l'Accor Arena de Paris, le Montreux Jazz Festival, Zero Fest à Tokyo, le 528 à Ibiza. Et côté studio, un premier titre signé chez Spinnin' Records, l'un des labels les plus regardés de la planète dance.

![video](https://www.youtube.com/watch?v=DwmoY2s1VWE)

## Le phénomène des réseaux

Impossible de raconter Elfigo sans parler des chiffres : plus de 3,7 millions d'abonnés cumulés sur les réseaux et plus de 300 millions de vues sur l'année 2025. Ses vidéos d'entraînement — où on le voit répéter inlassablement le même enchaînement avant un set — font partie de ses contenus les plus partagés. C'est peut-être ça, le vrai message aux jeunes DJs qui le suivent : derrière le prodige, il y a surtout un bosseur.

![video](https://www.youtube.com/watch?v=G5Qc1tN1UBc)

## Ce que son parcours dit du métier

Le cas Elfigo cristallise deux vérités du DJing moderne. La première : les réseaux sociaux sont devenus la nouvelle résidence — c'est là qu'il a construit l'audience qui remplit ensuite les salles. La seconde : la technique reste le meilleur argument. Sans les quatre platines et les mashups à la main, Elfigo serait un phénomène TikTok parmi d'autres ; avec eux, c'est un DJ que les programmateurs de festivals prennent au sérieux.

À 15 ans, tout reste à écrire — les carrières précoces ont leurs pièges, et l'industrie de la nuit n'est pas un terrain de jeu pour adolescent. Mais une chose est sûre : la génération qui arrive n'attendra pas la majorité pour prendre les cabines. Et elle a déjà son chef de file.`,
    en: {
      title: "Elfigo, 15, four decks, zero laptop: the Ibiza prodigy festivals are fighting over",
      excerpt:
        "He discovered DJing watching a Tomorrowland set with his dad. Six years later he has played the festival of his dreams three times, filled Paris's Accor Arena and signed to Spinnin' Records. Portrait of a kid in a hurry who mixes like the old school.",
      content: `Some careers feel like a time-lapse. Elfigo's fits in one sentence: a kid in Brussels watches a Tomorrowland set with his father, asks for DJ lessons, and six years later it's him being filmed behind the festival's decks. The French-Belgian, now based in Ibiza with his family, is 15 — with a career DJs twice his age would envy.

## Four CDJs, no laptop, no sync

![Elfigo's stage setup: four CDJ-3000s around a four-channel mixer — no computer|right](/uploads/blog/covers/elfigo-setup.svg)

The first striking thing about Elfigo isn't his age: it's his setup. Four Pioneer CDJ-3000s, no computer on stage, no auto-sync. Mashups built live, by ear and by hand, in the great tradition of the craft. While forums still tear themselves apart over "sync or no sync", the kid settled it his own way: he runs both schools at once — the old-timers' technique, his generation's energy and codes.

His style? High-octane tech house fused with 80s and 90s classics — house, reggae, pop, trip-hop, hip-hop. He sums up his approach with a line that would make a fine album title: "where nostalgia meets the next dimension". His declared influences — Daft Punk, DJ Snake, Justice — show the French roots of his musical culture.

## From a Brussels bedroom to the Accor Arena

Behind the fairy tale, the path is methodical. Weekly lessons in Brussels from age 8, daily practice hours, then the big move: the family relocates to Ibiza, where the teenager sharpens his craft through beach club residencies and private parties — the most demanding school there is for learning to read a room.

Then everything accelerates: three Tomorrowland appearances (including a noted set at Tomorrowland Winter 2026, aged 14, and the Crystal Garden stage in summer 2026), Fun Radio Ibiza Experience in front of 20,000 people at Paris's Accor Arena, the Montreux Jazz Festival, Zero Fest in Tokyo, 528 Ibiza. And in the studio, a debut release on Spinnin' Records, one of dance music's most watched labels.

![video](https://www.youtube.com/watch?v=DwmoY2s1VWE)

## The social media phenomenon

You can't tell Elfigo's story without the numbers: over 3.7 million followers across platforms and more than 300 million views in 2025. His training videos — endlessly drilling the same transition before a set — are among his most shared content. Maybe that's the real message to the young DJs following him: behind the prodigy, there's mostly a grafter.

![video](https://www.youtube.com/watch?v=G5Qc1tN1UBc)

## What his path says about the craft

The Elfigo case crystallises two truths of modern DJing. First: social media has become the new residency — that's where he built the audience that now fills rooms. Second: technique remains the best argument. Without the four decks and handmade mashups, Elfigo would be one TikTok phenomenon among many; with them, he's a DJ festival bookers take seriously.

At 15, everything remains to be written — early careers have their traps, and the night industry is no playground for a teenager. But one thing is certain: the incoming generation won't wait for adulthood to take over the booths. And it already has its frontrunner.`,
    },
  },
  {
    slug: "grammys-2027-john-summit-charli-xcx-clash",
    cover: "/uploads/blog/covers/grammys-clash.svg",
    category: "actus",
    publishedAt: daysAgo(1),
    title: "« Not this guy again! » : snobé aux Grammys 2027, John Summit se paie les catégories dance — et Charli xcx dégaine",
    excerpt:
      "Zéro nomination pour la star de la tech house, qui accuse l'Académie de mépriser « la vraie musique électronique » et jure qu'aucun DJ ne joue les artistes nommés en club. Problème : la vidéo d'un de ses propres sets dit le contraire.",
    content: `C'est le feuilleton de fin d'année dont la planète électro se régale. À l'annonce des nominations des Grammy Awards 2027, John Summit — l'un des DJs les plus bookés du monde — découvre qu'il n'apparaît nulle part. La réaction ne s'est pas fait attendre, et elle n'était pas diplomatique.

## Le coup de gueule

Sur ses réseaux, le Chicagoan accuse la Recording Academy de « zéro respect pour la vraie musique électronique et les DJs » et annonce qu'il arrêtera de soumettre sa musique aux Grammys. Sa cible : des catégories dance qu'il juge confisquées par les popstars. Parmi les nommés cette année, on trouve en effet Madonna, Slayyyter, Tame Impala, Tinashe ou Underscores — des noms que Summit balaie d'une phrase devenue virale : aucun DJ ne les joue en club, selon lui.

## La réponse en quatre mots

C'est là que Charli xcx entre en scène. La popstar britannique — dont l'album BRAT avait déjà ravivé le débat « pop contre club » — repartage le coup de gueule de Summit avec un commentaire lapidaire : « Not this guy again! » (« Encore lui ! »). Quatre mots, des millions de vues, et un deuxième round dans un clash qui les avait déjà opposés plus tôt dans l'année.

## L'arroseur arrosé

Le plus croustillant est arrivé ensuite. Des internautes ont exhumé la vidéo d'un set récent où… John Summit joue « DANCE », le titre nommé aux Grammys de Slayyyter — précisément l'une des artistes qu'« aucun DJ ne jouerait en club ». L'argument massue du DJ s'est transformé en boomerang, et les réseaux ne l'ont pas raté.

## Le vrai débat derrière le clash

Au-delà du buzz, la question que pose ce clash est sérieuse, et elle concerne tous les DJs : qu'est-ce que la « vraie » dance music ? Les frontières entre pop et club n'ont jamais été aussi poreuses — les popstars sortent des albums house, les DJs produisent des tubes radio, et les dancefloors jouent les deux sans complexe. Prétendre tracer une frontière nette, c'est ignorer ce qui se passe réellement en cabine chaque week-end.

Les Grammys ont toujours eu un problème avec les musiques électroniques, c'est entendu. Mais la leçon de l'épisode est peut-être ailleurs : en 2027, le DJ qui jure qu'il ne joue pas de pop ferait bien de vérifier ses propres tracklists avant de poster. Sur un dancefloor comme sur les réseaux, tout le monde écoute.`,
    en: {
      title: "\"Not this guy again!\": snubbed at the 2027 Grammys, John Summit slams the dance categories — and Charli xcx fires back",
      excerpt:
        "Zero nominations for the tech house star, who accuses the Academy of disrespecting \"real electronic music\" and swears no DJ plays the nominated artists in clubs. One problem: footage from his own set says otherwise.",
      content: `It's the end-of-year soap opera the electronic world is feasting on. When the 2027 Grammy nominations dropped, John Summit — one of the most booked DJs on the planet — found his name nowhere. The reaction came fast, and it wasn't diplomatic.

## The rant

On his socials, the Chicagoan accused the Recording Academy of "zero respect for real electronic dance music & DJs" and announced he would stop submitting his music to the Grammys. His target: dance categories he considers hijacked by pop stars. Among this year's nominees: Madonna, Slayyyter, Tame Impala, Tinashe and Underscores — names Summit dismissed with a now-viral claim that no DJ plays them in clubs.

## The four-word reply

Enter Charli xcx. The British pop star — whose BRAT album had already reignited the "pop versus club" debate — reshared Summit's rant with a lapidary comment: "Not this guy again!". Four words, millions of views, and round two of a feud that had already flared earlier this year.

## The sprinkler sprinkled

The juiciest part came next. Internet sleuths dug up footage of a recent set where… John Summit plays "DANCE", Slayyyter's Grammy-nominated track — by precisely one of the artists "no DJ would play in a club". The DJ's killer argument turned boomerang, and the internet did not miss.

## The real debate behind the clash

Beyond the buzz, the question this feud raises is serious, and it concerns every DJ: what is "real" dance music? The borders between pop and club have never been this porous — pop stars release house albums, DJs produce radio hits, and dancefloors play both without apology. Claiming to draw a clean line means ignoring what actually happens in booths every weekend.

The Grammys have always had a problem with electronic music, granted. But the episode's lesson may lie elsewhere: in 2027, a DJ who swears he doesn't play pop should check his own tracklists before posting. On a dancefloor as on social media, everyone is listening.`,
    },
  },
  {
    slug: "solomun-message-noel-ia-machines-jamais-fragiles",
    featured: true, // sélection de la rédaction au lancement
    cover: "/uploads/blog/covers/solomun-ia.svg",
    category: "actus",
    publishedAt: daysAgo(2),
    title: "« Les machines ne seront jamais fragiles » : le message de Noël de Solomun à l'ère de l'IA",
    excerpt:
      "Avec son mix annuel « Christmas in Bed », publié le 24 décembre sans tracklist, le patron de Diynamic a glissé une lettre sur l'intelligence artificielle qui cite Chaplin et Sting — et qui dit tout haut ce que beaucoup de DJs pensent tout bas.",
    content: `Chaque année depuis des années, Solomun offre le même cadeau de Noël à ses fans : un mix intimiste baptisé « Christmas in Bed », à écouter sous la couette. L'édition 2026, publiée le 24 décembre, est arrivée fidèle à la tradition — deux heures de musique, aucune tracklist, l'auditeur est prié de se laisser porter. Mais cette fois, le patron du label Diynamic y a joint une lettre. Et c'est elle qui fait parler.

## Une lettre sur les machines

Dans ce message de fin d'année, le DJ bosniaco-allemand aborde frontalement le sujet qui obsède l'industrie musicale : la montée de l'intelligence artificielle. Sa référence ? Le discours final du « Dictateur » de Charlie Chaplin (1940), ce plaidoyer pour l'humanité contre la machinerie, et une chanson de Sting vieille de près de quarante ans sur la fragilité humaine.

Puis vient le passage que tout le monde cite : « Les machines peuvent écrire nos mots, peindre nos images, même faire notre musique. Mais elles ne se tiendront jamais à côté de vous sur un dancefloor. Elles ne sentiront jamais une salle lâcher prise. Elles ne seront jamais fragiles. Nous, si. Et c'est exactement ce qui nous rend humains. Alors voyons la fragilité chez l'autre, et prenons-en soin. »

![Extrait du message de fin d'année de Solomun|center](/uploads/blog/covers/solomun-citation.svg)

## Pourquoi ça résonne

Venant d'un autre, le propos aurait pu sembler convenu. Venant de Solomun, il pèse. L'homme est l'un des DJs les plus respectés de sa génération précisément pour ce que l'IA ne sait pas faire : des sets de six heures construits à l'instinct, une lecture de salle légendaire, des prises de risque en direct. Quand il parle de « sentir une salle lâcher prise », ce n'est pas une image — c'est la description technique de son métier.

Le timing n'est pas anodin non plus. 2026 aura été l'année où les morceaux générés par IA ont inondé les plateformes, où des « artistes » synthétiques ont accumulé des millions d'écoutes, et où chaque DJ s'est demandé au moins une fois ce que son métier vaudrait dans dix ans.

## Ce qu'il faut en retenir, en cabine

La réponse de Solomun tient en un déplacement : le terrain où l'humain reste imbattable n'est pas la production — c'est la présence. Un fichier audio peut être généré ; un moment partagé, non. Pour les DJs, la conclusion est presque un programme : moins on est remplaçable dans la pièce, moins on est remplaçable tout court. Travailler sa lecture de salle, sa prise de risque, son contact — tout ce qui ne s'exporte pas en fichier.

Et le mix, dans tout ça ? Sans tracklist, comme toujours. Il faudra l'écouter comme Solomun l'a voulu : sans savoir ce qui vient ensuite. Ce qui, à bien y réfléchir, est exactement sa définition du dancefloor.`,
    en: {
      title: "\"Machines will never be fragile\": Solomun's Christmas message for the AI era",
      excerpt:
        "With his annual \"Christmas in Bed\" mix, released December 24 with no tracklist, the Diynamic boss slipped in a letter about artificial intelligence quoting Chaplin and Sting — saying out loud what many DJs think quietly.",
      content: `Every year for years, Solomun has given his fans the same Christmas present: an intimate mix called "Christmas in Bed", to be enjoyed under the covers. The 2026 edition, released December 24, arrived true to tradition — two hours of music, no tracklist, the listener invited to drift. But this time, the Diynamic label boss attached a letter. And the letter is what everyone is talking about.

## A letter about machines

In this year-end message, the Bosnian-German DJ tackles head-on the subject obsessing the music industry: the rise of artificial intelligence. His references? The final speech of Charlie Chaplin's "The Great Dictator" (1940), that plea for humanity over machinery, and a Sting song nearly forty years old about human fragility.

Then comes the passage everyone quotes: "Machines can write our words, paint our pictures, even make our music. But they will never stand next to you on a dancefloor. They will never feel a room let go. They will never be fragile. We are. And that is exactly what makes us human. So let's see the fragility in each other, and handle it with care."

![From Solomun's year-end message|center](/uploads/blog/covers/solomun-citation.svg)

## Why it lands

From someone else, the sentiment might have felt stock. From Solomun, it carries weight. The man is one of the most respected DJs of his generation precisely for what AI cannot do: six-hour sets built on instinct, legendary room-reading, live risk-taking. When he talks about "feeling a room let go", it's not a metaphor — it's the technical description of his job.

The timing isn't incidental either. 2026 was the year AI-generated tracks flooded the platforms, synthetic "artists" racked up millions of streams, and every DJ wondered at least once what their craft would be worth in ten years.

## What to take into the booth

Solomun's answer rests on a shift: the ground where humans remain unbeatable isn't production — it's presence. An audio file can be generated; a shared moment cannot. For DJs, the conclusion is almost a programme: the less replaceable you are in the room, the less replaceable you are, full stop. Work on your room-reading, your risk-taking, your connection — everything that doesn't export as a file.

And the mix itself? No tracklist, as always. You'll have to listen the way Solomun intended: not knowing what comes next. Which, come to think of it, is exactly his definition of a dancefloor.`,
    },
  },
  {
    slug: "rekordbox-7-ou-serato-dj-pro-le-match",
    cover: "/uploads/blog/covers/rekordbox-vs-serato.svg",
    category: "actus-materiel",
    publishedAt: daysAgo(3),
    title: "Rekordbox 7 ou Serato DJ Pro : le match que tout DJ finit par arbitrer",
    excerpt:
      "Stems en temps réel des deux côtés, cloud contre simplicité, écosystème Pioneer contre catalogue de contrôleurs : on a comparé les deux géants point par point, sans langue de bois.",
    content: `Choisir entre Rekordbox et Serato, c'est un peu choisir entre deux visions du métier. Les deux logiciels savent aujourd'hui tout faire — ou presque. La vraie question n'est plus « lequel est le meilleur ? » mais « lequel correspond à votre façon de jouer ? ».

## L'argument massue de Rekordbox : la cabine

Si vous visez les clubs, la réponse penche vite d'un côté. Les cabines du monde entier sont équipées en CDJ et XDJ Pioneer DJ, et Rekordbox reste le chemin le plus court entre votre préparation à la maison et une paire de players en condition réelle. Vous préparez vos morceaux, vos cue points et vos grilles, vous exportez sur clé USB, et tout vous suit — sans ordinateur sur scène.

La version 7 a ajouté ce qui manquait : séparation de stems en temps réel, interface modernisée, et une synchronisation cloud qui permet de retrouver sa bibliothèque sur plusieurs machines. Le revers : l'écosystème est pensé pour vous garder chez Pioneer DJ, et les fonctions avancées passent par un abonnement.

## L'argument massue de Serato : la sensation

Serato, c'est l'héritage du vinyle et du contrôle au millimètre. Les turntablists et les DJs hip-hop ne jurent que par la stabilité de son moteur audio et la précision de son DVS. Serato Stems a été parmi les premiers à démocratiser le mix par couches en live, et le catalogue de contrôleurs compatibles — de Rane à Pioneer DJ en passant par Numark — est le plus large du marché.

Sa limite historique reste la préparation : pas d'export USB autonome vers des players club. Avec Serato, l'ordinateur vient avec vous.

## Alors, lequel ?

Posez-vous trois questions. Où jouez-vous (club équipé ou vos propres machines) ? Quel style (sets préparés ou routines et scratch) ? Quel budget mensuel ?

- **Résident club ou ambition club** : Rekordbox, sans hésiter.
- **Turntablism, hip-hop, open format au contrôleur** : Serato.
- **Les deux mondes** : beaucoup de pros préparent dans l'un et jouent dans l'autre. C'est du travail en plus, mais c'est possible.

Le bon réflexe : téléchargez les deux versions d'essai et passez une semaine sur chacune avec VOTRE musique. Le logiciel qui disparaît sous vos doigts — celui auquel vous ne pensez plus en jouant — c'est le vôtre.`,
    en: {
      title: "Rekordbox 7 or Serato DJ Pro: the match every DJ ends up refereeing",
      excerpt:
        "Real-time stems on both sides, cloud versus simplicity, the Pioneer ecosystem versus the widest controller catalogue: we compared the two giants point by point, no sugar-coating.",
      content: `Choosing between Rekordbox and Serato is a bit like choosing between two visions of the craft. Both programs can do everything today — or almost. The real question is no longer "which is best?" but "which one matches the way you play?".

## Rekordbox's killer argument: the booth

If you're aiming for clubs, the answer leans quickly to one side. Booths worldwide run Pioneer DJ CDJs and XDJs, and Rekordbox remains the shortest path between your home preparation and a pair of players in real conditions. Prepare your tracks, cues and grids, export to USB, and everything follows you — no laptop on stage.

Version 7 added what was missing: real-time stem separation, a modernised interface, and cloud sync to carry your library across machines. The flip side: the ecosystem is designed to keep you with Pioneer DJ, and advanced features sit behind a subscription.

## Serato's killer argument: the feel

Serato is the heritage of vinyl and millimetre-level control. Turntablists and hip-hop DJs swear by the stability of its audio engine and the precision of its DVS. Serato Stems was among the first to bring layered mixing to the live stage, and its catalogue of compatible controllers — from Rane to Pioneer DJ to Numark — is the widest on the market.

Its historical limit is preparation: no standalone USB export to club players. With Serato, the laptop comes with you.

## So, which one?

Ask yourself three questions. Where do you play (equipped club or your own gear)? What style (prepared sets or routines and scratching)? What monthly budget?

- **Club resident or club ambitions**: Rekordbox, no hesitation.
- **Turntablism, hip-hop, open format on a controller**: Serato.
- **Both worlds**: many pros prepare in one and play in the other. Extra work, but doable.

The right move: download both trials and spend a week on each with YOUR music. The software that disappears under your fingers — the one you stop thinking about while playing — is the one for you.`,
    },
  },
  {
    slug: "combien-facturer-un-set-dj-fixer-son-cachet",
    cover: "/uploads/blog/covers/cachet.svg",
    category: "business",
    publishedAt: daysAgo(4),
    title: "Combien facturer un set DJ ? La méthode pour fixer son cachet sans se brader",
    excerpt:
      "« C'est combien ton tarif ? » La question qui fait transpirer plus que n'importe quel enchaînement. Voici une méthode en quatre étapes pour répondre avec un chiffre — et le défendre.",
    content: `Le tarif d'un DJ n'est pas un chiffre magique : c'est une équation. Ceux qui répondent « ça dépend » sans savoir de quoi ça dépend finissent par jouer gratuitement « pour l'expo ». Voici l'équation.

## Étape 1 : votre coût plancher

Avant de parler valeur, parlez coûts. Une date de quatre heures, c'est rarement quatre heures : comptez la préparation du set (2 à 4 h), le transport, l'installation, et l'usure du matériel. Ajoutez vos charges annuelles (musique, abonnements, assurance, matériel amorti) divisées par votre nombre de dates. Ce total est votre plancher absolu : en dessous, vous PAYEZ pour jouer.

## Étape 2 : le contexte fait le prix

Le même set de quatre heures ne vaut pas le même prix partout :

- **Bar de quartier, semaine** : le plancher, plus une marge modeste.
- **Club, vendredi/samedi** : le club vend des entrées et des bouteilles grâce à vous — votre part doit le refléter.
- **Événement privé (mariage, entreprise)** : le prix double ou triple. Vous ne vendez pas de la musique, vous vendez la réussite d'un moment unique, sans droit à l'erreur.
- **Festival ou gros événement** : négociez aussi les à-côtés — transport, hébergement, repas, horaire de passage.

## Étape 3 : annoncez une fourchette, jamais un chiffre sec

« Pour ce type de soirée, je suis entre X et Y selon la durée et le matériel à prévoir. » Cette formule fait trois choses : elle montre que vous avez l'habitude, elle laisse une marge de négociation sans casser votre prix, et elle déplace la discussion vers les conditions plutôt que vers le rabais.

## Étape 4 : tout par écrit

Date, horaires, durée, montant, acompte (30 % est un standard sain), conditions d'annulation, matériel fourni par chaque partie. Un simple e-mail récapitulatif accepté par « OK pour moi » a déjà une vraie valeur. Les ennuis de paiement arrivent presque toujours sur les accords oraux.

## Et jouer gratuitement, alors ?

Parfois, oui — mais à VOS conditions : une cause qui vous tient à cœur, une salle qui vous fait vraiment progresser, un enregistrement de qualité en échange. « Gratuit parce qu'ils n'ont pas de budget mais l'affiche est belle » n'est pas une condition, c'est une habitude qui se propage. Chaque DJ qui se brade baisse le tarif de tous les autres.

Votre cachet raconte votre positionnement. Fixez-le comme un pro, même pour votre deuxième date.`,
    en: {
      title: "How much should a DJ set cost? A method to price yourself without selling out",
      excerpt:
        "\"So, what's your rate?\" The question that makes you sweat more than any transition. Here's a four-step method to answer with a number — and stand behind it.",
      content: `A DJ's rate isn't a magic number: it's an equation. Those who answer "it depends" without knowing what it depends on end up playing free "for the exposure". Here's the equation.

## Step 1: your floor cost

Before talking value, talk costs. A four-hour gig is rarely four hours: count set preparation (2–4 h), travel, setup, and gear wear. Add your yearly costs (music, subscriptions, insurance, amortised equipment) divided by your number of gigs. That total is your absolute floor: below it, you are PAYING to play.

## Step 2: context sets the price

The same four-hour set isn't worth the same everywhere:

- **Neighbourhood bar, weekday**: the floor plus a modest margin.
- **Club, Friday/Saturday**: the club sells entries and bottles thanks to you — your share should reflect it.
- **Private event (wedding, corporate)**: double or triple. You're not selling music; you're selling the success of a one-shot moment with zero room for error.
- **Festival or large event**: negotiate the extras too — travel, accommodation, meals, slot time.

## Step 3: quote a range, never a bare number

"For this kind of night I'm between X and Y depending on length and the gear I need to bring." That sentence does three things: it shows experience, it leaves negotiating room without breaking your price, and it moves the discussion to conditions rather than discounts.

## Step 4: everything in writing

Date, times, length, fee, deposit (30% is a healthy standard), cancellation terms, who brings what gear. A simple recap e-mail answered with "works for me" already carries real weight. Payment trouble almost always grows on verbal agreements.

## What about playing for free?

Sometimes, yes — on YOUR terms: a cause you care about, a room that genuinely levels you up, a quality recording in exchange. "Free because they have no budget but the lineup looks great" isn't a term, it's a habit that spreads. Every DJ who undersells lowers every other DJ's rate.

Your fee tells the story of your positioning. Set it like a pro, even for your second gig.`,
    },
  },
  {
    slug: "decrocher-sa-premiere-date-en-club",
    cover: "/uploads/blog/covers/premiere-date.svg",
    category: "business",
    publishedAt: daysAgo(6),
    title: "Décrocher sa première date en club : le plan en six étapes",
    excerpt:
      "Personne ne vous programmera parce que vous mixez bien dans votre chambre. On vous programme parce qu'on vous fait confiance pour une salle. Voici comment construire cette confiance, étape par étape.",
    content: `La première date est un paradoxe : il faut de l'expérience pour être programmé, et être programmé pour avoir de l'expérience. La sortie du paradoxe n'est pas le talent — c'est la méthode.

## 1. Ayez quelque chose à montrer

Un programmateur décide en trente secondes. Il lui faut : un mix récent de 30 à 60 minutes qui correspond à SA salle, deux ou trois photos correctes, et une présence en ligne propre. Pas besoin de 10 000 abonnés — besoin d'être crédible en un coup d'œil.

## 2. Ciblez dix lieux, pas cent

Listez dix établissements où votre style a réellement sa place. Un set techno envoyé à un bar lounge, c'est une candidature brûlée et une réputation de spammeur. Pour chaque lieu : qui programme, quelles soirées, quel créneau est faible (le warm-up du jeudi, pas le prime du samedi).

## 3. Le warm-up est votre porte d'entrée

Personne ne confie le peak time à un inconnu. Le créneau d'ouverture, si. Et le warm-up est un art : monter la salle en douceur, jouer POUR le DJ suivant, résister à l'envie de tout donner à 22 h. Les programmateurs repèrent vite ceux qui le comprennent — et c'est comme ça qu'on devient résident.

## 4. Soyez présent avant de demander

Allez dans ces lieux. Pas pour tendre une carte de visite au DJ en plein set (jamais), mais pour comprendre la salle, saluer l'équipe, exister. Un visage connu qui propose un warm-up a dix fois plus de chances qu'un e-mail froid.

## 5. Le message qui fonctionne

Court, précis, orienté vers EUX : qui vous êtes en une phrase, pourquoi cette salle précisément, un lien de mix adapté, et une proposition concrète (« disponible pour un warm-up en semaine »). Relancez une fois après dix jours, poliment. Puis passez au suivant.

## 6. Le jour J, soyez irréprochable

En avance, aimable avec le staff, calé sur le matériel annoncé, dans le créneau demandé, et au niveau sonore demandé. La deuxième date se gagne pendant la première : un DJ moyen mais fiable sera reprogrammé avant un virtuose pénible.

Aucune étape ne demande de la chance. Toutes demandent du travail. C'est une excellente nouvelle : le travail, contrairement à la chance, ça se planifie.`,
    en: {
      title: "Landing your first club gig: the six-step plan",
      excerpt:
        "Nobody books you because you mix well in your bedroom. They book you because they trust you with a room. Here's how to build that trust, step by step.",
      content: `The first gig is a paradox: you need experience to get booked, and bookings to get experience. The way out of the paradox isn't talent — it's method.

## 1. Have something to show

A booker decides in thirty seconds. They need: a recent 30–60 minute mix that fits THEIR room, two or three decent photos, and a clean online presence. You don't need 10,000 followers — you need to be credible at a glance.

## 2. Target ten venues, not a hundred

List ten venues where your style genuinely belongs. A techno set sent to a lounge bar is a burned application and a spammer's reputation. For each venue: who books, which nights, which slot is weak (Thursday's warm-up, not Saturday's prime time).

## 3. The warm-up is your door in

Nobody hands peak time to a stranger. The opening slot, they will. And warming up is a craft: lifting the room gently, playing FOR the next DJ, resisting the urge to go all-in at 10 pm. Bookers quickly spot those who get it — and that's how residencies are born.

## 4. Show up before you ask

Go to these places. Not to hand a business card to a DJ mid-set (never), but to understand the room, greet the team, exist. A familiar face offering a warm-up has ten times the odds of a cold e-mail.

## 5. The message that works

Short, precise, about THEM: who you are in one sentence, why this venue specifically, a fitting mix link, and a concrete offer ("available for weekday warm-ups"). Follow up once after ten days, politely. Then move to the next.

## 6. On the night, be flawless

Early, kind to the staff, ready on the advertised gear, inside the requested slot, at the requested volume. The second booking is won during the first: an average but reliable DJ gets rebooked before a difficult virtuoso.

No step requires luck. All of them require work. That's great news: work, unlike luck, can be scheduled.`,
    },
  },
  {
    slug: "une-breve-histoire-du-scratch",
    featured: true, // sélection de la rédaction au lancement
    cover: "/uploads/blog/covers/scratch.svg",
    category: "culture-dj",
    publishedAt: daysAgo(9),
    title: "Du Bronx aux battles mondiales : une brève histoire du scratch",
    excerpt:
      "Un geste accidentel d'adolescent dans une chambre du Bronx est devenu une discipline mondiale avec ses champions, son vocabulaire et ses instruments. Retour sur cinquante ans de va-et-vient.",
    content: `Le scratch est né d'une maladresse. Au milieu des années 1970, dans le Bronx, un adolescent retient un disque à la main pour ne pas réveiller sa mère pendant qu'il cale un passage — et remarque que le frottement produit un son. Grand Wizzard Theodore venait d'inventer, sans le savoir, le geste fondateur du turntablism.

## De l'astuce au langage

Dans les block parties new-yorkaises, Grandmaster Flash et les pionniers du hip-hop transforment l'astuce en technique : le disque devient un instrument qu'on frotte, qu'on coupe, qu'on rythme. Les années 1980 codifient le vocabulaire — baby scratch, chirp, transform — chaque figure portant souvent le nom du DJ qui l'a popularisée.

L'étape décisive est l'arrivée des **battles**. Le DMC World DJ Championship, lancé au milieu des années 1980, donne au scratch une scène mondiale : six minutes pour démontrer technique, musicalité et personnalité. Des noms comme DJ Qbert, Mix Master Mike, Roc Raida ou A-Trak (champion du monde à 15 ans) y écrivent la légende de la discipline.

## L'ère des « skratch musicians »

Dans les années 1990, le collectif Invisibl Skratch Piklz pose une idée radicale : plusieurs platines jouées ensemble comme un groupe, chaque DJ tenant un rôle — batterie, basse, solo. Le scratch cesse d'être un ornement du hip-hop pour devenir une pratique musicale à part entière, avec ses disques dédiés (les skipless scratch tools) et ses notations.

## Et aujourd'hui ?

Le numérique n'a pas tué le geste, il l'a démocratisé. Le DVS a permis de scratcher n'importe quel fichier sur du vinyle timecodé ; les contrôleurs et leurs jog wheels ont mis la pratique dans toutes les chambres ; les pads et le finger drumming ont ouvert une branche cousine. Les battles se sont déplacées aussi en ligne, où un DJ de 16 ans peut se mesurer au monde entier depuis sa chambre — exactement comme Theodore, cinquante ans plus tôt.

Le matériel a changé, le cœur non : prendre un son enregistré et le faire parler avec les mains. C'est toujours la plus belle définition du scratch.`,
    en: {
      title: "From the Bronx to world battles: a brief history of scratching",
      excerpt:
        "A teenager's accidental move in a Bronx bedroom became a worldwide discipline with its champions, its vocabulary and its instruments. Fifty years of back-and-forth, retold.",
      content: `Scratching was born from a fumble. In the mid-1970s, in the Bronx, a teenager held a record still by hand so as not to wake his mother while cueing a passage — and noticed the friction made a sound. Grand Wizzard Theodore had just invented, unknowingly, the founding gesture of turntablism.

## From trick to language

At New York block parties, Grandmaster Flash and hip-hop's pioneers turned the trick into technique: the record became an instrument to rub, cut and rhythm. The 1980s codified the vocabulary — baby scratch, chirp, transform — each move often carrying the name of the DJ who popularised it.

The decisive step was the arrival of **battles**. The DMC World DJ Championship, launched in the mid-1980s, gave scratching a world stage: six minutes to prove technique, musicality and personality. Names like DJ Qbert, Mix Master Mike, Roc Raida and A-Trak (world champion at 15) wrote the discipline's legend there.

## The era of "skratch musicians"

In the 1990s, the Invisibl Skratch Piklz collective proposed something radical: several turntables played together like a band, each DJ holding a role — drums, bass, solo. Scratching stopped being hip-hop's ornament and became a musical practice in its own right, with dedicated records (skipless scratch tools) and notation systems.

## And today?

Digital didn't kill the gesture; it democratised it. DVS made any file scratchable on timecode vinyl; controllers and their jog wheels put the practice in every bedroom; pads and finger drumming opened a cousin branch. Battles moved online too, where a 16-year-old can face the whole world from their room — exactly like Theodore, fifty years earlier.

The gear changed; the heart didn't: taking a recorded sound and making it speak with your hands. That's still the finest definition of scratching.`,
    },
  },
  {
    slug: "checklist-cle-usb-avant-chaque-gig",
    cover: "/uploads/blog/covers/cle-usb.svg",
    category: "guides",
    publishedAt: daysAgo(12),
    title: "La checklist clé USB : dix vérifications avant chaque date",
    excerpt:
      "La panne la plus fréquente en cabine ne vient ni de la table ni des players : elle vient de votre clé. Dix points de contrôle, quinze minutes, zéro sueur froide à 1 h du matin.",
    content: `Tous les DJs de club ont une histoire de clé USB. Celle qui n'est pas lue, celle qui contient la mauvaise version du set, celle restée dans l'autre sac. Cette checklist tient en quinze minutes, la veille de chaque date.

## Avant d'exporter

**1. Analysez tout.** Chaque morceau ajouté cette semaine doit avoir sa grille de tempo vérifiée — un beatgrid décalé se paie en plein mix.

**2. Vérifiez les cue points.** Votre convention doit être la même partout (par exemple : A = intro, B = premier drop, C = break, D = outro). En cabine, à 2 h du matin, c'est votre mémoire externe.

**3. Chassez les doublons et les mauvaises versions.** L'edit radio qui surgit à la place de l'extended : classique et évitable.

**4. Contrôlez les niveaux.** Un gain vérifié à la maison, c'est un limiteur qui ne surprend pas en cabine.

## À l'export

**5. Deux clés, toujours.** La seconde est une copie EXACTE de la première, mise à jour la veille — pas « celle du mois dernier ».

**6. Formatez proprement.** FAT32 ou exFAT selon ce que lisent les players de la salle ; dans le doute, FAT32 passe partout.

**7. Éjectez correctement.** L'export corrompu vient presque toujours d'une clé arrachée avant la fin de l'écriture.

## Le soir même

**8. Testez la clé principale sur un player dès votre arrivée** — pas au moment de prendre la main.

**9. Gardez la clé de secours SUR vous**, pas dans la sacoche restée au vestiaire.

**10. Après la date, notez ce qui a manqué.** Les trois morceaux que la salle réclamait et que vous n'aviez pas : c'est votre liste de digging de la semaine.

Quinze minutes de rituel contre une soirée de stress : le calcul est vite fait. Les pros ne sont pas ceux qui n'ont jamais de panne — ce sont ceux dont les pannes ne se voient pas.`,
    en: {
      title: "The USB stick checklist: ten checks before every gig",
      excerpt:
        "The most common booth failure isn't the mixer or the players: it's your stick. Ten checkpoints, fifteen minutes, zero cold sweats at 1 a.m.",
      content: `Every club DJ has a USB stick story. The one that won't mount, the one carrying the wrong version of the set, the one left in the other bag. This checklist takes fifteen minutes, the day before each gig.

## Before exporting

**1. Analyse everything.** Every track added this week needs its beatgrid verified — a shifted grid gets paid for mid-mix.

**2. Check your cue points.** Your convention must be identical everywhere (e.g. A = intro, B = first drop, C = break, D = outro). In the booth at 2 a.m., that's your external memory.

**3. Hunt duplicates and wrong versions.** The radio edit popping up instead of the extended: classic and avoidable.

**4. Check levels.** Gain verified at home means a limiter that won't surprise you in the booth.

## At export time

**5. Two sticks, always.** The second is an EXACT copy of the first, updated the night before — not "last month's".

**6. Format properly.** FAT32 or exFAT depending on the venue's players; in doubt, FAT32 mounts everywhere.

**7. Eject correctly.** Corrupted exports almost always come from a stick yanked before writing finished.

## On the night

**8. Test the main stick on a player as soon as you arrive** — not when taking over.

**9. Keep the backup stick ON you**, not in the bag left at the cloakroom.

**10. After the gig, note what was missing.** The three tracks the room begged for that you didn't have: that's your digging list for the week.

Fifteen minutes of ritual against a night of stress: easy maths. Pros aren't the ones who never have failures — they're the ones whose failures nobody sees.`,
    },
  },
  {
    slug: "dj-et-audition-proteger-ses-oreilles",
    cover: "/uploads/blog/covers/audition.svg",
    category: "guides",
    publishedAt: daysAgo(15),
    title: "DJ et audition : protégez vos oreilles avant qu'il ne soit trop tard",
    excerpt:
      "Les acouphènes ne préviennent pas, et ils ne repartent pas. Niveaux réels en cabine, protections au bon moment, habitudes de pré-écoute : le guide santé que tout DJ devrait lire à 20 ans.",
    content: `C'est l'outil de travail le plus précieux d'un DJ, et le seul qu'on ne peut ni remplacer ni réparer : l'audition. Les dommages sont cumulatifs, indolores sur le moment, et définitifs. Voici l'essentiel, sans alarmisme ni déni.

## Les chiffres qui comptent

Le risque auditif dépend de deux facteurs : le niveau ET la durée. À titre d'ordre de grandeur, une exposition autour de 85 dB se tolère plusieurs heures ; chaque fois qu'on ajoute 3 dB, la durée « sûre » est divisée par deux. Une cabine de club tourne souvent entre 95 et 105 dB : à ces niveaux, on parle en dizaines de minutes, pas en heures. Un set de quatre heures sans protection, plusieurs fois par semaine, c'est mathématiquement une perte auditive en construction.

Le signal d'alerte classique : des sifflements ou une sensation de coton en sortant, qui disparaissent au matin. Cette récupération n'est PAS un retour à la normale — c'est de la fatigue auditive, et chaque épisode laisse des traces.

## Les bons réflexes en cabine

**Des protections moulées avec filtre.** Les bouchons en mousse écrasent les aigus et donnent l'impression de mixer sous l'eau. Les protections moulées à filtre plat (atténuation uniforme) baissent le volume sans dénaturer le son — c'est l'investissement santé le plus rentable d'une carrière de DJ.

**Le casque n'est pas un bouclier.** Monter le casque pour « passer au-dessus » des enceintes de cabine est le piège numéro un : vous additionnez deux sources fortes. Baissez plutôt le retour de cabine pendant la pré-écoute.

**Une oreille à la fois.** Pré-écouter d'une oreille en gardant l'autre sur la salle, au lieu du casque plaqué sur les deux oreilles à fort volume.

**Des pauses.** Dix minutes au calme toutes les deux heures de forte exposition font une vraie différence sur la fatigue auditive.

## Et en dehors des sets

Vos oreilles cumulent TOUTE la semaine : la production au casque, les transports avec les écouteurs, les concerts. Les jours sans date sont des jours de récupération — offrez-leur du silence.

Enfin, au premier sifflement persistant, consultez vite : certaines atteintes récentes se traitent, mais la fenêtre est courte. Les plus grands DJs qui ont perdu une partie de leur audition disent tous la même chose : « j'aurais aimé qu'on me le dise à 20 ans ». Voilà, c'est dit.`,
    en: {
      title: "DJs and hearing: protect your ears before it's too late",
      excerpt:
        "Tinnitus gives no warning, and it doesn't leave. Real booth levels, the right protection at the right time, monitoring habits: the health guide every DJ should read at 20.",
      content: `It's a DJ's most precious working tool, and the only one that can't be replaced or repaired: hearing. Damage is cumulative, painless in the moment, and permanent. Here's what matters, without alarmism or denial.

## The numbers that count

Hearing risk depends on two factors: level AND duration. As an order of magnitude, exposure around 85 dB is tolerable for several hours; every extra 3 dB halves the "safe" time. A club booth often runs between 95 and 105 dB: at those levels, you're counting tens of minutes, not hours. A four-hour set without protection, several times a week, is mathematically hearing loss under construction.

The classic warning sign: ringing or a cotton-wool feeling on the way out that fades by morning. That recovery is NOT a return to normal — it's auditory fatigue, and every episode leaves a mark.

## Booth habits that work

**Moulded earplugs with flat filters.** Foam plugs crush the highs and make you feel like you're mixing underwater. Moulded plugs with flat attenuation lower the volume without colouring the sound — the best health investment of a DJ career.

**Headphones are not a shield.** Cranking the headphones to "get above" the booth monitors is trap number one: you're stacking two loud sources. Lower the booth monitor during cueing instead.

**One ear at a time.** Cue with one ear while the other stays on the room, rather than both cups clamped at high volume.

**Breaks.** Ten quiet minutes every two hours of heavy exposure genuinely reduce auditory fatigue.

## Outside the sets

Your ears accumulate the WHOLE week: producing on headphones, commuting with earbuds, concerts. Days without gigs are recovery days — give them silence.

Finally, at the first persistent ringing, see a specialist quickly: some recent damage is treatable, but the window is short. The biggest DJs who lost part of their hearing all say the same thing: "I wish someone had told me at 20." There — it's been said.`,
    },
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const author = await User.findOne({ role: { $in: ["superadmin", "admin"] } })
    .sort({ role: -1 }) // superadmin avant admin
    .select("_id name");
  if (!author) {
    console.error("❌ Aucun admin/superadmin en base — exécutez d'abord superadmin:promote.");
    process.exit(1);
  }

  // ===== Nettoyage éditorial (décision propriétaire, DEC-079) =====
  // Les techniques de mix n'ont plus leur place au blog (→ DJ Academy).
  // Les articles existants concernés sont DÉPUBLIÉS (repassés en brouillon,
  // réversible dans l'admin — jamais supprimés), et leurs rubriques retirées.
  const techPattern = /techni|harmoni|camelot|mix\b/i;
  const techCats = await Category.find({
    $or: [{ nameFr: techPattern }, { nameEn: techPattern }, { slug: techPattern }],
  });
  if (techCats.length) {
    const ids = techCats.map((cat) => cat._id);
    const depub = await Article.updateMany(
      { category: { $in: ids }, status: "published" },
      { $set: { status: "draft" } }
    );
    await Category.deleteMany({ _id: { $in: ids } });
    console.log(
      `🧹 Techniques de mix retirées du blog : ${depub.modifiedCount} article(s) dépubliés (brouillon), ${techCats.length} rubrique(s) supprimée(s) : ${techCats.map((cat) => cat.nameFr).join(", ")}.`
    );
  }
  const looseTech = await Article.updateMany(
    { status: "published", title: /harmonique|camelot|technique de mix|enchaînement|beatmatch/i },
    { $set: { status: "draft" } }
  );
  if (looseTech.modifiedCount) {
    console.log(`🧹 ${looseTech.modifiedCount} article(s) technique hors rubrique dépubliés (brouillon).`);
  }

  const catBySlug = {};
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true, new: true }
    );
    catBySlug[cat.slug] = doc._id;
  }

  let created = 0;
  for (const art of ARTICLES) {
    const result = await Article.updateOne(
      { slug: art.slug },
      {
        // Le seed rafraîchit ses propres articles (contenu, cover, rubrique).
        $set: {
          title: art.title,
          excerpt: art.excerpt,
          content: art.content,
          coverImage: art.cover,
          isFeatured: Boolean(art.featured),
          category: catBySlug[art.category],
          language: "fr",
          status: "published",
          translations: { en: { ...art.en, translatedAt: new Date() } },
        },
        $setOnInsert: {
          slug: art.slug,
          author: author._id,
          publishedAt: art.publishedAt,
        },
      },
      { upsert: true }
    );
    if (result.upsertedCount) created += 1;
  }

  console.log(
    `✅ Blog : ${created} article(s) créés (existants préservés), ${CATEGORIES.length} catégories, auteur : ${author.name}.`
  );
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
