import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { depuisCode, Joindre, lien, paires, publiee, simple, useAnnuaire, useFeuille } from "./Associations";

/* ------------------------------------------------------------------ *
 *  VOTRE GOOGLE SHEETS, onglet « FAQ »
 *  Fichier > Partager > Publier sur le Web > choisir l’onglet > CSV.
 *  Tant que le lien est vide, la page utilise les questions ci-dessous.
 *  Elles servent aussi de secours si Google ne répond pas.
 * ------------------------------------------------------------------ */
const SHEET_FAQ = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTAz2NfVvaU2vvTJlbo-056LpVMv825Q2-rSWbdwfxhZ8hZPDJT47XGhz5gktQJlneccdz_anN4Lq3w/pub?gid=1720602075&single=true&output=csv";

// Questions affichées sur l’accueil. Dans le Google Sheets : colonne « Accueil », 1, 2, 3…
const ACCUEIL = [
  "Que veut dire LGBT, ou LGBTQIA+ ?",
  "Je me pose des questions sur moi, à qui en parler ?",
  "Mon enfant vient de me l’annoncer, comment réagir ?",
  "Est-ce une maladie ?",
  "Suis-je obligé·e de faire mon coming-out ?",
  "Où me former à l’accueil des personnes LGBTQIA+ à La Réunion ?",
];

/* ------------------------------------------------------------------ *
 *  SOURCES
 *  - Un nombre = une page du « Guide de transition à La Réunion »
 *    (Dr Lilou Pedrazzoli et Mx Loy Séry, première version, 2026).
 *  - Un mot = une des sources ci-dessous (questions générales, que le
 *    guide ne traite pas).
 * ------------------------------------------------------------------ */
const GUIDE = "https://cryptpad.fr/drive/#/2/drive/view/6sLIS3wTGRx7WSy8G6tKZasc6v4b2z0t3-jpAZKPJZI/";

const SOURCES = {
  lexique: ["Lexique SOS homophobie", "https://cnm.fr/wp-content/uploads/2024/06/Lexique-LGBT_web-ministere-sos-homophobie-1.pdf"],
  sante: ["Santé.fr", "https://www.sante.fr/la-sante-mentale-des-lgbt"],
  lignes: ["Santé.fr, lignes d’écoute", "https://www.sante.fr/trouver-aide-sante-mentale/selon-votre-profil/lignes-ecoute"],
  contact: ["Brochure parents, association Contact", "https://www.asso-contact.org/sites/default/files/asso/00/brochures/brochure_parents_2023.pdf"],
  unicef: ["UNICEF", "https://www.unicef.org/fr/blog/comment-veiller-en-tant-que-parents-a-la-sante-mentale-des-enfants-lgbtq"],
  ecole: ["Service-Public.fr", "https://www.service-public.gouv.fr/particuliers/actualites/A17444"],
  justice: ["Justice.fr", "https://www.justice.fr/fiche/homophobie-vos-droits-tant-victime"],
  dates: ["Info.gouv.fr", "https://www.info.gouv.fr/actualite/journee-mondiale-de-lutte-contre-lhomophobie-la-transphobie-et-la-biphobie"],
  conversion: ["Vie-publique.fr", "https://www.vie-publique.fr/loi/281790-proposition-de-loi-interdiction-therapies-de-conversion-lgbt"],
  pma: ["Ministère de la Justice", "https://www.justice.gouv.fr/node/17031"],
  filiation: ["Justice.fr", "https://www.justice.fr/fiche/reconnaissance-conjointe-enfant-couple-femmes"],
  adoption: ["Notaires de France", "https://www.notaires.fr/fr/couple-famille/adoption/les-conditions-dadoption-en-france"],
  sang: ["Info.gouv.fr", "https://www.info.gouv.fr/don-du-sang-suppression-du-critere-d-orientation-sexuelle"],
  refuge: ["JeVeuxAider.gouv.fr", "https://www.jeveuxaider.gouv.fr/organisations/32327-fondation-le-refuge"],
  marche: ["Hans Lucas, marche 2026", "https://hanslucas.com/ovinot/photo/98899"],
  marcheSud: ["Hans Lucas, marche de Saint-Pierre", "https://hanslucas.com/ovinot/photo/67434"],
  marcheTampon: ["974.live", "https://974.live/actualites/marche-visibilites-lgbtqia-tampon-premiere-juillet-2026"],
  marche2021: ["Outremers 360", "https://outremers360.com/bassin-indien-appli/une-premiere-marche-historique-des-visibilites-se-tiendra-ce-dimanche-a-la-reunion"],
};

/* ------------------------------------------------------------------ *
 *  QUESTIONS
 *  Format : [question, réponse, [sources], "mots-clés", [[lien, url]]]
 *  Dans une réponse : une ligne = un paragraphe, « - » = une puce.
 *  Les mots-clés servent à la recherche. Les liens sont facultatifs.
 * ------------------------------------------------------------------ */
const FAQ = {
  "LGBTQIA+ : les bases": {
    "Comprendre les mots": [
      ["Que veut dire LGBT, ou LGBTQIA+ ?",`Chaque lettre désigne une orientation ou une identité :
- L : lesbienne
- G : gay
- B : bi
- T : trans
- Q : queer
- I : intersexe
- A : asexuel·le
- + : toutes les autres orientations et identités minoritaires`, ["sante", "lexique"], "lgbt lgbtq sigle signification définition lettres acronyme communauté"],
      ["Que veut dire lesbienne ?", "Une femme attirée par des femmes, sentimentalement, physiquement ou les deux.", ["sante", "lexique"], "homosexuelle femme définition homo"],
      ["Que veut dire gay ?", "Un homme attiré par des hommes, sentimentalement, physiquement ou les deux.", ["sante", "lexique"], "homosexuel homme définition homo"],
      ["Que veut dire bi ? Et pan ?", `Une personne bi est attirée par les femmes et par les hommes. Le mot peut aussi couvrir l’attirance pour toutes les identités de genre.
Une personne pan est attirée par des personnes sans que leur genre entre en compte.`, ["lexique"], "bisexuel bisexualité pansexuel pansexualité définition différence"],
      ["Que veut dire trans ?", "Trans est un adjectif. Il décrit une personne qui ne se reconnaît pas, ou pas entièrement, dans le genre qu’on lui a assigné à la naissance.", [8], "transgenre transidentité définition transsexuel"],
      ["Que veut dire cis ?", "C’est l’adjectif pour une personne qui se reconnaît dans le genre qu’on lui a assigné à la naissance.", [8], "cisgenre définition"],
      ["Que veut dire non-binaire ?", "Une personne dont le genre n’est ni strictement homme, ni strictement femme. Elle peut se sentir homme et femme, aucun des deux, ou une combinaison de ces options.", [8], "nonbinaire enby genre fluide iel définition"],
      ["Que veut dire queer ? Et kwir ?", `Une personne queer s’éloigne des normes de sexualité ou des normes binaires de genre. À l’origine, ce mot anglais était une insulte. Les personnes concernées se le sont réapproprié.
Kwir est la version créole du mot queer.`, [8, "lexique"], "créole définition insulte réunion"],
      ["Que veut dire intersexe ?", "Une personne née avec des caractéristiques sexuelles (organes, hormones, chromosomes) qui ne correspondent pas aux définitions classiques du masculin ou du féminin.", ["sante", "lexique"], "intersexuation hermaphrodite définition"],
      ["Que veut dire asexuel·le ?", "Une personne qui ressent peu ou pas d’attirance sexuelle. Elle peut tout à fait ressentir une attirance sentimentale.", ["sante", "lexique"], "asexualité ace désir définition"],
      ["Quelle différence entre orientation sexuelle et identité de genre ?", `L’orientation sexuelle dit par qui on est attiré·e.
L’identité de genre dit qui on est : homme, femme, les deux, ni l’un ni l’autre. Elle peut correspondre ou non au genre assigné à la naissance.`, ["lexique"], "homosexuel trans confondre différence sexualité"],
      ["Qu’est-ce que l’expression de genre ?", "La façon dont une personne exprime son genre. C’est ce qui est visible.", [11], "apparence look vêtements définition masculin féminin"],
      ["Que veut dire « en questionnement » ?", "Se dit d’une personne qui se pose des questions ou qui explore son genre, sa sexualité, ou les deux.", [8], "questioning doute savoir si je suis gay lesbienne bi trans"],
      ["Je me pose des questions sur moi, à qui en parler ?", `- Aux Centres LGBTQIA+ Nord et Sud, où des personnes sont formées à l’écoute
- À Contact, au 0 805 69 64 64 : cette ligne s’adresse aux personnes qui s’interrogent sur leur orientation ou leur genre, et à leurs proches
- À Leia est là, au 0 800 004 134
- À Fil santé jeunes, au 0 800 235 236, si vous avez entre 12 et 25 ans`, [13, "lignes"], "savoir si je suis gay lesbienne bi trans doute perdu questionnement homo"],
      ["Est-ce un choix d’être LGBTQIA+ ?", "Non. On ne choisit ni son orientation sexuelle ni son identité de genre. On choisit seulement d’en parler ou non, et de la vivre ouvertement ou non.", ["contact"], "choisir devenir cause pourquoi naître"],
      ["Est-ce une maladie ?", "Non. L’Organisation mondiale de la santé a retiré l’homosexualité de la liste des maladies mentales le 17 mai 1990. La transidentité n’est pas non plus une pathologie mentale.", ["dates", 51], "maladie mentale guérir soigner trouble psychiatrie normal oms"],
      ["Est-ce une mode ?", `Non. L’association Contact le rappelle : ni une personne, ni les médias, ni les réseaux sociaux ne rendent LGBTQIA+. Les personnes concernées sont plus visibles, pas plus nombreuses.
Pour le guide de transition, un·e psy qui parle de la transidentité comme d’une « mode » ou d’une « contagion sociale » montre qu’il ou elle connaît mal le sujet.`, ["contact", 51], "influence réseaux sociaux tiktok phase contagion passager"],
      ["Qu’est-ce que le genre assigné à la naissance ?", "Le genre qu’on attribue à une personne quand elle naît. Les personnes cis s’y reconnaissent. Les personnes trans ne s’y reconnaissent pas, ou pas entièrement.", [8], "sexe biologique afab amab définition"],
      ["Qu’est-ce que le langage inclusif ?", `C’est utiliser des mots qui ne supposent pas le genre des gens :
- parent, famille, adelphe, dada
- partenaire de…
- professionnel·le de… au lieu d’un métier genré
- « ça me fait plaisir » au lieu de « je suis content » ou « contente »`, [7], "neutre écriture inclusive mots iel pronom adelphe"],
    ],
    "Coming-out": [
      ["Qu’est-ce que le coming-out ?", "C’est informer les personnes de son choix de sa transidentité, de son identité de genre ou de sa sexualité. On peut le voir comme le fait de donner aux gens les outils pour vous connaître et vous soutenir.", [8, 9], "annoncer dire révéler définition gay lesbienne trans"],
      ["Qu’est-ce que le coming-in ?", "C’est le moment où l’on se rend compte de sa transidentité, où l’on en prend conscience et où on se le dit à soi.", [8], "définition conscience accepter soi"],
      ["Suis-je obligé·e de faire mon coming-out ?", "Non. Cela se fait pour soi, dans l’ordre, au moment et de la manière de votre choix. Vous n’avez pas à le dire à tout le monde.", [9], "obligation annoncer famille dire secret cacher"],
      ["Quelles questions me poser avant ?", `- Par qui je souhaite commencer ?
- Est-ce que j’en ai l’envie et l’énergie ?
- Quand, comment et où ?
- Est-ce que je veux qu’un·e proche le fasse pour moi ou avec moi ?`, [9], "préparer coming-out annoncer parents conseils"],
      ["Comment savoir si je suis en sécurité pour le faire ?", `Demandez-vous :
- Est-ce que je me sens de le faire seul·e ou en face-à-face ?
- Est-ce que je sais qui appeler si ça se passe mal ?
- Est-ce que je dépends de cette personne pour l’argent, le logement ou les transports ?
Parfois, ne pas le faire est aussi une question de sécurité.`, [9, 10], "danger peur mis à la porte dépendre logement risque"],
      ["À qui le dire en premier ?", "À une personne ouverte sur ces sujets et avec qui vous êtes à l’aise : un·e ami·e, quelqu’un de votre famille, un·e partenaire, des membres d’une association LGBTQIA+. Cette personne pourra ensuite vous accompagner pour des annonces plus difficiles.", [10], "premier coming-out commencer ami"],
      ["J’hésite, comment décider ?", `- Faites un tableau des avantages et des inconvénients
- Parlez-en avec des personnes de confiance
- Listez vos inquiétudes et cherchez tranquillement des solutions
- Évaluez votre sécurité`, [10], "peur doute coming-out hésiter"],
      ["Comment me faire aider pour l’annoncer ?", "Une personne de confiance peut tâter le terrain, être présente, vous appeler ou prévoir une activité avec vous après, ou même faire passer l’information. Vous pouvez aussi vous rapprocher d’une association ou prendre rendez-vous avec un·e psychologue.", [10], "soutien accompagner coming-out parents"],
      ["Que faire si ça se passe mal ?", `Ce n’est pas de votre faute. On ne peut pas toujours prévoir les réactions, bonnes ou mauvaises.
Ne restez pas seul·e : les Centres LGBTQIA+ Nord et Sud peuvent vous écouter et vous orienter. En cas de danger immédiat, appelez le 17 ou le 112, ou envoyez un SMS au 114.`, [10, 22, "dates"], "rejet mauvaise réaction parents virer violence crise urgence"],
      ["Faire son coming-out, est-ce que ça fait du bien ?", "Il peut être bénéfique à long terme, mais il comporte aussi des risques, comme une rupture familiale ou du harcèlement. Il faut donc y réfléchir au cas par cas.", ["sante"], "avantages risques bienfaits regretter"],
      ["Mes parents m’ont mis·e à la porte, où aller ?", `La Fondation Le Refuge accompagne et héberge des jeunes LGBT+ rejetés par leur famille. Sa ligne, au 06 31 59 69 50, répond aux appels et aux SMS tous les jours.
Si vous êtes mineur·e, appelez le 119, gratuit, jour et nuit. L’appel n’apparaît pas sur la facture de téléphone.
À La Réunion, contactez aussi le Centre LGBTQIA+ le plus proche.`, ["refuge", "lignes", 82], "viré expulsé dehors logement hébergement famille rejet jeune fugue"],
      ["Qu’est-ce que l’outing ?", "C’est révéler l’orientation ou l’identité de genre d’une personne sans son accord. C’est une atteinte à la vie privée, punie par la loi.", [8, "lexique"], "outer secret dévoiler balancer consentement"],
      ["Où trouver des conseils pour préparer mon coming-out ?", "Le guide propose deux articles en ligne. Vous pouvez aussi en parler de vive voix avec des personnes concernées, dans les associations de La Réunion.", [9], "ressources aide préparer", [["Les clés pour un coming-out réussi", "https://lgbtrpcv.org/les-7-cles-essentielles-pour-preparer-son-coming-out/"], ["Comment faire son coming-out", "https://fr.wikihow.com/faire-son-coming-out"]]],
    ],
    "Mon enfant est LGBTQIA+": [
      ["Mon enfant vient de me l’annoncer, comment réagir ?", `- Prenez le temps qu’il vous faut
- Restez ouvert·e, montrez-lui que vous êtes une personne à qui il peut parler sans danger
- Ne lui mettez pas de pression et n’imposez pas de calendrier
- Écoutez ce qu’il vit et ce dont il a besoin`, ["contact", "unicef"], "fils fille gay lesbienne bi trans homosexuel parent que faire coming-out ado"],
      ["Que faut-il éviter de dire ?", `- Des paroles que vous pourriez regretter plus tard
- Que c’est « une phase », que « ça va passer » ou qu’il faut se faire soigner : cela peut être vécu comme un rejet et aggraver sa détresse
Évitez aussi de vous disputer à ce sujet devant lui.`, ["contact", "unicef"], "erreur parole blesser fils fille phase passer"],
      ["Est-ce ma faute ?", "Non. Les parents n’en sont pas responsables. Contact conseille aussi de ne pas chercher de cause : on n’en connaît pas, et cette recherche peut freiner l’acceptation.", ["contact"], "culpabilité éducation raté cause pourquoi parent responsable"],
      ["Est-ce que quelqu’un l’a influencé ?", "Non. Ni une personne, ni les médias, ni les réseaux sociaux n’en sont la cause.", ["contact"], "influence ami réseaux sociaux tiktok mode"],
      ["Est-ce que ça va lui passer ?", "Dans la plupart des cas, non. L’orientation ou l’identité peut évoluer au cours d’une vie, mais présenter cela comme une simple phase peut le blesser.", ["contact", "unicef"], "phase adolescence passager changer"],
      ["Faut-il le faire soigner ou l’emmener voir un psy ?", `Il n’y a rien à soigner : ce n’est ni une maladie ni un trouble mental. Les pratiques qui cherchent à changer l’orientation ou l’identité de genre sont interdites en France depuis 2022.
Un·e psychologue peut en revanche l’aider s’il traverse des difficultés, qu’elles aient ou non un lien avec ce sujet.`, ["contact", "conversion", 66], "guérir thérapie conversion psychologue normal"],
      ["J’ai du mal à l’accepter, est-ce normal ?", `Contact est une association où d’autres parents sont passés par là. Elle conseille de vous donner du temps. Demandez-vous aussi, comme le propose l’UNICEF, si votre gêne vient de l’inquiétude pour votre enfant ou d’un malaise personnel.
Vous pouvez en parler gratuitement et confidentiellement au 0 805 69 64 64.`, ["contact", "unicef"], "accepter choc colère déçu honte parent difficile"],
      ["Je crois que mon enfant est LGBTQIA+, dois-je lui en parler ?", "Ne le forcez pas à le dire. Créez plutôt à la maison une ambiance accueillante, sans propos homophobes ni transphobes, pour qu’il se sente libre de venir vers vous.", ["contact"], "doute soupçon demander fils fille gay lesbienne trans"],
      ["Puis-je l’annoncer au reste de la famille ?", "Seulement s’il est d’accord. C’est à lui de décider à qui, quand et comment le dire. Le révéler sans son accord, c’est de l’outing.", ["contact", 8], "dire grands-parents famille outing secret"],
      ["L’autre parent réagit mal, que faire ?", "Laissez-lui du temps : sa réaction peut être différente de la vôtre. Ne lui imposez pas votre point de vue et évitez les conflits devant l’enfant.", ["contact"], "conjoint mari femme père mère dispute couple"],
      ["Aurai-je un jour des petits-enfants ?", "C’est possible. Les couples de même sexe peuvent avoir des enfants. Avoir ou non des enfants reste un choix personnel, comme pour tout le monde.", ["contact"], "enfants avenir descendance famille"],
      ["Comment l’aider au quotidien ?", `- Parler avec lui et l’écouter
- S’informer sur ce que vivent les jeunes LGBTQIA+
- Rencontrer d’autres parents concernés
- Le défendre à l’école, en famille et en public, pour qu’il voie que vous l’acceptez
- S’il est trans, utiliser le prénom et les pronoms qu’il a choisis`, ["unicef", "contact"], "soutenir accompagner aider fils fille parent"],
      ["Mon enfant est harcelé à l’école, que faire ?", `Contactez la direction de l’établissement et expliquez la situation. Vous pouvez aussi appeler le 3018, le numéro national pour les victimes de harcèlement, gratuit et ouvert tous les jours de 9 h à 23 h.
Si le harcèlement continue, l’établissement peut faire appel à une équipe départementale.`, ["ecole", "lignes"], "harcèlement collège lycée moquerie insulte cyberharcèlement 3018"],
      ["Mon enfant va mal, vers qui me tourner ?", `Si vous craignez pour sa vie, appelez le 3114, gratuit, jour et nuit. En cas d’urgence, appelez le 112.
À La Réunion, le CAPAS de Saint-Pierre suit la santé mentale des 14-21 ans (02 62 35 02 16). Les Maisons des Ados Nord et Ouest et les CMPEA reçoivent aussi gratuitement.`, ["lignes", 67, 83], "dépression suicide mal-être ado détresse urgence psychologue"],
      ["Mon enfant est trans, par quoi commencer ?", `Utiliser le prénom et les pronoms qu’il a choisis est une façon importante de le soutenir. C’est lui qui décide des étapes, et aucune n’est obligatoire. Vous pouvez lui poser des questions.
Le thème « Mineur·es trans » détaille ce qui demande votre accord.`, ["contact", 3], "transgenre fils fille parent transition prénom pronoms"],
      ["Où rencontrer d’autres parents ou être écouté·e ?", `- Les Centres LGBTQIA+ Nord et Sud, à La Réunion, qui accueillent aussi les proches
- L’association Contact, au 0 805 69 64 64
- TransParents et Nos Enfants Trans, à distance, si votre enfant est trans`, [13, 63, "contact"], "groupe de parole association parents soutien père mère", [["TransParents", "https://transparents.info/"], ["Nos Enfants Trans", "https://nosenfantstrans.fr/"], ["Contact", "https://www.asso-contact.org"]]],
      ["Que lire quand on est parent ?", "La brochure de l’association Contact répond aux questions les plus fréquentes sur l’homosexualité, la bisexualité et la transidentité. Si votre enfant est trans, un livret écrit par des parents d’enfants trans existe aussi.", ["contact", 13, 63], "livre brochure guide ressources père mère", [["Brochure de Contact", "https://www.asso-contact.org/sites/default/files/asso/00/brochures/brochure_parents_2023.pdf"], ["10 idées reçues sur la transidentité", "https://wikitrans.co/wp-content/uploads/2019/08/10-Id%C3%A9es-re%C3%A7ues-sur-la-transidentit%C3%A9.pdf"], ["Livret pour les parents", "https://www.dropbox.com/scl/fi/on11bw5frcxdpo23hezzh/LivretGTParentsCompressSite.pdf?rlkey=27geko8ylcg7126huvw79umtp&e=1"]]],
    ],
    "Droits, couple et famille": [
      ["Deux personnes du même sexe peuvent-elles se marier ?", "Oui, depuis la loi du 17 mai 2013. Le PACS et le concubinage leur sont ouverts depuis 1999.", ["dates"], "mariage gay lesbien pacs couple homosexuel mairie"],
      ["Un couple de même sexe peut-il adopter ?", "Oui. L’adoption à deux est ouverte de la même façon aux couples de même sexe et de sexes différents. Longtemps réservée aux couples mariés, elle a été élargie en février 2022.", ["adoption"], "adoption enfant homoparentalité gay lesbienne"],
      ["Un couple de femmes peut-il faire une PMA ?", `Oui. La PMA est ouverte aux couples de femmes et aux femmes seules depuis la loi du 2 août 2021.
Avant la conception, le couple doit faire une reconnaissance conjointe anticipée chez un notaire. Elle concerne les couples mariés, pacsés ou en union libre.`, ["pma", "filiation"], "bébé lesbienne insémination don de sperme enfant filiation notaire"],
      ["La GPA est-elle autorisée ?", "Non, la gestation pour autrui est interdite en France à ce jour.", [73], "mère porteuse gay enfant"],
      ["Et la méthode ROPA ?", "Elle consiste à utiliser les ovocytes d’une personne pendant que l’autre porte la grossesse. Elle est interdite en France à ce jour.", [73], "ovocyte couple femmes pma"],
      ["Un homme gay ou bi peut-il donner son sang ?", "Oui. Depuis le 16 mars 2022, le questionnaire ne parle plus d’orientation sexuelle. Il faut en revanche signaler un traitement préventif contre le VIH, pris avant ou après une exposition.", ["sang"], "don du sang homosexuel efs prep"],
      ["Les « thérapies de conversion » sont-elles interdites ?", "Oui. La loi du 31 janvier 2022 punit les pratiques qui cherchent à modifier l’orientation sexuelle ou l’identité de genre d’une personne.", ["conversion"], "guérir exorcisme religion prière soigner homosexualité conversion"],
      ["Que se passe-t-il le 17 mai ?", "C’est la journée mondiale de lutte contre l’homophobie, la transphobie et la biphobie. Le 17 mai 1990, l’Organisation mondiale de la santé retirait l’homosexualité de la liste des maladies mentales.", ["dates"], "idahot journée mondiale date"],
      ["Quelles sont les grandes dates des droits LGBT+ en France ?", `- 1791 : les relations homosexuelles ne sont plus un crime
- 1985 : protection contre les discriminations liées à l’orientation sexuelle
- 1999 : PACS et concubinage
- 2004 : les insultes homophobes sont punies par la loi
- 2010 : la transidentité n’est plus considérée comme une pathologie mentale
- 2013 : mariage
- 2021 : PMA pour les couples de femmes
- 2022 : interdiction des thérapies de conversion`, ["dates"], "histoire loi lutte dates droits"],
    ],
    "Discriminations et violences": [
      ["Je suis en danger, qui appeler ?", `- 17 : police ou gendarmerie
- 112 : urgences
- 114 : par SMS, si vous êtes sourd·e ou malentendant·e
- 119 : enfant en danger, jour et nuit
- 3919 : violences faites aux femmes, jour et nuit`, ["dates", "lignes"], "urgence agression violence police danger battu frappé"],
      ["Que dit la loi ?", `L’orientation sexuelle et l’identité de genre sont protégées. Sont punis :
- la discrimination, c’est-à-dire un traitement défavorable
- l’injure et la diffamation
- l’incitation à la haine, à la violence ou à la discrimination
- les violences
Le caractère homophobe ou transphobe d’un crime ou d’un délit peut aggraver la peine.`, ["justice", 84], "homophobie transphobie lgbtphobie infraction délit sanction peine"],
      ["J’ai été insulté·e ou agressé·e, comment porter plainte ?", `- Sur place, dans le commissariat ou la gendarmerie de votre choix : ils sont obligés d’enregistrer votre plainte
- Par courrier, au procureur de la République du tribunal judiciaire
L’avocat·e n’est pas obligatoire.`, ["justice"], "plainte police homophobie transphobie insulte agression frappé"],
      ["Combien de temps ai-je pour porter plainte ?", "En principe 6 ans après les faits. Pour une injure, une diffamation ou une incitation à la haine, le délai est de 1 an.", ["justice"], "délai prescription plainte"],
      ["Quelles preuves rassembler ?", `- Captures d’écran, SMS, mails
- Enregistrements audio ou vidéo
- Témoignages écrits avec l’identité complète des témoins
- Certificat médical
- Nom et coordonnées de l’auteur, si vous les avez
Datez tous vos documents.`, ["justice"], "preuve dossier témoin plainte capture"],
      ["Que faire contre la haine en ligne ?", "Signalez le contenu au réseau social pour qu’il soit retiré, et à Pharos, la plateforme de la police. Pour un jeune, le 3018 aide en cas de cyberharcèlement.", ["justice", "lignes"], "internet réseaux sociaux cyberharcèlement insulte facebook tiktok", [["Pharos", "https://www.internet-signalement.gouv.fr"]]],
      ["Je suis discriminé·e au travail, que faire ?", `Dans le privé, faites un signalement écrit à votre employeur : il doit mener une enquête. Dans le public, demandez la protection fonctionnelle.
Vous pouvez aussi appeler le 3928 ou saisir le Défenseur des droits, présent à La Réunion.`, ["justice", 84], "emploi patron collègue licenciement entreprise discrimination", [["Défenseur des droits 974", "https://www.defenseurdesdroits.fr/974-la-reunion"]]],
      ["Qui peut m’aider dans mes démarches ?", `- Le Défenseur des droits, au 3928 ou en ligne. Toute personne concernée ou témoin peut le contacter
- France Victimes, au 116 006 (hors Hexagone : +33 1 80 52 33 76)
- SOS homophobie, au 01 48 06 42 41
- Les Centres LGBTQIA+ Nord et Sud`, [84, 22, "lignes", "justice"], "aide association avocat homophobie transphobie écoute téléphone"],
      ["Je suis témoin, que puis-je faire ?", "Vous pouvez vous aussi alerter le Défenseur des droits. Votre témoignage écrit, avec votre identité complète, peut servir de preuve à la victime.", [84, "justice"], "témoin aider agression"],
      ["Existe-t-il des guides pour connaître mes droits ?", `- « Réagir face à la transphobie », de Chrysalide : santé, école, emploi, famille, voyages, agressions…
- « Guide des emmerdes 974 », pour les moins de 30 ans : contacts pour trouver un·e avocat·e, un point juridique ou une association
- Le livret de Nous Toutes 974, pour les victimes ou témoins de violences sexistes, sexuelles ou dans la famille. Sa partie LGBTQIA+ n’est pas à jour : pour cela, contactez plutôt les Centres Nord ou Sud`, [84], "droit juridique avocat guide livret", [["Réagir face à la transphobie", "https://chrysalide-asso.fr/wp-content/uploads/2021/04/Chrysalide-Guide9.pdf"], ["Guide des emmerdes 974", "https://siao974.re/wp-content/uploads/2025/12/2026_Web_GUIDE-DES-EMMERDES-1.pdf"], ["Livret Nous Toutes 974", "http://tinyurl.com/livreNT974"]]],
    ],
    "Associations à La Réunion": [
      ["Où se trouve le Centre LGBTQIA+ Nord ?", `11 allée des Jaspes, à Saint-Denis. Plusieurs associations y sont présentes :
- Pilon : contact@pilon.re
- Requeer : contact.requeer@gmail.com
- Timizé : timize.contact@gmail.com
- Kwir Mouvman : kwirmouvman@gmail.com`, [13, 82], "adresse contact saint-denis association centre lgbt téléphone", [["Pilon", "https://www.pilon.re/"], ["Requeer", "https://requeer.re/"], ["Timizé", "https://www.instagram.com/timize.asso/"], ["Kwir Mouvman", "https://kwirmouvman.assoconnect.com/page/3194407-qui-sommes-nous"]]],
      ["Où se trouve le Centre LGBTQIA+ Sud ?", `La Kaz Masikrok, 59 avenue Président Mitterrand, à Terre-Sainte.
Téléphone : 06 93 52 84 90
Mail : lakazmasikrok@gmail.com`, [13, 82], "adresse contact saint-pierre association centre lgbt téléphone kaz masikrok", [["Instagram de La Kaz Masikrok", "https://www.instagram.com/lakazmasikrok/"]]],
      ["Que peuvent m’apporter les Centres LGBTQIA+ ?", "Une écoute psychologique, un groupe de parole ou un accompagnement social peuvent vous être proposés. Les Centres peuvent aussi vous orienter. Ils accueillent les personnes concernées et leurs proches.", [13, 22], "aide service écoute accompagnement soutien"],
      ["Quels autres collectifs existent à La Réunion ?", `- Le TI (Trans Inclusive) Boy’s club
- Un corps une personnalité
- Kwir Zone
- La Matanterie Show (drag)
- La Collective Kwir
- Apéro Queer
- Le FAAR
- Nous Toutes 974 (collectif féministe)
- Le Planning familial 974, à Saint-Louis : 0 800 08 11 11`, [82, 83], "association liste collectif drag apéro féministe planning familial", [["TI Boy’s club", "https://www.instagram.com/letiboysclub/"], ["Un corps une personnalité", "https://www.instagram.com/uncorps_unpersonalite/"], ["Kwir Zone", "https://www.instagram.com/kwirzone/"], ["La Matanterie Show", "https://www.instagram.com/lamatanterie_show/"], ["Collective Kwir", "https://www.instagram.com/la_collective_kwir/"], ["Le FAAR", "https://lefaar.re/"], ["Planning familial 974", "https://www.planning-familial.org/fr/le-planning-familial-de-la-reunion-974"]]],
      ["Comment rencontrer d’autres personnes LGBTQIA+ ?", `En participant aux activités des associations, par exemple :
- Kwir Mouvman : danse en talons
- Pilon : volley le mardi soir à Sainte-Clotilde, camping, randonnée, pêche
- La Collective Kwir : randonnées, couchers de soleil à la plage, loisirs divers`, [65], "rencontre amis sortie loisirs sport activité seul isolé", [["Actions de Pilon", "https://pilon.re/Actions"], ["Collective Kwir", "https://www.instagram.com/la_collective_kwir/"]]],
      ["Y a-t-il une marche des fiertés à La Réunion ?", `Oui. Ici, on parle plutôt de marche des visibilités. La première a eu lieu à Saint-Denis en mai 2021, et la sixième le 17 mai 2026.
Le Sud a aussi la sienne. Elle a d’abord eu lieu à Saint-Pierre, puis au Tampon pour la première fois le 11 juillet 2026. Les prochaines dates sont sur la page Événements.`, ["marche", "marche2021", "marcheSud", "marcheTampon"], "pride gay pride marche des visibilités saint-denis saint-pierre tampon date manifestation"],
      ["Pourquoi dit-on « visibilités » et pas « fiertés » ?", "En 2021, les organisateurs de la première marche ont expliqué vouloir mettre la visibilité en premier et faire passer des messages. La fierté viendrait ensuite.", ["marche2021", "marche"], "pride marche nom fierté"],
      ["Quelles associations nationales peuvent m’aider ?", `Personnes trans : Fransgenre, OUTrans, Chrysalide.
Jeunes trans et familles : TransParents, Nos Enfants Trans, Trajectoires Jeunes Trans.
Pour tout le monde : SOS homophobie et Contact.`, [82, "lignes"], "france association nationale en ligne", [["Fransgenre", "https://www.fransgenre.fr/"], ["Chrysalide", "https://chrysalide-asso.fr/"], ["TransParents", "https://transparents.info/"], ["Nos Enfants Trans", "https://nosenfantstrans.fr/"], ["Trajectoires Jeunes Trans", "https://trajectoiresjeunestrans.fr/"], ["SOS homophobie", "https://www.sos-homophobie.org/dispositifs-ecoute"]]],
    ],
    "Je vais mal": [
      ["J’ai des idées suicidaires, qui appeler ?", `Le 3114. C’est gratuit et ouvert jour et nuit, tous les jours. Si vous êtes en danger immédiat, appelez le 112.
Vous n’avez pas à traverser ça seul·e.`, ["lignes"], "suicide mourir envie d’en finir détresse urgence 3114 mal"],
      ["Quelles lignes d’écoute s’adressent aux personnes LGBTQIA+ ?", `- SOS homophobie : 01 48 06 42 41
- Leia est là : 0 800 004 134
- Contact, aussi pour les proches : 0 805 69 64 64
- Le Refuge, pour les jeunes : 06 31 59 69 50
- Fil santé jeunes, 12-25 ans : 0 800 235 236
Les horaires sont sur Santé.fr. Pensez au décalage avec l’Hexagone.`, ["lignes"], "téléphone numéro écoute parler anonyme tchat"],
      ["Pourquoi les personnes LGBT+ vont-elles plus souvent mal ?", "Les études le relient au rejet, aux discriminations et à la précarité, pas au fait d’être LGBT+. On parle de « stress minoritaire » pour désigner ce stress répété.", ["sante"], "santé mentale dépression anxiété stress minoritaire"],
      ["Quand voir un·e psy ?", "Quand vous en ressentez le besoin, face à des difficultés, des inquiétudes ou des questionnements, liés ou non à votre orientation ou à votre genre.", [66], "psychologue psychiatre consulter thérapie"],
      ["Psychologue ou psychiatre, quelle différence ?", `Un·e psychiatre est médecin. Il ou elle peut poser un diagnostic et prescrire des médicaments, et la sécurité sociale rembourse le plus souvent.
Un·e psychologue accompagne, écoute et soutient, sans prescrire de médicaments.`, [66], "différence psy remboursement médicament", [["Comparatif de Service-Public.fr", "https://www.service-public.gouv.fr/particuliers/vosdroits/F34917"]]],
      ["Et un·e « thérapeute » ?", "Ce titre ne garantit ni formation ni expertise, contrairement à « psychologue » ou « psychiatre ». Pensez à demander les diplômes.", [66], "coach charlatan diplôme arnaque"],
      ["Où consulter gratuitement à La Réunion ?", `- Étudiant·e : CROUS, Santé Psy Étudiant, service de santé de l’université
- 14-21 ans : CAPAS et Maisons des Ados Nord et Ouest
- Adultes : CMP
- Enfants : CMPEA
Les délais sont longs dans les CMP et les CMPEA.`, [67], "gratuit psychologue argent étudiant jeune cmp", [["Santé Psy Étudiant", "https://santepsy.etudiant.gouv.fr/"], ["CROUS", "https://www.crous-reunionmayotte.fr/social-et-accompagnement/accompagnement-psychologique/"], ["Kaz’Ado Nord", "https://anmda.fr/fr/maison-des-adolescents-de-la-reunion-kazado-nord"], ["Kaz’Ado Ouest", "https://anmda.fr/fr/maison-des-adolescents-de-la-reunion-kazado-ouest"]]],
      ["J’ai vécu un traumatisme, qui peut m’aider ?", "L’Unité Psycho Trauma de La Réunion, au 0800 300 974. Vous pouvez aussi consulter des professionnel·les qui pratiquent l’EMDR (avec accréditation) ou les TCC.", [67], "trauma viol agression emdr tcc stress post-traumatique", [["Annuaire EMDR", "https://www.emdr-france.org/fr/annuaire-therapeutes-emdr"], ["Annuaire TCC", "https://www.aftcc.org/annuaire"]]],
      ["Je suis autiste ou neurodivergent·e, vers qui aller ?", `Vers des professionnel·les spécialisé·es dans l’autisme (TSA), adulte ou enfant. La psychanalyse n’est pas recommandée.
Pour un bilan, voyez un·e neuropsychologue, un·e psychiatre ou une structure spécialisée. Les groupes d’entraide mutuelle (GEM) permettent aussi de rencontrer des personnes qui fonctionnent comme vous.`, [67], "autisme tsa tdah neuropsychologue bilan gem", [["Annuaire du DAC La Réunion", "https://dac-lareunion.re/annuaire/?parcours=sante-mentale&pagination=1&sort-by=newest&view=card"]]],
      ["Qui peut remplir un dossier MDPH (RQTH, AAH) ?", "Un·e médecin : votre psychiatre ou votre médecin traitant. Vous pouvez y ajouter des courriers de psychologues.", [67], "handicap allocation aah rqth"],
    ],
  },

  "Transidentité et transition": {
    "Comprendre la transition": [
      ["Qu’est-ce qu’une transition ?", "L’ensemble des démarches qu’une personne trans peut effectuer pour exprimer au mieux son identité de genre. Elles peuvent être sociales, administratives ou médicales.", [3, 4], "définition parcours changer de genre trans"],
      ["Y a-t-il des étapes obligatoires ?", "Non. Les transitions sont aussi variées que les personnes et n’ont pas d’étapes prédéfinies. Aucun parcours n’est plus légitime qu’un autre.", [3], "ordre étape parcours légitime vrai trans"],
      ["Faut-il des hormones ou une opération pour être trans ?", "Non. Certaines personnes trans en souhaitent, d’autres non. Le but d’une transition médicale est de se sentir bien, pas de répondre à des attentes médicales ou sociales.", [26, 29], "obligatoire chirurgie traitement légitime opérer"],
      ["Par où commencer ?", `Il n’y a pas d’ordre imposé. Vous pouvez par exemple :
- tester un prénom, des pronoms ou une façon de vous habiller
- en parler à une personne de confiance
- contacter une association ou un Centre LGBTQIA+
- prendre un premier rendez-vous médical pour vous informer`, [3, 7, 9, 11, 53], "débuter commencer transition première étape trans"],
      ["Combien de temps dure une transition ?", "Cela dépend de chaque personne et de ce qu’elle souhaite. Il peut y avoir des périodes d’attente : avant les hormones, avant d’en parler à sa famille, avant le changement d’état civil ou avant une opération.", [3], "durée attente délai années"],
      ["Comment tenir pendant l’attente ?", "Ne restez pas seul·e ni dans le silence. Le soutien social est essentiel pour votre bien-être et votre santé mentale : proches ouverts à ces sujets, associations, psy trans-friendly, forum d’entraide. Jouer sur votre expression de genre peut aussi rendre l’attente moins difficile.", [3, 11], "soutien patience seul moral long"],
      ["Qu’est-ce qu’un deadname ?", "C’est le prénom de naissance d’une personne trans qui ne l’utilise plus. Pour certaines, il est plus facile de dire « deadname » que de prononcer l’ancien prénom.", [8], "ancien prénom morinom définition"],
      ["Que veut dire être « out » à quelqu’un ?", "Que cette personne sait que vous êtes trans.", [8], "définition savoir"],
      ["Que veut dire mégenrer ?", "Ne pas respecter le prénom, les pronoms ou la civilité choisis par une personne.", [51], "mauvais pronom erreur mégenrage respect"],
      ["Où trouver plus de définitions ?", "Dans le lexique de l’association OUTrans.", [8], "vocabulaire mots glossaire", [["Lexique OUTransien", "https://www.outrans.org/ressources/lexique-outransien/"]]],
      ["À qui s’adresse le Guide de transition à La Réunion ?", "Aux personnes trans de La Réunion, aux personnes en questionnement et aux professionnel·les qui travaillent avec elles. Il a été écrit par deux personnes concernées : Dr Lilou Pedrazzoli, médecin généraliste et membre de Timizé, et Mx Loy Séry, psychologue et membre de La Kaz Masikrok.", [2], "auteur guide source pdf télécharger", [["Lire le guide", GUIDE]]],
    ],
    "Prénom, pronoms et apparence": [
      ["Comment trouver les mots qui me vont ?", `Essayez et voyez comment vous vous sentez :
- changer de prénom ou garder celui de naissance
- utiliser madame, monsieur ou mix
- adapter vos pronoms : li, lu, elle, il, iel…
- adapter les mots pour parler de votre métier ou de vos relations
Employez ceux qui ont du sens pour vous et qui ne vous blessent pas.`, [7], "pronom prénom iel choisir transition sociale"],
      ["Comment tester un prénom sans faire de coming-out ?", "À La Réunion, beaucoup de gens sont connus par leur ti nom gaté. Vous pouvez en choisir un qui vous plaît et l’utiliser sans forcément tout expliquer.", [7], "surnom ti nom gaté pseudo discret"],
      ["Existe-t-il des mots neutres pour la famille ?", "Oui, par exemple « titou » pour tatie ou tonton, « adelphe » pour frère ou sœur, ou simplement « parent » et « famille ». Certaines personnes en inventent d’autres.", [7], "oncle tante frère soeur neutre non-binaire"],
      ["Comment changer mon apparence sans hormones ni chirurgie ?", `Vous pouvez explorer :
- les vêtements, la coiffure, la gestuelle
- le maquillage, qui peut féminiser ou masculiniser
- l’épilation (laser, cire, pince)
- une moustache ou une barbe synthétique
- le binder ou le trans tape, pour aplatir la poitrine
- le packer, pour créer une bosse dans le pantalon
- le tucking, pour cacher la forme du pénis
- des prothèses mammaires`, [12], "expression de genre look vêtements féminiser masculiniser passing"],
      ["Qu’est-ce qu’un binder ? Est-ce risqué ?", "C’est un vêtement qui aplatit la poitrine. Trop serré ou porté trop longtemps, il peut faire mal, laisser des traces et compliquer une future opération. Respectez les consignes de sécurité.", [11, 12], "binding poitrine tape comprimer danger douleur", [["Conseils sur le binding", "https://hackmd.io/@biyokea/conseils_astuces_binder"]]],
      ["Qu’est-ce que le tucking ? Est-ce risqué ?", "C’est une technique qui cache la forme du pénis sous les vêtements. Trop serré ou trop long, il peut faire mal et compliquer de futures opérations. Pratiqué régulièrement, il risque aussi de diminuer la qualité des spermatozoïdes.", [11, 12, 74], "cacher pénis sous-vêtements danger", [["Les bases du tucking", "https://partagenre.fransgenre.fr/ressources/les-bases-du-tucking"]]],
      ["Où acheter un binder ou des sous-vêtements de tucking ?", "Le guide renvoie vers deux listes de boutiques. Presque toutes livrent à La Réunion.", [11], "commander boutique achat livraison", [["Boutiques de binders", "https://partagenre.fransgenre.fr/ressources/boutiques-binder"], ["Boutiques de tucking", "https://partagenre.fransgenre.fr/ressources/boutiques-tucking"]]],
      ["Comment éviter d’être découvert·e chez moi ?", "Si vous vivez avec une personne qui ne sait pas que vous êtes trans, rangez vos articles avec soin ou faites-vous livrer ailleurs. Pensez aussi aux courriers : une autre civilité ou un autre prénom peut vous outer.", [11, 24], "outer discret cacher parents colis sécurité courrier"],
    ],
    "Proches d’une personne trans": [
      ["Mon proche est trans, comment le soutenir ?", "Le plus simple est de vous informer pour ne pas tout lui faire porter : répéter des explications peut être fatigant. Ces guides gratuits répondent aux questions des proches et donnent des pistes pour agir.", [13, 14], "ami conjoint famille aider allié soutien", [["Mon proche est trans, comment l’aider au mieux (5 pages)", "https://wikitrans.co/wp-content/uploads/2019/10/brochure-wikitrans-monprocheestrans-011.pdf"], ["Être un·e proche de personne trans (76 pages)", "https://chrysalide-asso.fr/wp-content/uploads/2021/12/Chrysalide-Guide10.pdf"], ["Proches et alliés, Wiki Trans", "https://wikitrans.co/hp-proches/"]]],
      ["Ma ou mon partenaire est trans, où trouver de l’aide ?", "Le guide de Chrysalide pour les proches contient une partie pour les conjoint·es, une pour les parents et une pour les ami·es. Les Centres LGBTQIA+ de La Réunion accueillent aussi les proches.", [13, 14], "couple conjoint mari femme copain copine", [["Être un·e proche de personne trans", "https://chrysalide-asso.fr/wp-content/uploads/2021/12/Chrysalide-Guide10.pdf"]]],
      ["Je n’y connais rien, que lire pour commencer ?", "« Comprendre les transidentités » s’adresse au grand public : questions fréquentes, quelques chiffres et pistes contre la transphobie.", [14], "débutant cis apprendre comprendre", [["Comprendre les transidentités (48 pages)", "https://www.dilcrah.gouv.fr/files/2024-01/GUIDE_COMPRENDRE-LES-TRANSIDENTITES-TRANSAT-NUMERIQUE-27-12-2021.pdf"]]],
      ["Où parler à quelqu’un en vrai ?", `- Centre LGBTQIA+ Nord : 11 allée des Jaspes, Saint-Denis
- Centre LGBTQIA+ Sud, La Kaz Masikrok : 59 avenue Président Mitterrand, Terre-Sainte
Vous y trouverez des personnes formées à l’accueil et à l’écoute des proches.`, [13], "écoute parler centre proches rencontrer"],
    ],
    "Mineur·es trans": [
      ["Que puis-je faire sans l’accord de mes parents ?", `- Utiliser un prénom à l’oral ou en ligne, vous habiller autrement
- Parler de votre transidentité à des personnes de confiance
- Rassembler des attestations pour un futur changement de prénom ou de mention de sexe
- Aller dans les associations et les CeGIDD
- Prendre rendez-vous avec des professionnel·les de santé pour vous renseigner
- Voir un·e psychologue ou un·e assistant·e sociale`, [62], "mineur ado moins de 18 ans autorisation parentale seul"],
      ["Que puis-je faire avec leur accord ?", `- Utiliser votre prénom et vos pronoms à l’école
- Demander un changement de prénom à l’état civil
- Prendre des bloqueurs d’hormones
- Demander une ALD
- Commencer une hormonothérapie, selon votre âge et l’avancée de votre puberté
- Travailler votre voix, faire une épilation laser
- Faire une mammectomie : c’est possible, mais il faut l’accord d’une réunion de médecins (RCP)`, [62], "mineur ado accord parental autorisation bloqueurs hormones opération"],
      ["Et si je suis mineur·e émancipé·e ?", "Vous pouvez changer de prénom à l’état civil sans accord parental. À l’école, vous faites votre demande vous-même, comme une personne majeure.", [18, 62], "émancipation mineur prénom"],
      ["Comment faire respecter mon prénom à l’école ?", `Si vos représentant·es légaux sont d’accord, une simple demande suffit.
S’ils ou elles hésitent, certaines associations proposent des échanges et des informations aux parents.
S’ils ou elles sont hostiles, ne restez pas seul·e : contactez une association ou un Centre LGBTQIA+.`, [18], "collège lycée élève prénom choisi mineur parents refus"],
      ["Mon enfant demande des bloqueurs de puberté, où m’informer ?", "Parlez-en avec un·e médecin. Le guide renvoie vers ces ressources, et vers une médiation santé en ligne proposée par Trajectoires Jeunes Trans.", [62, 63], "bloqueurs hormones puberté ado médecin parent", [["Wiki Trans, mineur·es", "https://wikitrans.co/ths/mineur/"], ["Contacter Trajectoires Jeunes Trans", "https://trajectoiresjeunestrans.fr/nous-contacter/"]]],
      ["Y a-t-il un groupe de parole pour les jeunes trans ?", "Oui, au CAPAS de Saint-Pierre, pour les 14-21 ans : 6 allée des Rameaux, 02 62 35 02 16, capas@chu-reunion.fr.", [63, 83], "groupe adolescent rencontrer jeune saint-pierre"],
      ["Quels guides lire quand on est mineur·e ou parent ?", "Il existe un guide court pour les mineur·es, un livret écrit par des parents d’enfants trans et un guide pour l’école.", [63], "livret ressource brochure parent ado", [["Guide de Fransgenre pour les mineur·es", "https://partagenre.fransgenre.fr/ressources/transition-minorite-france"], ["Livret pour les parents", "https://www.dropbox.com/scl/fi/on11bw5frcxdpo23hezzh/LivretGTParentsCompressSite.pdf?rlkey=27geko8ylcg7126huvw79umtp&e=1"], ["Accompagner les élèves trans à l’école", "https://chrysalide-asso.fr/wp-content/uploads/2023/01/Chrysalide-Guide11.pdf"]]],
      ["Quels sont mes droits ?", "Chrysalide les détaille, à l’école et de façon plus générale. Si vous êtes en danger ou maltraité·e, appelez le 119.", [17, 63], "droits mineur école loi", [["Droits des élèves trans", "https://chrysalide-asso.fr/droits-des-eleves-trans/"], ["Droits des mineur·es trans", "https://chrysalide-asso.fr/mineur-e-s/"]]],
    ],
    "École, université et travail": [
      ["Puis-je utiliser mon prénom choisi dans mes études ?", `Oui. Il peut figurer sur la carte étudiante, la carte de cantine, les listes d’appel ou les espaces numériques, mais pas sur les diplômes ni les relevés de notes.
Si vous êtes majeur·e, faites votre demande en personne ou par la messagerie en ligne, auprès du comité égalité ou du service des inscriptions.`, [17, 18], "université lycée fac étudiant prénom usage carte"],
      ["Je suis boursier·e, dois-je faire une autre demande ?", "Oui. Contactez séparément le CROUS et la Région.", [18], "bourse crous région étudiant prénom"],
      ["Qui peut m’aider à l’Université de La Réunion ?", "Le service égalité, sur les sites du Moufia et du Tampon.", [17], "fac étudiant moufia tampon référent", [["Service égalité", "https://www.univ-reunion.fr/vie-etudiante/egalite-des-chances/informations-pratiques-du-service-egalite/"]]],
      ["L’établissement refuse, que faire ?", "Joignez la fiche Service-Public sur les enfants trans à l’école : elle est utile si l’équipe pédagogique s’oppose. Vous pouvez aussi contacter le Défenseur des droits de La Réunion et les Centres LGBTQIA+.", [16, 17], "refus proviseur professeur école opposition", [["Fiche Service-Public", "https://www.service-public.gouv.fr/particuliers/actualites/A16189"], ["Défenseur des droits 974", "https://www.defenseurdesdroits.fr/974-la-reunion"]]],
      ["Et au travail ou dans une association ?", "Si la structure est LGBTQIA+ friendly et que vous vous y sentez à l’aise, demandez à changer l’affichage de votre prénom : site, e-mail, etc.", [17], "entreprise emploi collègue mail prénom employeur"],
      ["Je suis enseignant·e, comment accompagner un·e élève trans ?", "Le guide de Chrysalide s’adresse au personnel enseignant et encadrant. Il est très complet et explique aussi le rôle des parents et des institutions.", [14], "professeur école éducation élève accompagner", [["Accompagner les élèves trans à l’école", "https://chrysalide-asso.fr/wp-content/uploads/2023/01/Chrysalide-Guide11.pdf"]]],
    ],
    "Changer de civilité": [
      ["Puis-je changer de civilité sans changer d’état civil ?", "Oui. « Madame » et « Monsieur » sont des formules de politesse, sans lien avec le M ou le F de la carte d’identité.", [16], "madame monsieur mme mr sexe papiers"],
      ["Où puis-je le faire ?", "Partout : banque, impôts, ordonnances, assurance, contrat de stage, diplôme, tribunal, bourses… Selon le service, vous le modifiez vous-même ou vous le demandez sur place, par téléphone, par messagerie ou par courrier.", [16], "civilité banque impôts carte bancaire courrier"],
      ["Y a-t-il une option non-binaire ?", "Légalement, rien n’empêche de laisser la civilité vide ou d’écrire autre chose, comme « Mix », « Aucune » ou « Neutre ».", [16], "mx neutre nonbinaire case civilité"],
      ["On me refuse le changement de civilité, que faire ?", "Certains services ne connaissent pas les règles. Joignez à votre demande les décisions du Défenseur des droits.", [16], "refus banque service droit", [["Décision MLD-2014-058", "https://www.arcts.fr/docs/DDD_MLD-2014-058.pdf"], ["Décision MLD-2015-228", "https://www.arcts.fr/docs/DDD_MLD-2015-228.pdf"]]],
      ["Ma banque peut-elle utiliser mon prénom d’usage ?", "Le guide propose une ressource consacrée à la civilité et au prénom usuel à la banque, à joindre à votre demande.", [16], "carte bancaire rib prénom banque", [["Prénom usuel et banque", "https://xn--transposes-i7a.eu/parcours:documents:prenom-usuel-banque"]]],
      ["Les soignant·es doivent-ils respecter mon prénom ?", "La Haute Autorité de Santé recommande de respecter le prénom et les pronoms choisis.", [17], "médecin hôpital has prénom pronom respect", [["Fiche de la HAS", "https://www.has-sante.fr/upload/docs/application/pdf/2025-07/fiche_-_transidentite_prise_en_charge_de_ladulte_destinee_aux_medecins_generalistes.pdf"]]],
    ],
    "Changer de prénom et de mention de sexe": [
      ["Comment changer de prénom à l’état civil ?", `1. Rassemblez vos documents.
2. Déposez-les au service d’état civil de la mairie où vous êtes né·e ou de celle où vous habitez. Demandez un récépissé.
3. Attendez environ 3 semaines, puis appelez.
Il faut souvent prouver que vous utilisez déjà ce prénom.`, [17, 20, 21], "mairie prénom papiers carte d’identité démarche"],
      ["Comment changer la mention de sexe ?", `1. Rassemblez vos documents.
2. Déposez-les ou envoyez-les au tribunal judiciaire de Saint-Denis ou de Saint-Pierre.
3. Soit vous êtes convoqué·e à une audience de quelques minutes, sans public. Soit tout se fait par écrit et vous attendez la décision.
Le délai est variable.`, [20, 21], "genre sexe tribunal juge papiers m f carte identité"],
      ["Puis-je changer les deux en même temps ?", "Oui. Dans ce cas, faites une seule demande au tribunal judiciaire.", [20, 21], "prénom sexe ensemble tribunal"],
      ["Combien ça coûte ?", "Le changement de prénom en mairie est gratuit. Depuis mars 2026, saisir le tribunal pour la mention de sexe coûte 50 €.", [19], "prix tarif gratuit payer coût 50"],
      ["Quels documents fournir ?", `- La requête (mention de sexe) ou le formulaire (prénom)
- Un justificatif de domicile
- Votre pièce d’identité et celles de vos témoins
- Des témoignages : 3 à 5 suffisent
- Une copie intégrale originale de l’acte de naissance, et selon votre situation de l’acte de mariage ou du livret de famille
- D’autres documents à votre prénom ou civilité : abonnement, e-mail, carte étudiante, contrat, achats`, [19], "dossier pièces justificatif témoin attestation preuve", [["Administrans", "https://administrans.fr/"], ["Modèle de témoignage", "https://wikitrans.co/2019/01/18/modele-de-lettre-de-temoignage-dun-proche-du-changement-de-prenom-dune-personne-trans/"], ["Formulaire de témoignage", "https://www.formulaires.service-public.gouv.fr/gf/cerfa_11527.do"]]],
      ["Faut-il un certificat médical ou une opération ?", `Non. La mairie, les juges et les procureurs n’ont pas le droit de demander des pièces médicales. La démarche est possible avant, après ou sans transition médicale.
Le guide conseille de ne pas en fournir : cela habitue les services à en attendre et complique les démarches des suivant·es. Joignez plutôt un rappel de la loi.`, [19, 20], "médecin hormones preuve obligatoire psychiatre stérilisation", [["Article 56 de la loi de 2016", "https://wikitrans.co/wp-content/uploads/2021/09/Piece_5_Article_56_loi_n_2016-1547_du_18-11-16.pdf"]]],
      ["Ai-je besoin d’un·e avocat·e ?", "Non, sauf si vous faites appel. Vous pouvez en demander un·e si cela vous rassure, avec l’aide juridictionnelle si vous y avez droit. Pour trouver un·e avocat·e trans-friendly, le guide conseille le bouche-à-oreille.", [20, 24], "avocat aide juridictionnelle justice prix", [["Aide juridictionnelle", "https://www.aidejuridictionnelle.justice.fr/"]]],
      ["Je suis réfugié·e, à qui m’adresser ?", "Au tribunal judiciaire de Paris. C’est aussi le cas si vous êtes apatride ou bénéficiaire de la protection subsidiaire.", [20], "asile étranger apatride protection subsidiaire tribunal"],
      ["Puis-je choisir n’importe quel prénom ?", `Oui, avec une réserve : les accents qui n’existent pas dans l’alphabet français sont refusés. Si vous voulez ajouter ou supprimer des prénoms, précisez-le.
Une circulaire de janvier 2026 critique les refus de prénoms épicènes, neutres ou non conformes au genre.`, [19, 20], "prénom neutre mixte orthographe accent épicène", [["Circulaire de 2026", "https://www.justice.gouv.fr/documentation/bulletin-officiel/circulaire-relative-mise-oeuvre-procedure-changement-prenom-personnes-transgenres"]]],
      ["Peut-on me refuser à cause de mon apparence ?", "La circulaire de janvier 2026 interdit de décider selon l’apparence ou la médicalisation de la personne. La transidentité est un motif légitime, reconnu par la loi, pour changer d’état civil.", [20], "passing look jugement refus discrimination"],
      ["Les refus sont-ils fréquents ?", "Pour la mention de sexe, ils sont très rares : 98 à 99 % des demandes sont acceptées en France depuis 2018 (il n’y a pas de chiffre propre à La Réunion). Pour le prénom en mairie, c’est plus arbitraire, car les agent·es sont peu formé·es.", [22], "refus taux acceptation chance"],
      ["La mairie a transmis mon dossier au procureur, est-ce un refus ?", "Non. C’est courant. Comptez environ 3 mois pour recevoir sa réponse.", [21, 22], "procureur république attente délai mairie"],
      ["Le procureur refuse mon prénom, que faire ?", "Vous pouvez faire une demande au tribunal, devant le ou la juge aux affaires familiales. La majorité de ces demandes sont acceptées. Faites-vous accompagner par le Centre LGBTQIA+ Nord ou Sud.", [21, 22], "refus rejet recours juge tribunal prénom"],
      ["Le changement de sexe à l’état civil a-t-il un effet sur la PMA ?", "Oui. Il peut compliquer l’accès à la PMA ou à vos gamètes conservés. Renseignez-vous avant de faire la demande. Le thème « Fertilité et parentalité » donne les détails.", [19, 74], "fertilité enfant pma gamètes sperme ovocytes conséquence"],
      ["Qui peut m’aider à monter mon dossier ?", `- Administrans, un outil en ligne qui prépare vos démarches
- Fransgenre, qui tient des permanences en ligne
- Le service transidentité de l’Assurance maladie, au 08 06 06 01 06 (gratuit)
- Les Centres LGBTQIA+ Nord et Sud`, [19, 22], "aide accompagnement dossier association", [["Administrans", "https://administrans.fr/"], ["Permanences de Fransgenre", "https://www.fransgenre.fr/events"]]],
    ],
    "Après le changement d’état civil": [
      ["Quels documents changent tout seuls ?", "L’acte de naissance. Le numéro de sécurité sociale change parfois automatiquement. Sinon, demandez la modification en ligne au répertoire de l’Insee, puis écrivez à la CGSS. Les services reliés à FranceConnect (impôts, CAF, France Travail…) suivent la mise à jour de l’Insee.", [23], "automatique insee sécurité sociale numéro impôts caf"],
      ["Quels documents dois-je faire changer moi-même ?", `- Pièces d’identité et carte électorale
- Carte vitale et carte de mutuelle
- Diplôme du bac : dec.bcg@ac-reunion.fr
- Journée défense et citoyenneté
- Carte grise (payant)
- Dossiers de santé
- Banque, opérateurs, etc.`, [23], "carte identité passeport vitale permis bac diplôme carte grise jdc", [["Courriers types, Administrans", "https://administrans.fr/mise-a-jour"], ["Demande à l’Insee", "https://www.service-public.gouv.fr/particuliers/vosdroits/R49454"]]],
      ["Et mon acte de mariage ou mon PACS ?", "La mise à jour se fait sur demande, avec l’accord de votre partenaire. Elle est parfois automatique si les actes et l’accord étaient dans votre dossier.", [23], "mariage pacs conjoint époux"],
      ["Et l’acte de naissance de mes enfants ?", "La mise à jour demande leur accord ou celui de leurs représentant·es légaux. Elle est parfois automatique si les actes et l’accord étaient dans votre dossier.", [23], "enfant parent acte naissance livret de famille"],
      ["Mes droits peuvent-ils être bloqués ?", `Oui, temporairement. Un changement de numéro de sécurité sociale peut bloquer votre compte Ameli ou des allocations de la CAF.
Avant, prévenez la CAF et téléchargez votre attestation de droits et vos documents importants.`, [24], "ameli caf allocation bloqué suspendu sécurité sociale"],
      ["Quels conseils pour ne pas m’épuiser ?", `- Faites les demandes selon votre énergie
- Gardez une copie de tout et ne donnez pas vos originaux : des dossiers se perdent
- Faites-vous aider par une association
- Pensez à votre sécurité : chaque demande est un coming-out à l’administration, et un courrier peut vous outer chez vous`, [24], "administration lenteur patience frustration courrier outer"],
    ],
    "Trouver un suivi médical": [
      ["Comment trouver un·e soignant·e trans-friendly ?", `- Par le bouche-à-oreille
- Par les centres de santé sexuelle et les associations
- Sur les sites BDD Trans et Fransgenre
Bientôt, les signataires d’une charte de bon accueil à La Réunion seront une piste de plus.`, [26, 65], "médecin généraliste endocrinologue gynécologue docteur liste annuaire", [["BDD Trans", "https://bddtrans.julialblnd.fr/"], ["Carte de Fransgenre", "https://www.fransgenre.fr/carte"], ["Charte 974", "https://www.planning-familial.org/fr/le-planning-familial-de-la-reunion-974/lgbtqi/charte-pour-une-prise-en-charge-bienveillante-des"]]],
      ["Mon médecin est-il obligé de suivre ma transition ?", "Le suivi de transition n’est pas proposé partout. Mieux vaut vous orienter vers quelqu’un qui en a l’habitude.", [26], "refus médecin traitant suivi"],
      ["Puis-je consulter à distance ?", "Parfois, en expliquant pourquoi : route du volcan, handicap, logement dans un écart, absence de véhicule, etc.", [26], "téléconsultation visio éloigné transport"],
      ["Dois-je dire à mes soignant·es que je suis trans ?", "Ce n’est pas toujours nécessaire. C’est recommandé avec un·e généraliste, gynécologue, endocrinologue ou urologue, pour avoir les soins et les dépistages adaptés.", [65], "médecin secret dire coming-out soignant"],
      ["L’Assurance maladie a-t-elle un service dédié ?", "Oui, au 08 06 06 01 06 (gratuit), de 8 h 30 à 12 h 30 et de 13 h 30 à 16 h 30, heure de Paris. Par mail : parcourstrans@assurance-maladie.fr.", [26], "sécurité sociale cpam cgss téléphone contact"],
      ["Que disent les recommandations officielles ?", "La Haute Autorité de Santé a publié en 2025 des recommandations pour l’accompagnement des adultes trans. Celles pour les mineur·es sont en cours de rédaction.", [26, 60], "has haute autorité de santé recommandation officiel", [["Recommandations de la HAS", "https://www.has-sante.fr/jcms/p_3636735/fr/transidentite-prise-en-charge-de-l-adulte"], ["Résumé grand public", "https://partagenre.fransgenre.fr/media/post_HAS_quest-ce_qui_change.pdf"]]],
      ["Je suis sous tutelle, qui décide de mes soins ?", "Vous. Même sous tutelle renforcée, vous restez décisionnaire et n’avez pas besoin de passer par un·e juge.", [29, 53], "tutelle curatelle juge majeur protégé"],
      ["Où trouver une brochure sur mon parcours ?", "Fransgenre propose deux brochures, une par type de parcours.", [26], "brochure pdf ftm mtf transfem transmasc", [["Transitions féminisantes", "https://partagenre.fransgenre.fr/media/les_transitions_feminisantes_fransgenre_v-2-3.pdf"], ["Transitions masculinisantes", "https://partagenre.fransgenre.fr/media/les_transitions_masculinisantes_fransgenre_v-2-2.pdf"]]],
    ],
    "ALD et remboursements": [
      ["Qu’est-ce que l’ALD 31 ?", "Une Affection Longue Durée qui permet parfois un meilleur remboursement des soins liés à la transidentité. Elle n’est ni obligatoire ni automatique. Son utilité dépend des soins que vous voulez et de votre mutuelle.", [27], "affection longue durée sécu définition remboursement", [["Prendre en charge sa transition", "https://partagenre.fransgenre.fr/media/Prendre_en_charge_sa_transition.pdf"]]],
      ["Comment obtenir l’ALD ?", `Demandez-la au médecin de votre choix : généraliste, psychiatre, gynécologue ou endocrinologue. La demande se fait en ligne sur Amelipro, avec une réponse rapide, ou par courrier.
Conseil : faites inscrire dans le plan de soins tout ce qui pourrait servir. Cela n’oblige à rien.`, [27], "demande médecin formulaire protocole de soins", [["Exemple, parcours masculinisant", "https://transidentite.com/medical/securitesociale/S3501_protocole_ald_ftm.pdf"], ["Exemple, parcours féminisant", "https://transidentite.com/medical/securitesociale/S3501_protocole_ald_mtf.pdf"]]],
      ["L’ALD a-t-elle des inconvénients ?", `- Pour un prêt ou certaines assurances, le questionnaire de santé sera plus approfondi
- Les professionnel·les de santé verront que vous avez une ALD, ce qui peut vous outer`, [27], "crédit emprunt assurance risque outing"],
      ["Qu’est-ce qui est remboursé à 100 % avec l’ALD ?", `- Consultations de médecins et d’orthophonistes
- Hormones et prises de sang
- Infirmier·e pour les injections, compresses, désinfectant, boîte à aiguilles
- Soins après une opération (kiné, infirmier·e)
- Congélation des spermatozoïdes ou des ovocytes
- Ambulance ou VSL si nécessaire
- Certaines chirurgies, et l’avion si l’opération a lieu hors de La Réunion, sous conditions`, [28], "prix coût gratuit pris en charge sécu"],
      ["Qu’est-ce qui reste à payer ?", `Partiellement remboursé : l’épilation laser chez un·e dermatologue et certaines chirurgies.
Non remboursé en ALD 31 : les psychologues, les seringues et aiguilles, les dépassements d’honoraires et les soins que la sécurité sociale ne prend pas en charge.`, [28], "reste à charge payer dépassement honoraires psychologue prix"],
    ],
    "Hormones : l’essentiel": [
      ["À quoi sert l’hormonothérapie ?", "Elle provoque une sorte de deuxième puberté. Les effets apparaissent peu à peu, varient d’une personne à l’autre et ne se choisissent pas toujours. Elle concerne les femmes trans, les hommes trans et les personnes non binaires qui le souhaitent.", [29], "ths traitement hormonal hormone effet puberté"],
      ["Qui peut prescrire des hormones ?", "Les généralistes, les gynécologues et les endocrinologues. Pour un·e endocrinologue, pensez au courrier d’adressage.", [29], "médecin ordonnance endocrinologue prescription"],
      ["Les hormones sont-elles obligatoires pour être opéré·e ?", "Non. Si on vous les impose pour accéder à une chirurgie, c’est contraire aux bonnes pratiques : changez de praticien·ne.", [29], "obligation chirurgie condition"],
      ["Vais-je me sentir différent·e au début ?", "C’est fréquent. L’humeur, la libido, le sommeil et l’alimentation peuvent changer. Cela se stabilise avec un dosage adapté.", [29], "humeur fatigue libido sommeil début traitement"],
      ["Les hormones aident-elles à se sentir mieux ?", "Le plus souvent, oui : elles s’accompagnent d’une baisse des symptômes anxieux et dépressifs.", [29], "bien-être moral dépression anxiété bénéfice"],
      ["Quels examens avant de commencer ?", `- Tension, taille et poids
- Prise de sang : globules rouges, reins, foie, glycémie, cholestérol et hormones
Un dépistage des IST est parfois proposé en même temps.`, [30, 39], "bilan prise de sang analyse examen avant"],
      ["Puis-je refuser un examen génital ou un caryotype ?", "Oui. L’examen des organes génitaux n’est pas nécessaire. Le caryotype n’est utile que si des signes font penser à une intersexuation.", [30, 39], "examen gynécologique refuser invasif chromosome"],
      ["Comment se passe le suivi ?", `Tous les 1 à 3 mois au début, puis tous les 6 à 12 mois, sauf en cas de changement de dose.
Le ou la médecin regarde vos prises de sang, votre tension, votre poids, votre moral et les effets du traitement.`, [30, 39], "rendez-vous fréquence contrôle prise de sang"],
      ["Existe-t-il une application pour suivre mon traitement ?", "Oui, TransMemo, gratuite, créée par l’association Chrysalide.", [30, 39], "appli rappel téléphone traitement", [["Télécharger TransMemo", "https://play.google.com/store/apps/details?id=com.chrysalide.transmemo"]]],
      ["Puis-je faire une pause ou arrêter ?", "Oui. Vous pouvez faire des pauses ou arrêter complètement, par exemple si un effet arrive trop vite ou si un effet secondaire vous gêne. Parlez-en avec votre médecin. Certains effets sont définitifs.", [32, 40, 45], "stopper arrêt détransition pause regret"],
      ["Quelle dose dois-je prendre ?", "C’est à définir avec votre médecin, selon vos prises de sang, les effets que vous souhaitez et votre tolérance. N’ajustez pas seul·e. Le guide donne des repères aux pages 36 pour l’œstrogène et 44 pour la testostérone, à relire ensemble.", [36, 44], "dosage quantité mg combien posologie"],
      ["Les hormones rendent-elles stérile ?", "Elles font baisser la fertilité, parfois jusqu’à l’infertilité. Mais ce n’est pas une contraception : une grossesse reste possible.", [29, 71, 72, 74], "fertilité enfant infertilité stérilité grossesse"],
    ],
    "Hormones féminisantes": [
      ["Quels traitements existent ?", `- L’œstrogène, point de départ classique. Il fait aussi baisser la testostérone et peut suffire
- L’anti-androgène, qui bloque la testostérone quand l’œstrogène ne suffit pas
- La progestérone, parfois, une fois la poitrine développée
- Le raloxifène, pour une féminisation sans pousse de la poitrine`, [31], "oestrogène estradiol progestérone bloqueur thsf femme trans"],
      ["Quels effets et en combien de temps ?", `Entre 1 et 3 mois :
- transpiration moins importante, odeur différente
- libido qui peut changer, érections moins fréquentes
- calvitie ralentie
Entre 3 et 6 mois :
- début de la pousse de la poitrine
- peau plus douce et plus fine
- hanches et fesses plus marquées, moins de ventre
- moins de muscle et de pilosité
- pénis et testicules plus petits`, [32], "effet délai poitrine seins peau graisse oestrogène femme trans"],
      ["Quels effets sont définitifs ?", "La pousse de la poitrine. La baisse de fertilité, la taille du pénis et des testicules, les érections et la libido peuvent ne pas revenir complètement. Les autres effets disparaissent à l’arrêt.", [32], "irréversible réversible arrêt seins permanent"],
      ["Qu’est-ce que l’œstrogène ne change pas ?", `- La voix
- La barbe, qui ne disparaît pas
- La pomme d’Adam
- Les os, comme la mâchoire
- Les cheveux déjà perdus. Une repousse est parfois possible, mais ce n’est pas garanti`, [31, 49], "limite voix barbe visage os cheveux"],
      ["Quels sont les effets secondaires possibles ?", `Fréquents : caillot dans les veines, hausse des enzymes du foie, prise de poids, hausse du cholestérol.
Peu fréquents : hypertension, hausse de la prolactine.
Possibles si vous avez des facteurs de risque : diabète de type 2, maladies cardiovasculaires.`, [33], "risque danger thrombose phlébite caillot foie poids oestrogène"],
      ["Y a-t-il des contre-indications ?", `- Un cancer du sein passé ou un cancer dépendant des œstrogènes
- Une phlébite, une thrombose ou une embolie pulmonaire en cours ou inexpliquée
- Une maladie cardiovasculaire ischémique instable
Un traitement reste parfois possible sous surveillance. Parlez-en à votre médecin.`, [31], "interdit maladie cancer coeur phlébite contre-indication"],
      ["Gel, patch ou comprimé, que choisir ?", `Gel : discret et facile à ajuster, mais à appliquer chaque jour, avec un temps de séchage. Il peut passer sur une autre personne s’il n’est pas sec.
Patch : à changer tous les 3 ou 7 jours, mais visible. Il peut se décoller ou irriter la peau.
Comprimé : simple, mais avec plus de risques cardiovasculaires. Il est à éviter en cas de risque de thrombose. Le faire fondre sous la langue est plus efficace et réduit les effets secondaires.`, [34, 35], "oestrodose estreva dermestril provames comparaison avantage inconvénient forme"],
      ["Où appliquer le gel ou le patch ?", `Gel : bras, ventre, intérieur des cuisses, fesses ou organes génitaux.
Patch : thorax, abdomen, fesse, haut de la cuisse ou du bras, loin du soleil et des poils.
Jamais sur la poitrine : cela ne la fait pas pousser plus et peut augmenter le risque de cancer du sein. Si cela arrive rarement par erreur, le risque est très faible.`, [34], "application oestrogène peau seins poitrine endroit"],
      ["Mon patch se décolle ou m’irrite, que faire ?", "S’il se décolle, un pansement transparent par-dessus aide à le maintenir. En cas d’irritation, vous pouvez mettre une crème apaisante, changer de marque ou passer au gel.", [35, 36], "patch transpiration irritation adhésif tegaderm"],
      ["Comment ne pas manquer de gel ?", "Demandez à votre médecin d’écrire sur l’ordonnance le nombre de flacons par mois et de pressions par jour. Si vous changez de marque, il faut recalculer le nombre de pressions : les concentrations ne sont pas les mêmes.", [35, 36], "stock pharmacie ordonnance rupture gel flacon", [["Outil de conversion", "https://baotrans.fr/conversion-gel-oestrodose-estreva/"]]],
      ["Comment repérer un surdosage ou un sous-dosage ?", `Trop d’œstrogène : jambes lourdes, seins gonflés et douloureux, nausées ou diarrhée, irritabilité.
Pas assez : bouffées de chaleur, fatigue en fin de dose, peu d’effets féminisants.
Contactez votre médecin pour adapter le traitement.`, [36], "dose signe symptôme trop pas assez oestrogène"],
      ["Mon taux d’œstrogène est anormalement haut, pourquoi ?", "Du gel appliqué à l’endroit de la prise de sang peut fausser le résultat. Refaites le contrôle en évitant cette zone les jours précédents.", [36], "analyse prise de sang résultat faux gel taux"],
      ["J’ai mal à la poitrine, est-ce normal ?", "La pousse peut être douloureuse. Un gel de progestérone sur la poitrine est possible : demandez à votre médecin.", [36], "douleur seins poussée progestogel"],
      ["Faut-il prendre de la progestérone ?", "Ses effets sont débattus et très variables. Elle peut agir sur l’humeur, la libido, la testostérone et la poitrine, ou donner des symptômes proches du syndrome prémenstruel. Prise trop tôt, elle peut gêner le développement de la poitrine.", [31, 37], "progestérone utrogestan utile seins avis", [["Article sur la progestérone", "https://hackmd.io/@biyokea/progesterone"]]],
      ["Quand un bloqueur de testostérone est-il utile ?", `Quand l’œstrogène ne suffit pas à faire baisser la testostérone. Il ne faut pas le prendre seul, sans œstrogène ni raloxifène : manquer d’hormones sexuelles peut causer de la fatigue, une baisse de moral et des problèmes de densité osseuse.
Il devient inutile si les testicules ont été retirés.`, [31, 37, 38], "anti-androgène antiandrogène bloqueur"],
      ["Quels bloqueurs existent ?", `Décapeptyl et leuproréline : en injection, tous les mois ou tous les 3 mois. Très efficaces et bien tolérés, mais la testostérone augmente d’abord pendant quelques jours.
Spironolactone : en comprimé. Elle peut, peu fréquemment, faire baisser la tension, augmenter le potassium et faire uriner plus.
Bicalutamide : en comprimé, proposé en deuxième intention par la HAS. Il demande une surveillance du foie.`, [37, 38], "triptoréline decapeptyl spironolactone bicalutamide comparaison antiandrogène"],
      ["Et l’Androcur ?", "Il est généralement déconseillé : risque de méningiome, avec IRM de suivi obligatoire, toxicité et tumeur du foie, caillots, perte de libido, dépression importante.", [38], "cyprotérone méningiome danger risque", [["Androcur, que faire ?", "https://hackmd.io/@biyokea/androcur_quoi_faire"]]],
      ["Les injections d’œstrogène existent-elles en France ?", "Elles existent, mais ne sont pas commercialisées en France pour le moment. Acceptess-T a publié une brochure sur l’automédication.", [31], "injection oestradiol piqûre diy automédication", [["Œstrogène et automédication, on en parle ?", "https://www.acceptess-t.com/_files/ugd/f4872e_46fecf8b4c424b20a9417c845c58c70b.pdf"]]],
      ["Combien coûte le traitement ?", `Ces produits sont remboursés. Prix indicatifs du guide :
- gel d’œstrogène : environ 4,50 € le flacon
- patchs : environ 6 € la boîte
- comprimés : environ 2 € la boîte
- progestérone : environ 4 € la boîte
- bloqueurs, pour 3 mois : de 16 € (spironolactone) à 522 € (injection)`, [34, 37], "prix tarif remboursement oestrogène coût"],
      ["Est-ce qu’on peut avoir des sortes de règles ?", "Parfois, un cycle se ressent, sans saignement : sensibilité, humeur ou douleurs au ventre qui varient.", [32], "cycle menstruel règles femme trans"],
    ],
    "Hormones masculinisantes": [
      ["Quels effets et en combien de temps ?", `Entre 1 et 6 mois :
- transpiration plus importante, odeur différente, acné
- libido souvent plus forte au début
- clitoris (dicklit) plus grand
- règles qui peuvent s’arrêter, entre 2 et 6 mois
Entre 3 et 12 mois :
- pilosité du visage et du corps
- voix qui mue
- plus de ventre, moins de hanches et de fesses
- muscles, dès 6 mois
Après 12 mois : os plus épais, risque de calvitie.`, [40, 41], "testostérone effet délai voix barbe règles muscle homme trans"],
      ["Quels effets sont définitifs ?", "La voix, la pilosité, la taille du clitoris (dicklit), l’épaississement des os et la perte de cheveux. Les autres disparaissent à l’arrêt : muscles, répartition des graisses, acné, arrêt des règles.", [40, 41], "irréversible réversible arrêt testostérone permanent"],
      ["La testostérone fait-elle disparaître la poitrine ?", "Non. Elle en réduit légèrement la taille, entre 6 et 12 mois. Cet effet est réversible.", [41], "seins torse poitrine testo"],
      ["Quels sont les effets secondaires possibles ?", `Fréquents : trop de globules rouges, prise de poids, acné, calvitie, apnée du sommeil, sécheresse vaginale.
Peu fréquents : hausse des enzymes du foie ou du cholestérol.
Possibles si vous avez des facteurs de risque : maladies cardiovasculaires et hypertension, diabète de type 2, déstabilisation de certains troubles psychiatriques.`, [41], "risque danger testostérone acné polyglobulie"],
      ["Y a-t-il des contre-indications ?", `- Certains cancers : sein, endomètre, foie en cas d’hypercalcémie
- Une maladie grave du cœur, des reins ou du foie
- Une grossesse ou un allaitement
Parlez-en à votre médecin.`, [40], "interdit maladie grossesse cancer testostérone contre-indication"],
      ["Androtardyl, Nebido ou gel, que choisir ?", `Androtardyl (énanthate) : injections toutes les 1 à 4 semaines. Petites quantités, plus simple à faire soi-même, mais le taux d’hormones varie davantage.
Nebido et générique Besins (undécanoate) : toutes les 10 à 16 semaines après les deux premières. Taux plus stable, mais parfois à commander.
Gel (Androgel, Testavan) : chaque jour, sans injection. Non remboursé, avec des effets moins forts.`, [42, 43], "testostérone injection gel comparaison avantage inconvénient forme"],
      ["Combien ça coûte ?", `Prix indicatifs du guide :
- Androtardyl : 7 € l’ampoule
- Undécanoate : 100 à 190 €
- Gel : 60 à 80 € le flacon, non remboursé par la sécurité sociale
Les injections sont remboursées à 65 %, ou à 100 % avec une ALD, la CMU ou une mutuelle. Les seringues et aiguilles ne le sont pas.`, [42], "prix tarif remboursement testostérone"],
      ["Comment repérer un surdosage ou un sous-dosage ?", `Trop de testostérone : rétention d’eau, bouffées de chaleur, fatigue, fourmillements, nervosité, douleurs dans les articulations ou les muscles.
Pas assez, surtout en fin de dose : grande fatigue, moral bas, retour des règles.
Contactez votre médecin pour adapter le traitement.`, [44], "dose signe symptôme trop pas assez testostérone"],
      ["Qu’est-ce que le microdosage ?", `Des doses plus petites ou plus espacées, pour des changements moins rapides ou moins forts.
Pour : du temps pour s’adapter, et un risque d’être outé·e repoussé.
Contre : moins d’études, un risque de sous-dosage, et des effets qu’on ne choisit pas toujours.`, [45], "microdose faible dose testostérone non-binaire lent androgyne"],
      ["Peut-on prendre de la progestérone avec la testostérone ?", "Oui, elle n’empêche pas l’action de la testostérone.", [40], "progestérone contraception règles compatible"],
      ["Que faire contre la sécheresse vaginale ?", `Elle est fréquente sous testostérone. Le guide conseille un œstrogène local, en crème ou en ovule, sur ordonnance et remboursé. Il peut être pris dès le début et n’empêche pas du tout les effets de la testostérone.
Sans ordonnance, il existe des crèmes à l’acide hyaluronique et des hydratants vaginaux, non remboursés.`, [75], "sécheresse douleur rapport trophicreme mucogyne replens vulve"],
      ["Comment agrandir le dicklit sans chirurgie ?", "La testostérone l’agrandit souvent. Il existe aussi des techniques d’étirement et de pompage. Elles doivent être progressives, en restant à l’écoute de vos sensations, car un œdème peut abîmer les tissus.", [75], "clitoris agrandissement pumping stretching pompe"],
    ],
    "Injections et règles": [
      ["Qui peut faire mes injections de testostérone ?", "Un·e médecin en consultation, un·e infirmier·e à domicile ou au cabinet (sur ordonnance), un·e proche ou vous-même.", [46], "piqûre infirmier domicile seul testostérone"],
      ["Comment apprendre à m’injecter seul·e ?", "Demandez à un·e médecin ou à un·e infirmier·e de vous montrer. Il faut avoir tout le matériel et bien respecter l’hygiène.", [46], "auto-injection tuto piqûre intramusculaire sous-cutané", [["Guide d’injection intramusculaire", "https://www.fichier-pdf.fr/2018/04/28/tutoinjectionim/"], ["Guide d’injection sous-cutanée", "https://www.chusj.org/getmedia/60227082-0603-4eaf-8843-ea65f22150ee/depliant_F-84_injection-testosterone.pdf.aspx?ext=.pdf"]]],
      ["Quel matériel prévoir ?", `- Une seringue adaptée au produit
- Une aiguille pour prélever et une autre pour injecter
- Des compresses stériles et un désinfectant pour la peau
- Des pansements
- Une boîte jaune pour les aiguilles usagées
Tout s’obtient en pharmacie, avec ou sans ordonnance, sauf la testostérone.`, [46], "aiguille seringue pharmacie liste injection"],
      ["Puis-je partager une seringue ou une aiguille ?", "Non, jamais.", [46], "partager aiguille danger infection"],
      ["Comment arrêter mes règles ?", `Avec la testostérone, elles s’arrêtent en général après quelques mois. Sinon, on peut y ajouter de la progestérone en continu.
Sans testostérone : progestérone ou œstroprogestatifs en continu, ou hystérectomie.
Parlez-en à votre médecin.`, [47], "menstruation stopper règles homme trans non-binaire dysphorie", [["La santé menstruelle des personnes trans", "https://www.dilcrah.gouv.fr/ressources/guide-dedie-la-sante-menstruelle-des-personnes-trans"]]],
      ["Pilule et testostérone, est-ce compatible ?", "Pas avec une pilule œstroprogestative, ni avec l’anneau ou le patch du même type : ils sont déconseillés avec la testostérone, à cause d’un risque d’embolie. La progestérone seule est compatible.", [47, 71], "pilule contraception danger embolie oestroprogestatif"],
      ["J’ai de petits saignements, est-ce grave ?", "De petits saignements irréguliers sont possibles malgré un traitement qui stoppe les règles, et ce n’est pas grave.", [47], "saignement spotting règles sang"],
    ],
    "Voix": [
      ["Les hormones changent-elles la voix ?", "La testostérone peut faire muer la voix. Cette mue est parfois difficile à gérer ou ne donne pas le résultat espéré. Le traitement féminisant n’a pas d’effet sur la voix.", [48], "voix grave aiguë mue"],
      ["Comment travailler ma voix ?", "Avec un·e orthophoniste, que vous preniez ou non des hormones. Plusieurs proposent cet accompagnement à La Réunion, parfois en visio. Il faut souvent attendre plusieurs mois.", [48], "orthophonie orthophoniste féminiser masculiniser voix"],
      ["Est-ce remboursé ?", "Oui, sur ordonnance, avec ou sans ALD.", [48], "orthophonie remboursement prix voix"],
      ["Puis-je m’entraîner seul·e ?", "Oui, avec des logiciels, des applications et des vidéos. Fransgenre propose aussi des entraînements gratuits en ligne. Ne forcez pas. Le tabac, l’alcool et la fatigue vocale compliquent le travail.", [48], "exercice entraînement application gratuit voix", [["Ressources sur la voix", "https://partagenre.fransgenre.fr/categories/voix"], ["Agenda de Fransgenre", "https://www.fransgenre.fr/events"]]],
      ["Et la chirurgie de la voix ?", "Elle permet d’avoir une voix plus aiguë, mais elle a pas mal d’effets secondaires : c’est un dernier recours. Un suivi orthophonique est nécessaire avant et après. L’opération de la pomme d’Adam, elle, ne change pas la voix.", [59], "cordes vocales opération glottoplastie", [["Voix et transition", "https://partagenre.fransgenre.fr/ressources/voix-transition"]]],
    ],
    "Cheveux, barbe et épilation": [
      ["La testostérone fait-elle perdre les cheveux ?", "Elle peut, surtout si des hommes de votre famille sont chauves.", [49], "calvitie chute cheveux testostérone"],
      ["L’œstrogène fait-il repousser les cheveux ?", "Il freine ou arrête la chute. Une repousse est possible, mais pas garantie.", [31, 49], "calvitie repousse cheveux femme trans"],
      ["Que faire contre la perte de cheveux ?", `- Minoxidil ou finastéride en spray, sur ordonnance et en continu
- Microneedling, qui peut se combiner au minoxidil
- Prothèse capillaire ou perruque
- Greffe, à La Réunion ou à Maurice
Les traitements mettent plusieurs mois à agir. Le guide déconseille le finastéride et le dutastéride à avaler : risque de dépression et de troubles neurologiques.`, [49], "minoxidil finastéride greffe perruque calvitie traitement", [["Brochure sur les cheveux", "https://partagenre.fransgenre.fr/media/club-cheveux_onlineversion.pdf"]]],
      ["Quelles précautions avec ces sprays ?", "Le minoxidil est toxique pour les animaux et les enfants. Le finastéride peut provoquer des malformations du fœtus : évitez tout contact avec une personne enceinte. Il présente aussi un risque pour la fertilité.", [49], "danger chat enfant enceinte minoxidil finastéride"],
      ["Une perruque ou une greffe est-elle remboursée ?", "Parfois en partie, par la CGSS. Une greffe coûte de 2 000 à 6 000 €. Les sprays ne sont pas remboursés.", [49], "prix prothèse capillaire greffe cgss remboursement"],
      ["Comment faire pousser ma barbe ?", "Avec la testostérone, le minoxidil en spray (en continu, sinon l’effet s’estompe) ou une greffe de barbe chez un·e chirurgien·ne esthétique.", [50], "barbe pilosité poils pousser"],
      ["L’épilation laser est-elle remboursée ?", `En partie : 43 € par séance. Il faut un courrier d’adressage, une ALD et des séances chez un·e dermatologue. Un centre esthétique non médical n’ouvre pas droit au remboursement.
Pour payer moins, demandez des petites séances et parlez des tarifs dès le premier rendez-vous.`, [50], "laser poils prix dermatologue remboursement épilation"],
      ["Quelles précautions avec le laser ?", "Protégez bien votre peau du soleil avant, pendant et après : crème solaire, vêtements couvrants. Il faut plusieurs séances pour éliminer les poils durablement.", [50], "soleil laser peau séance épilation"],
    ],
    "Psy et attestations": [
      ["Faut-il voir un psy pour faire sa transition ?", "La HAS ne parle pas d’obligation, et la transidentité n’est pas une pathologie mentale. Mais en pratique, certain·es chirurgien·nes et endocrinologues demandent un passage chez un·e psychologue ou un·e psychiatre.", [51], "psychiatre psychologue obligatoire suivi transition"],
      ["Comment obtenir une attestation ?", `Posez la question dès le début : « Acceptez-vous de faire une attestation que je transmettrai à mon médecin ? » Si vous êtes non-binaire, demandez aussi si la ou le psy en fait pour les personnes non-binaires.
Si la réponse est non, ou s’il faut 2 ans de suivi, changez de psy.`, [51], "attestation certificat psy chirurgie délai", [["Attestation psy et transition", "https://partagenre.fransgenre.fr/ressources/attestation-psy-transition"]]],
      ["Mon psy n’a jamais suivi de personne trans, est-ce un problème ?", "Pas forcément. Poser la question vous permet de voir comment il ou elle se positionne et si vous vous sentez à l’aise.", [51], "expérience psychologue trans-friendly formé"],
      ["Quels signes doivent m’alerter chez un psy ?", `- Il ou elle ne respecte pas votre prénom, vos pronoms ou votre civilité
- Parle de mode, de maladie, de trouble ou de « transsexualisme »
- Cherche la « cause » dans des violences sexuelles
- Vous impose un long suivi ou un ordre de parcours
- Ne reconnaît pas la non-binarité
- Teste votre transidentité, ou vous pousse à un coming-out qui vous met en danger
- Raconte vos séances en détail dans ses courriers`, [51], "mauvais psy maltraitance abus transphobe mégenrer"],
      ["Puis-je changer de psy ou quitter une séance ?", "Oui, à tout moment, si vous vous sentez mal ou que vous n’êtes pas respecté·e.", [51], "partir arrêter psy droit"],
    ],
    "Chirurgies : se préparer": [
      ["Quelles opérations sont possibles à La Réunion ?", `Régulièrement : mammectomie, réduction et augmentation mammaire, hystérectomie, orchidectomie, masculinisation ou féminisation de la silhouette.
Rarement : féminisation du visage, chirurgie des cordes vocales, chirurgie de la pomme d’Adam.`, [52], "chirurgie opération réunion torsoplastie île liste"],
      ["Lesquelles se font ailleurs ?", "La phalloplastie, la métoïdioplastie, la vaginoplastie et la vulvoplastie. Le trajet en avion peut parfois être remboursé.", [52, 53], "hexagone métropole génitale srs opération"],
      ["Combien de temps attendre un rendez-vous ?", "De plusieurs mois à plusieurs années. C’est parfois plus rapide dans le privé. Pour les chirurgies génitales, comptez 2 à 3 ans.", [53], "délai attente chirurgien liste"],
      ["Puis-je consulter sans être sûr·e de vouloir une opération ?", "Oui. Un premier rendez-vous sert à avoir des informations et à prendre contact avec la ou le chirurgien·ne.", [53], "doute hésiter premier rendez-vous chirurgien"],
      ["Faut-il une attestation psy ?", "En théorie, non. En pratique, elle est souvent demandée, surtout pour les chirurgies génitales.", [53], "attestation psychiatre chirurgie obligatoire"],
      ["Faut-il arrêter les hormones avant une opération ?", "Le plus souvent, non. Parlez-en avec vos soignant·es.", [53], "arrêt hormones chirurgie avant après", [["En savoir plus", "https://hackmd.io/@biyokea/chirurgie_arret_THS"]]],
      ["Les chirurgies sont-elles remboursées ?", "Souvent, au moins en partie. La chirurgie de la silhouette ne l’est pas.", [53, 56, 59], "prix coût remboursement opération sécu", [["Remboursement des chirurgies", "https://hackmd.io/@biyokea/remboursements_chirurgies_transition"]]],
      ["Comment préparer l’après-opération ?", `- Faire les courses avant : porter des charges sera difficile
- Trouver si possible quelqu’un pour la cuisine, la toilette et les déplacements
- Prévoir des congés ou parler d’un arrêt de travail
- Anticiper les frais
- Prévoir des infirmier·es à domicile
- Éviter les longs trajets et ce qui fatigue`, [52], "convalescence repos aide arrêt de travail liste"],
      ["Où trouver des explications détaillées ?", "OUTrans a publié un guide par type de parcours. La chaîne Le café des transidentités propose des vidéos.", [53], "guide vidéo chirurgie information", [["Chirurgies féminisantes", "https://www.outrans.fr/wp-content/uploads/2021/02/OPE_TRANS_FEMINISANTES_2021-1.pdf"], ["Chirurgies masculinisantes", "https://www.outrans.fr/wp-content/uploads/2021/02/OPE_TRANS_MASCULINISANTES_2021.pdf"], ["Vidéos", "https://www.youtube.com/@lecafedestransidentites/videos"]]],
    ],
    "Chirurgies masculinisantes": [
      ["Qu’est-ce que la mammectomie ?", "Le retrait de la poitrine, aussi appelé torsoplastie. Elle est faite par un·e chirurgien·ne gynécologue ou esthétique. La technique dépend de la taille de la poitrine, de l’élasticité de la peau et des habitudes de la personne qui opère : discutez-en ensemble.", [55], "torsoplastie torse top surgery seins poitrine enlever", [["La mammectomie", "https://wikitrans.co/2021/09/22/la-mammectomie/"]]],
      ["Faut-il prendre de la testostérone avant une mammectomie ?", "Non. Si vous en prenez, le guide conseille d’attendre 1 an de traitement, pour un meilleur rendu et de plus petites cicatrices. Si vous n’en prenez pas, faites préciser dans le courrier d’adressage que vous êtes informé·e et que votre choix est éclairé.", [55], "testo torsoplastie condition attendre cicatrice"],
      ["Et une simple réduction mammaire ?", "C’est une option. Si le volume de la poitrine est important, elle peut être remboursée en partie ou en totalité, même sans ALD.", [55], "réduction poitrine seins remboursement"],
      ["Qu’est-ce que l’hystérectomie ?", `Le retrait de l’utérus, et souvent du col et des trompes. Les ovaires sont rarement retirés, pour éviter un manque d’hormones en cas d’arrêt de la testostérone.
Elle arrête les règles, sert de contraception définitive et réduit le risque de certains cancers.`, [56], "utérus retirer règles stérilisation ovaire", [["Hystérectomie, Wiki Trans", "https://wikitrans.co/2023/01/12/lhysterectomie-ovariectomie-et-vaginectomie/"]]],
      ["Qu’est-ce que la métoïdioplastie ?", "Une opération qui fait ressortir le dicklit en conservant sa sensibilité. Elle est plus légère qu’une phalloplastie, mais la taille reste limitée. Elle est possible avec ou sans prothèses. Elle se fait hors de La Réunion.", [56], "metoidioplastie meta pénis clitoris bottom surgery"],
      ["Qu’est-ce que la phalloplastie ?", "La création d’un pénis avec une greffe de peau et une prothèse érectile. Elle demande souvent plusieurs opérations, espacées de plusieurs mois. La création d’un scrotum et la fermeture du vagin sont possibles, mais pas obligatoires. Elle se fait hors de La Réunion.", [56], "phallo pénis bottom surgery scrotoplastie vaginectomie", [["Packers et chirurgies génitales", "https://partagenre.fransgenre.fr/media/Brochure_SRS_M_v01-05-25_ZI1oLOq.pdf"], ["Questions fréquentes sur la phalloplastie", "https://archive.org/details/accompagner-le-questionnement-sur-la-phallo-1"]]],
      ["Peut-on masculiniser sa silhouette ?", "Oui, avec un·e chirurgien·ne esthétique. Ce n’est pas remboursé.", [56], "silhouette corps liposuccion esthétique"],
    ],
    "Chirurgies féminisantes": [
      ["Comment se passe une augmentation mammaire ?", "Elle est faite par un·e chirurgien·ne gynécologue ou esthétique, avec ou sans implants. Si vous prenez un traitement féminisant, le guide conseille d’attendre 1 an : il fait déjà pousser la poitrine, et le rendu sera meilleur.", [57], "mammoplastie seins implant prothèse poitrine", [["Augmentation mammaire", "https://wikitrans.co/2019/09/17/augmentation-mammaire/"]]],
      ["Qu’est-ce que l’orchidectomie ?", `Le retrait des testicules, par un·e chirurgien·ne urologue. Elle arrête la production de testostérone et de sperme, sert de contraception définitive et réduit le risque de certains cancers.
Après, il faut prendre un traitement hormonal ou réadapter le vôtre. Les érections et l’éjaculation restent possibles.
Si vous envisagez une vaginoplastie plus tard, demandez qu’on ne retire pas le scrotum.`, [58], "testicules retirer castration urologue", [["Orchidectomie, Wiki Trans", "https://wikitrans.co/2019/04/15/orchidectomie/"]]],
      ["Vulvoplastie ou vaginoplastie, quelle différence ?", "La vulvoplastie crée une vulve : l’aspect extérieur uniquement, avec peu ou pas de pénétration possible. La vaginoplastie ajoute un vagin. Les deux se font hors de La Réunion.", [58], "vagin vulve bottom surgery srs différence génitale", [["Vaginoplastie avec ou sans cavité", "https://www.grsmontreal.com/DATA/DOCUMENT/40.pdf"]]],
      ["Que prévoir pour une vaginoplastie ?", "Avant, une épilation définitive de la zone. Après, des dilatations, importantes pour bien cicatriser et éviter que la cavité ne se referme. Parlez-en avec votre médecin.", [58], "dilatation épilation préparation vagin cicatrisation"],
      ["Comment se passe la féminisation du visage ?", "Elle est faite par un·e chirurgien·ne maxillo-facial·e ou esthétique, rarement à La Réunion. Si vous prenez des hormones, attendez au moins 1 an : elles modifient déjà le visage.", [52, 59], "ffs visage mâchoire front", [["Féminisation du visage", "https://wikitrans.co/2020/12/15/feminisation-du-visage/"]]],
      ["Peut-on réduire la pomme d’Adam ?", "Oui. Cette opération, la chondrolaryngoplastie, est uniquement esthétique et ne change pas la voix.", [59], "pomme d’adam cou chondrolaryngoplastie", [["Chirurgie de la pomme d’Adam", "https://wikitrans.co/2020/01/06/chirurgie-de-la-pomme-dadam/"]]],
      ["Peut-on féminiser sa silhouette ?", "Oui, avec un·e chirurgien·ne esthétique. Ce n’est pas remboursé.", [59], "silhouette hanches fesses esthétique"],
    ],
    "Se faire opérer dans l’Hexagone": [
      ["Mon billet d’avion peut-il être remboursé ?", "Oui, pour une opération impossible ou très rare à La Réunion, si vous avez une ALD et une date de rendez-vous. Les rendez-vous avant et après l’opération peuvent aussi être pris en charge : refaites une demande à chaque fois.", [54], "avion métropole transport sanitaire billet evasan"],
      ["Comment faire la demande ?", `1. Votre médecin remplit le formulaire de transport sanitaire, avec votre accord sur les informations médicales données.
2. La demande part à la CGSS par courrier ou par mail, de préférence avant le vol.
3. La réponse arrive en quelques jours. Un·e assistant·e social·e vous demande ensuite vos dates.
Aucun certificat de psychiatre n’est obligatoire.`, [54], "cgss formulaire transfert sanitaire démarche avion", [["Formulaire de la CGSS", "https://www.cgss.re/sites/default/files/fichiers_publics/edocumentationPdf/dap_transfert_sanitaire_v0226.pdf"], ["Explications, masanté.re", "https://masante.re/transfert-sanitaire-de-la-reunion-vers-la-metropole-6528.html"]]],
      ["Puis-je être hébergé·e sur place ?", "Un hébergement en maison hospitalière est parfois proposé, selon vos revenus.", [54], "logement hôtel hospitalier hexagone"],
      ["Quelqu’un peut-il m’accompagner ?", `Plusieurs pistes :
- la CGSS, si vous avez besoin d’aide pendant le vol : mineur·e, ou pathologie qui le justifie. Votre médecin coche une case du formulaire
- le Département
- la continuité territoriale`, [54], "accompagnant proche billet avion aide", [["Aide du Département", "https://www.departement974.fr/aide/aide-transfert-des-malades-accompagnement-des-personnes-medicalisees"], ["Continuité territoriale", "https://demarches.cr-reunion.fr/continuite-territoriale/"]]],
      ["Et pour une opération à l’étranger ?", "Le transport n’est généralement pas remboursé, mais vous pouvez quand même envoyer un dossier.", [54], "étranger thaïlande espagne belgique remboursement"],
    ],
  },

  "Santé et sexualité": {
    "Dépistage et prévention des IST": [
      ["Où se faire dépister à La Réunion ?", `Sans rendez-vous ni ordonnance :
- dans un CeGIDD : Saint-Denis (02 62 90 55 69), Saint-Benoît (le jeudi, de 9 h à 14 h) ou Saint-Pierre (02 62 35 96 10)
- au Centre LGBTQIA+ Sud, une fois par mois, avec le CeGIDD
- dans un laboratoire : gratuit avant 26 ans, pris en charge à 60 % ensuite
Le CEPS de Saint-Paul (0262 74 23 80) et l’association Rive, à Saint-Denis (02 62 20 28 56), proposent aussi du dépistage.`, [70, 83], "test vih sida ist mst gratuit cegidd laboratoire", [["Carte du dépistage gratuit", "https://repere.re/wp-content/uploads/CARTE-OFFRE-DEPISTAGE-IST-REUNION.pdf"], ["CeGIDD Nord-Est", "https://www.chu-reunion.fr/service/centre-de-sante-sexuelle-nord/"], ["CeGIDD Sud", "https://www.chu-reunion.fr/service/cegidd-sud/"]]],
      ["Quand se faire dépister ?", `- Au moins une fois par an
- Avant d’arrêter le préservatif
- Après un rapport non protégé avec un·e nouveau ou nouvelle partenaire
- Après une agression sexuelle
- En cas de symptômes génitaux
Les IST n’ont souvent aucun symptôme.`, [70], "fréquence test ist symptôme"],
      ["Combien de temps après un rapport à risque ?", `- Chlamydia et gonocoque : 1 semaine après, par prélèvement aux endroits du contact (gorge, anus, vagin, urines)
- VIH, hépatites B et C, syphilis : 6 semaines après, par prise de sang
- VIH par test rapide (TROD) : 3 mois après`, [70], "délai test vih chlamydia gonorrhée syphilis"],
      ["J’ai peur des prises de sang, que faire ?", "Demandez un test rapide (TROD), gratuit, ou utilisez un autotest du VIH.", [70], "aiguille phobie autotest trod"],
      ["J’ai pris un risque pour le VIH, que faire ?", "Consultez au plus vite, aux urgences, dans un CeGIDD ou chez un·e médecin. Le traitement post-exposition (TPE) doit commencer dans les 48 heures maximum.", [69], "tpe urgence préservatif craqué sida rapport non protégé", [["Tout savoir sur le TPE", "https://www.sida-info-service.org/dossier-tpe-pep/"]]],
      ["Qu’est-ce que la PrEP ?", "Un traitement préventif contre le VIH. Il se prend en comprimés, tous les jours ou à la demande, ou en injection tous les 2 mois. Il ne protège pas des autres IST. Un·e médecin généraliste, un CeGIDD ou le CEPS peut la prescrire.", [69], "vih prévention comprimé truvada", [["La PrEP, AIDES", "https://www.aides.org/prep"]]],
      ["Qu’est-ce que la DoxyPEP ?", "Un antibiotique, la doxycycline, pris après un rapport à risque pour réduire le risque de chlamydia, de gonocoque et de syphilis. Pris avant, on parle de DoxyPrEP. Parlez-en à un·e médecin.", [69], "doxycycline antibiotique syphilis chlamydia", [["En savoir plus, AIDES", "https://www.aides.org/actualite/aids-2024-doxyprep-nouvelle-strategie-de-prevention-des-ist"]]],
      ["Comment me protéger ?", `- Le préservatif, interne ou externe
- La digue dentaire, pour le sexe oral
- Les vaccins : papillomavirus, hépatites A et B, monkeypox
- La PrEP contre le VIH`, [69], "protection préservatif capote digue vaccin hpv"],
      ["Ces traitements sont-ils compatibles avec les hormones ?", "Oui. Vous pouvez prendre la PrEP, le TPE ou la doxycycline en même temps qu’un traitement hormonal.", [69], "interaction hormones prep tpe trans"],
      ["Mon test est positif, que faire ?", "Consultez un·e médecin pour être soigné·e et suivi·e. Il est préférable de prévenir vos partenaires et utile de refaire un test plus tard.", [70], "résultat ist traitement partenaire séropositif"],
      ["Les préservatifs sont-ils pris en charge ?", "Ils peuvent l’être : sans ordonnance avant 26 ans, sur ordonnance après.", [71, 72], "capote gratuit pharmacie"],
      ["Où s’informer sur la sexualité ?", `À La Réunion : Alon Kozé (sexualité des ados), Les Ateliers Tendresse (consentement) et Tutosexo.
Ailleurs : Sexosafe. Le guide signale aussi des zines sur la vie sexuelle des personnes trans.`, [68], "sexe consentement plaisir ressources zine", [["Alon Kozé", "https://www.alonkoze.re/"], ["Les Ateliers Tendresse", "https://lesatelierstendresse.re/"], ["Tutosexo", "https://tutosexo.re/"], ["Sexosafe", "http://sexosafe.fr"], ["Dicklit et T’Claques, OUTrans", "https://www.outrans.org/ressources/brochures-doutrans/dtc/"]]],
    ],
    "Contraception et IVG": [
      ["La testostérone est-elle une contraception ?", "Non. Vous pouvez ovuler et être enceint·e même si vos règles se sont arrêtées.", [71], "grossesse enceinte homme trans bébé"],
      ["Quelle contraception avec la testostérone ?", `- Stérilet au cuivre ou hormonal
- Préservatif interne ou externe
- Progestérone en continu : comprimés (Optimizette) ou implant (Nexplanon), remboursés
- Ligature des trompes ou hystérectomie, qui sont définitives
Les œstroprogestatifs sont déconseillés.`, [71], "pilule implant stérilet homme trans"],
      ["Le traitement féminisant est-il une contraception ?", "Non. Il ne garantit pas de ne pas provoquer de grossesse.", [72], "sperme grossesse femme trans"],
      ["Quelle contraception avec un traitement féminisant ?", `- Préservatif interne ou externe
- Contraception thermique
- Vasectomie ou orchidectomie`, [72], "femme trans contraception thermique vasectomie", [["Contraception thermique", "https://www.contraceptionmasculine.fr/la-methode-thermique/"]]],
      ["Comment savoir si je peux provoquer une grossesse ?", "Un spermogramme, en laboratoire et sur ordonnance, mesure le taux de spermatozoïdes. Il est remboursé. Le guide indique qu’en dessous de 1 million par ml, il n’y a pas de risque. L’analyse est à refaire tous les 3 mois.", [72], "spermogramme fertile sperme analyse"],
      ["Une personne trans a-t-elle droit à l’IVG ?", "Oui. Toute personne transmasculine y a droit, avec ou sans hormones, avec ou sans changement de papiers.", [71], "avortement grossesse homme trans droit"],
      ["Où faire une IVG à La Réunion ?", "Cette carte donne les lieux et les numéros de téléphone.", [71], "avortement adresse hôpital", [["Carte des lieux d’IVG à La Réunion", "https://repere.re/wp-content/uploads/CARTE-RUN-IVG.pdf"], ["Guide IVG La Réunion", "https://repere.re/univers-parents/ist-ivg-et-contraception/interruption-volontaire-de-grossesse/"], ["L’essentiel sur l’IVG", "https://ivg.gouv.fr/lessentiel-sur-livg"]]],
    ],
    "Fertilité et parentalité": [
      ["Puis-je préserver ma fertilité avant une transition ?", `Oui, seul·e ou en couple, au cas où, et gratuitement avec ou sans ALD. C’est conseillé avant les hormones, mais pas obligatoire.
Centre d’AMP, à Saint-Pierre : 0262 35 94 21 ou 0262 35 96 43, sec.amp.ghsr@chu-reunion.fr.`, [29, 74], "congeler gamètes sperme ovocytes cecos amp bébé", [["Centre d’AMP", "https://www.chu-reunion.fr/service/centre-damp-assistance-medicale-a-la-procreation-cecos/"]]],
      ["Est-ce trop tard si je prends déjà des hormones ?", "Pas toujours. Il faut faire une pause de plusieurs mois, et c’est parfois impossible. C’est surtout difficile avec les spermatozoïdes. À l’inverse, on connaît plusieurs grossesses chez des personnes ayant pris de la testostérone pendant des années.", [74], "arrêter hormones fertilité pause trop tard"],
      ["Comment se passe la conservation du sperme ?", "Le recueil peut se faire le jour même du rendez-vous, puis le sperme est congelé. Il ne faut pas avoir éjaculé dans les 3 à 7 jours précédents. Si ce n’est pas possible, un prélèvement chirurgical peut être proposé.", [74], "sperme congélation femme trans cecos"],
      ["Comment se passe la conservation des ovocytes ?", "Les ovaires sont stimulés pendant environ 2 semaines, avec des échographies et des prises de sang tous les 2 jours environ. Les ovocytes sont ensuite prélevés sous anesthésie générale. Si ce n’est pas possible, on peut proposer de congeler du tissu ovarien.", [74], "ovocyte congélation homme trans stimulation ponction"],
      ["Que devient ma PMA si je change de mention de sexe ?", `Si vous avez conservé du sperme : le parcours est complexe mais possible. Il faut passer par une adoption après la naissance, avec l’aide d’un·e avocat·e si besoin.
Si vous avez conservé des ovocytes : vous ne pouvez pas les utiliser pour une PMA en France, sauf si la loi change.`, [74], "état civil pma gamètes loi conséquence"],
      ["Je suis une personne transmasculine, comment avoir un enfant ?", `- Seul·e, avec une femme cis, un homme trans ou une personne non-binaire FtX : par don de sperme, possible à La Réunion
- Avec un homme cis : naturellement ou par PMA
- Avec une femme trans ou une personne non-binaire MtX : naturellement ou par PMA, avec sperme conservé ou don
Attention, une grossesse est une contre-indication à la testostérone.`, [40, 73], "homme trans enceint bébé parent grossesse don de sperme", [["La PMA pour les personnes trans", "https://wikitrans.co/2020/03/06/pma-trans/"]]],
      ["Je suis une personne transféminine, comment avoir un enfant ?", "Avec une femme cis, un homme trans ou une personne non-binaire FtX : naturellement, ou par PMA avec sperme conservé ou don. Dans les autres situations, il faudrait une GPA, interdite en France. L’adoption est une autre possibilité.", [73], "femme trans mère maman parent bébé", [["Adoption, Justice.fr", "https://www.justice.fr/#qd"]]],
      ["Puis-je envoyer mes gamètes à l’étranger ?", "C’est possible sur demande à l’Agence de la biomédecine, mais ce n’est pas toujours accepté.", [74], "exporter sperme ovocytes étranger pma", [["Agence de la biomédecine", "https://www.agence-biomedecine.fr/fr/don-de-gametes-et-assistance-medicale-a-la-procreation/autorisation-d-importation-et-d-exportation-de-gametes"]]],
    ],
    "Dépistage des cancers": [
      ["Quels dépistages faire quand on est trans ?", "Ceux qui correspondent à vos organes et à vos antécédents, personnels et familiaux. La transition n’apporte pas forcément plus de risques pour la santé. Un résultat anormal ne veut pas toujours dire cancer : il faut vérifier.", [76], "cancer prévention organe examen", [["Les dépistages, cancer.fr", "https://www.cancer.fr/toute-l-information-sur-les-cancers/se-faire-depister/les-depistages"]]],
      ["Cancer du sein : dois-je faire une mammographie ?", `Tous les 2 ans, de 50 à 74 ans :
- pour les personnes transmasculines, sauf après une mammectomie, à moins d’une gêne ou d’une douleur
- pour les personnes transféminines, après plus de 5 ans de traitement hormonal
Le suivi est plus rapproché en cas d’antécédents.`, [77, 78], "sein mammographie cancer poitrine"],
      ["Cancer du col de l’utérus : quand faire un frottis ?", `Dès 25 ans si vous avez un col : 2 tests à 1 an d’intervalle, puis un 3 ans après. À partir de 30 ans : un test 3 ans après le dernier frottis normal, puis tous les 5 ans jusqu’à 65 ans.
Le vaccin contre le papillomavirus réduit le risque. Un auto-prélèvement est parfois proposé.`, [77], "frottis col utérus hpv papillomavirus gynécologue homme trans"],
      ["Cancer de la prostate : dois-je me faire dépister ?", "Il n’y a pas de dépistage systématique, et le risque est plus faible sous traitement féminisant. Consultez en cas de troubles urinaires ou d’éjaculation douloureuse. Ce cancer est rare avant 50 ans et plus fréquent chez les personnes noires.", [78], "prostate femme trans urinaire"],
      ["Et le cancer du côlon ?", "À partir de 50 ans et jusqu’à 74 ans, faites un test à domicile tous les 2 ans. Consultez plus tôt en cas d’antécédents, de sang dans les selles ou de douleurs persistantes.", [76], "côlon colorectal test selles"],
      ["Et le cancer de la peau ?", "Vivre à La Réunion est un facteur de risque majeur, quelle que soit votre couleur de peau. Surveillez vos grains de beauté et consultez au moindre doute.", [76], "soleil peau mélanome grain de beauté uv", [["Mission Soleil Réunion", "https://www.missionsoleilreunion.com/"]]],
    ],
    "Addictions, diabète et sport": [
      ["Quand demander de l’aide pour une addiction ?", "Quand vous avez du mal à contrôler l’alcool, le tabac, le zamal, d’autres drogues, les jeux ou les écrans. Ou quand cela crée des problèmes d’argent ou des tensions avec vos proches ou au travail. Des services accueillent aussi l’entourage.", [79], "alcool drogue tabac zamal cannabis jeu dépendance", [["Qui peut m’aider ? masanté.re", "https://masante.re/alcool-tabac-et-addictions-a-la-reunion-qui-peut-maider-87.html#7"]]],
      ["Qu’est-ce que le chemsex ?", "C’est l’usage de produits psychoactifs pendant les rapports sexuels. AIDES propose des brochures pour réduire les risques.", [79], "drogue sexe 3mmc ghb produit", [["Chemsex, AIDES", "https://www.aides.org/chemsex"]]],
      ["Les hormones augmentent-elles le risque de diabète ?", "Légèrement, surtout si vous y êtes prédisposé·e. À La Réunion, 14 % des personnes sont diabétiques, deux fois plus que dans l’Hexagone. Mangez équilibré, bougez et surveillez votre glycémie.", [80], "diabète sucre glycémie prévention", [["RunDiabète", "https://www.etp-lareunion.re/programme_etp/rundiabete/"], ["RunPréDiabète", "https://www.etp-lareunion.re/programme_etp/runprediabete/"], ["Kaz Diabète", "https://lacazdiabete.re/"]]],
      ["Je n’ose pas faire de sport, que faire ?", "Le rapport au corps peut être difficile quand on est trans. Le but est de se sentir bien. Testez plusieurs activités, venez avec un·e ami·e, ou rejoignez celles des associations LGBTQIA+ de l’île.", [65], "sport activité corps vestiaire peur"],
    ],
  },

  "Professionnel·les": {
    "Santé, social et éducation": [
      ["Où me former à l’accueil des personnes LGBTQIA+ à La Réunion ?", "Le Planning familial 974 propose une formation. Une formation pour les médecins qui accompagnent des personnes trans est aussi annoncée à partir de fin 2026.", [60], "formation institution entreprise professionnel accueil", [["Formation du Planning familial 974", "https://www.planning-familial.org/fr/le-planning-familial-de-la-reunion-974/formation-accueil-des-personnes-lgbtqia-1573"], ["Formations pour les médecins", "https://www.cgeoi.fr/formations/"]]],
      ["Existe-t-il des formations à distance ?", "Oui : Espace Santé Trans, Réseau Santé Trans et Fransgenre, qui propose aussi des supports gratuits.", [60], "formation en ligne gratuit soignant", [["Espace Santé Trans", "https://espacesantetrans.org/formations/"], ["Réseau Santé Trans", "https://reseausantetrans.fr/formations/"], ["Fransgenre", "https://www.fransgenre.fr/formations"]]],
      ["À qui demander conseil ?", `Dans l’éducation, le social, l’insertion, la santé ou le pénitentiaire : aux Centres LGBTQIA+ Nord et Sud.
Médecins : téléexpertise avec Dr Lilou Pedrazzoli, sur Omnidoc ou Doctolib. En cas de doute sur une contre-indication, demandez l’avis de la RCP hémostase et transidentité.`, [60], "avis expert médecin institution conseil", [["RCP hémostase et transidentité", "https://sfth.fr/rcp-hemostase-transidentite/"]]],
      ["Où trouver les bonnes pratiques ?", "Dans les recommandations 2025 de la Haute Autorité de Santé et sur Transidenticlic. Pour les adolescent·es, la Société française d’endocrinologie et diabétologie pédiatrique a publié un consensus.", [60, 63], "has protocole recommandation médecin", [["Recommandations de la HAS", "https://www.has-sante.fr/jcms/p_3636735/fr/transidentite-prise-en-charge-de-l-adulte"], ["Transidenticlic", "https://transidenticlic.com/"], ["Consensus sur les adolescent·es", "https://ars.els-cdn.com/content/image/1-s2.0-S0929693X24001763-mmc1.pdf"]]],
    ],
  },
};

/* ------------------------------------------------------------------ *
 *  RECHERCHE
 * ------------------------------------------------------------------ */
const slug = (t) =>
  t.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f·+]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Sources dans le Google Sheets, une par ligne : « Guide p. 8, 13 » ou « Nom | https://… »
function lireSources(texte) {
  const pages = [];
  const sites = [];
  paires(texte).forEach(({ titre, detail }) => {
    if (lien(detail)) sites.push([titre, detail]);
    else pages.push(...(titre.match(/\d+/g) || []));
  });
  return { pages, sites };
}

function lireFaq(lignesLues) {
  return lignesLues
    .filter((lire) => publiee(lire) && lire("Question") && lire("Réponse"))
    .map((lire) => ({
      accueil: Number.parseInt(lire("Accueil"), 10) || 0,
      partie: lire("Partie") || "Autres questions",
      theme: lire("Thème") || "Autres questions",
      question: lire("Question"),
      reponse: lire("Réponse"),
      sources: lireSources(lire("Sources")),
      cles: lire("Mots-clés"),
      liens: paires(lire("Liens")).filter((l) => lien(l.detail)).map((l) => [l.titre, l.detail]),
    }));
}

// Les questions écrites dans ce fichier, avec les mêmes colonnes que le Google Sheets
const lignesDuCode = Object.entries(FAQ).flatMap(([partie, themes]) =>
  Object.entries(themes).flatMap(([theme, questions]) =>
    questions.map(([question, reponse, sources, cles, liens = []]) => {
      const pages = sources.filter((s) => typeof s === "number");
      const sites = sources.filter((s) => typeof s !== "number").map((s) => SOURCES[s].join(" | "));
      return {
        Publier: "oui",
        Accueil: String(ACCUEIL.indexOf(question) + 1 || ""),
        Partie: partie,
        Thème: theme,
        Question: question,
        Réponse: reponse,
        Sources: [...(pages.length ? [`Guide p. ${pages.join(", ")}`] : []), ...sites].join("\n"),
        "Mots-clés": cles,
        Liens: liens.map((l) => l.join(" | ")).join("\n"),
      };
    })
  )
);
const secours = lireFaq(depuisCode(lignesDuCode));

// Les questions, sur cette page comme sur l’accueil
export const useQuestions = () => useFeuille(SHEET_FAQ, lireFaq, secours);

const VIDES = new Set(
  "je tu il elle on nous vous ils elles le la les un une des de du au aux et ou en est ce cet cette ces que quoi qui quel quelle quels quelles comment pourquoi pour par mon ma mes ton ta tes son sa ses me se si dans sur avec sans peut peux puis faut fait faire suis ai as dois doit etre avoir plus pas ne ca cela veut dire".split(" ")
);

const mots = (t) =>
  t.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/·[a-z]+/g, "").replace(/ph/g, "f").split(/[^a-z0-9]+/).filter((m) => m.length > 1 && !VIDES.has(m));

// Vrai si deux mots diffèrent d’une seule lettre (faute de frappe)
function uneFaute(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

// 1 = même mot, 0.8 = même début, 0.5 = faute de frappe, 0 = rien à voir
function ressemblance(a, b) {
  if (a === b) return 1;
  const court = Math.min(a.length, b.length);
  if (court >= 4 && Math.abs(a.length - b.length) <= 4 && a.slice(0, court) === b.slice(0, court)) return 0.8;
  if (court >= 6 && a.slice(0, court - 2) === b.slice(0, court - 2) && Math.abs(a.length - b.length) <= 2) return 0.7;
  if (court >= 5 && uneFaute(a, b)) return 0.5;
  return 0;
}

// Range les questions par thème, dans l’ordre du tableau, et prépare la recherche
function ranger(questions) {
  const themes = new Map();
  questions.forEach((item) => {
    const id = slug(item.theme) || "questions";
    if (!themes.has(id)) themes.set(id, { id, titre: item.theme, partie: item.partie, questions: [] });
    themes.get(id).questions.push(item);
  });
  const liste = [...themes.values()];
  return {
    parties: [...new Set(liste.map((t) => t.partie))],
    themes: liste,
    index: questions.map((item) => ({ item, zones: [[mots(item.question), 4], [mots(item.cles), 3], [mots(item.theme), 2], [mots(item.reponse), 1]] })),
  };
}

function chercher(saisie, index) {
  const demandes = [...new Set(mots(saisie))];
  const notes = demandes.map((d) =>
    index.map(({ zones }) => {
      const points = zones.map(([liste, poids]) => poids * Math.max(0, ...liste.map((m) => ressemblance(m, d))));
      return Math.max(...points) + 0.3 * points.reduce((a, b) => a + b, 0);
    })
  );
  // Un mot rare (« orchidectomie ») compte plus qu’un mot présent partout (« trans »)
  const rarete = notes.map((liste) => Math.log(1 + index.length / (1 + liste.filter((n) => n > 0).length)));
  return index.map((entree, i) => ({ ...entree, score: notes.reduce((total, liste, j) => total + liste[i] * rarete[j], 0) }))
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}

/* ------------------------------------------------------------------ *
 *  AFFICHAGE
 * ------------------------------------------------------------------ */
// Espaces insécables avant ? ! : ; » et après «
const typo = (t) => t.replace(/ ([?!:;»%€])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

export function Reponse({ texte }) {
  const blocs = [];
  texte.split("\n").forEach((ligne) => {
    const puce = ligne.match(/^- (.*)/);
    const etape = ligne.match(/^\d\. (.*)/);
    const type = (puce && "ul") || (etape && "ol") || "p";
    const contenu = typo((puce || etape || [0, ligne])[1]);
    const dernier = blocs[blocs.length - 1];
    if (type !== "p" && dernier && dernier.type === type) dernier.lignes.push(contenu);
    else blocs.push({ type, lignes: [contenu] });
  });
  return blocs.map(({ type: Balise, lignes }) =>
    Balise === "p" ? <p key={lignes[0]}>{lignes[0]}</p> : <Balise key={lignes[0]}>{lignes.map((l) => <li key={l}>{l}</li>)}</Balise>
  );
}

function Source({ sources }) {
  const { pages, sites } = sources;
  if (!pages.length && !sites.length) return null;
  return (
    <small>
      Source :{" "}
      {pages.length > 0 && (
        <a href={GUIDE} target="_blank" rel="noreferrer">Guide de transition à La Réunion, p. {pages.join(", ")}</a>
      )}
      {sites.map(([nom, url], i) => (
        <React.Fragment key={url}>
          {(i > 0 || pages.length > 0) && " ; "}
          <a href={url} target="_blank" rel="noreferrer">{nom}</a>
        </React.Fragment>
      ))}
    </small>
  );
}

function Question({ item, theme }) {
  const { question, reponse, sources, liens } = item;
  return (
    <details>
      <summary>
        {typo(question)}
        {theme && <span className="faq-theme">{typo(theme)}</span>}
      </summary>
      <div className="faq-reponse">
        <Reponse texte={reponse} />
        {liens.length > 0 && (
          <ul className="faq-liens">
            {liens.map(([nom, url]) => (
              <li key={url}><a href={url} target="_blank" rel="noreferrer">{nom}</a></li>
            ))}
          </ul>
        )}
        <Source sources={sources} />
      </div>
    </details>
  );
}

// Sous les résultats d’une recherche. Les centres viennent du Google Sheets de l’annuaire.
function PasDeReponse() {
  const { associations } = useAnnuaire();
  const centres = associations.filter((a) => simple(a.type) === "centre");
  return (
    <aside className="faq-aide">
      <h2>{typo("Pas de réponse à votre question ?")}</h2>
      <p>N’hésitez pas à contacter une association qui pourrait y répondre.</p>
      {centres.length > 0 && (
        <ul>
          {centres.map((c) => (
            <li key={c.slug}>
              <Link to={`/associations/${c.slug}`}>{c.nom}</Link>
              <Joindre asso={c} />
            </li>
          ))}
        </ul>
      )}
      <Link className="faq-bouton" to="/associations">Trouver une association</Link>
    </aside>
  );
}

export default function Faq() {
  const questions = useQuestions();
  const { parties, themes, index } = useMemo(() => ranger(questions), [questions]);
  const [saisie, setSaisie] = useState("");
  const { hash } = useLocation();
  const navigate = useNavigate();
  const titreRef = useRef(null);
  const premier = useRef(true);

  // Chaque thème a son adresse : /faq#coming-out, /faq#mineures-trans…
  const position = Math.max(0, themes.findIndex((t) => t.id === hash.slice(1)));
  const theme = themes[position];
  const suivant = themes[position + 1];
  const resultats = useMemo(() => chercher(saisie, index), [saisie, index]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "FAQ | LGBT Réunion";
  }, []);

  useEffect(() => {
    if (premier.current) {
      premier.current = false;
      return;
    }
    if (hash && titreRef.current) {
      titreRef.current.focus({ preventScroll: true });
      titreRef.current.scrollIntoView({ block: "start" });
    }
  }, [theme.id]);

  const ouvrir = (id) => {
    setSaisie("");
    navigate({ hash: id });
  };

  return (
    <main className="faq">
      <style>{css}</style>
      <h1>Vos questions</h1>
      <div className="arc" />
      <p className="faq-intro">Les bases, le coming-out, la famille, les droits, la transition : {questions.length} réponses, avec leurs sources.</p>

      <p className="faq-urgence">
        <strong>Besoin d’aide maintenant ?</strong> Idées suicidaires : <a href="tel:3114">3114</a>. Danger : <a href="tel:17">17</a> ou <a href="tel:112">112</a>. Enfant en danger : <a href="tel:119">119</a>.
      </p>

      <label htmlFor="recherche">Posez votre question</label>
      <input id="recherche" type="search" value={saisie} onChange={(e) => setSaisie(e.target.value)} placeholder="Ex. : mon enfant est gay" autoComplete="off" />

      {saisie.trim() ? (
        <section aria-live="polite">
          <h2>Questions les plus proches</h2>
          {resultats.map(({ item }) => <Question key={item.theme + item.question} item={item} theme={item.theme} />)}
          {!resultats.length && <p>Aucune question proche. Essayez avec d’autres mots.</p>}
          <PasDeReponse />
        </section>
      ) : (
        <div className="faq-corps">
          <nav aria-label="Thèmes de la FAQ">
            {parties.map((partie) => (
              <div key={partie}>
                <h2>{typo(partie)}</h2>
                <ul>
                  {themes.filter((t) => t.partie === partie).map((t) => (
                    <li key={t.id}>
                      <button type="button" aria-current={t.id === theme.id ? "true" : undefined} onClick={() => ouvrir(t.id)}>{typo(t.titre)}</button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="faq-choix">
            <label htmlFor="theme">Choisissez un thème</label>
            <select id="theme" value={theme.id} onChange={(e) => ouvrir(e.target.value)}>
              {parties.map((partie) => (
                <optgroup key={partie} label={partie}>
                  {themes.filter((t) => t.partie === partie).map((t) => <option key={t.id} value={t.id}>{t.titre}</option>)}
                </optgroup>
              ))}
            </select>
          </div>

          <section>
            <h2 ref={titreRef} tabIndex={-1}>{typo(theme.titre)}</h2>
            {theme.questions.map((item) => <Question key={theme.id + item.question} item={item} />)}
            {suivant && (
              <button type="button" className="faq-suivant" onClick={() => ouvrir(suivant.id)}>Thème suivant : {typo(suivant.titre)}</button>
            )}
          </section>
        </div>
      )}

      <p className="note">
        Les réponses sur la transition viennent du <a href={GUIDE} target="_blank" rel="noreferrer">Guide de transition à La Réunion</a>, première version, publiée pour l’IDAHOT 2026. Elles ne remplacent pas l’avis d’un·e professionnel·le de santé ou de droit.
      </p>
    </main>
  );
}

const css = `
.faq { max-width: 68rem; margin: auto; padding: 4rem 1.25rem; font-family: "Schibsted Grotesk", sans-serif; color: #111; line-height: 1.6; }
.faq * { box-sizing: border-box; font-family: inherit; overflow: visible; }
.faq h1, .faq h2, .faq p, .faq section { width: auto; height: auto; max-height: none; background: none; color: inherit; padding: 0; margin: 0; }
.faq h1 { font-size: clamp(2.25rem, 6vw, 3.5rem); line-height: 1.05; margin: 0 0 1rem; }
.faq .arc { width: 6rem; height: 6px; margin-bottom: 2rem; background: linear-gradient(90deg,#e40303,#ff8c00,#ffd500,#008026,#004dff,#750787); }
.faq a { color: #111; text-decoration: underline; text-underline-offset: .2em; font-weight: inherit; }
.faq .faq-intro { font-size: 1.2rem; max-width: 38rem; }
.faq .faq-urgence { margin: 1.5rem 0 2.5rem; padding: 1rem; border: 2px solid #111; }
.faq .faq-urgence a { font-weight: 800; white-space: nowrap; }
.faq label { display: block; font-weight: 800; margin-bottom: .5rem; }
.faq input, .faq select { width: 100%; padding: 1rem; font: inherit; color: #111; background: #fff; border: 2px solid #111; border-radius: 0; }
.faq section > h2 { font-size: 1.75rem; line-height: 1.2; margin: 2.5rem 0 .75rem; scroll-margin-top: 6rem; }
.faq section > h2:focus { outline: none; }
.faq :is(a, button, input, select, summary):focus-visible { outline: 3px solid #004dff; outline-offset: 2px; }

.faq nav { display: none; }
.faq .faq-choix { margin-top: 2.5rem; }

.faq details { border-bottom: 1px solid #ccc; }
.faq summary { padding: 1rem 0; font-weight: 500; font-size: 1.15rem; line-height: 1.4; cursor: pointer; }
.faq details[open] summary { font-weight: 800; }
.faq .faq-theme { display: block; font-size: .9rem; font-weight: 400; color: #555; }
.faq .faq-reponse { max-width: 40rem; padding: 0 0 1.5rem; }
.faq .faq-reponse p, .faq .faq-reponse ul, .faq .faq-reponse ol { margin: 0 0 .75rem; }
.faq .faq-reponse ul, .faq .faq-reponse ol { padding: 0 0 0 1.25rem; }
.faq .faq-reponse li { margin: 0 0 .25rem; }
.faq .faq-reponse ul li { list-style: disc; }
.faq .faq-reponse ol li { list-style: decimal; }
.faq .faq-reponse .faq-liens { padding: 0; }
.faq .faq-reponse .faq-liens li { list-style: none; font-weight: 500; }
.faq small { font-size: .9rem; color: #555; }
.faq small a { color: #555; }

.faq button { width: auto; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; box-shadow: none; border-radius: 0; }
.faq .faq-suivant { margin-top: 2rem; padding: 1rem 1.25rem; background: #111; color: #fff; font-weight: 500; }
.faq .faq-suivant:hover { background: #333; }
.faq .faq-aide { margin-top: 2.5rem; padding: clamp(1.25rem, 4vw, 2rem); background: #24113f; color: #fff; }
.faq .faq-aide h2 { margin: 0 0 .5rem; font-size: 1.5rem; line-height: 1.2; }
.faq .faq-aide a { color: #fff; overflow-wrap: anywhere; }
.faq .faq-aide ul { display: flex; flex-wrap: wrap; gap: 1rem 3rem; margin: 1.25rem 0 0; padding: 0; }
.faq .faq-aide li { display: grid; gap: .25rem; margin: 0; list-style: none; }
.faq .faq-aide li a:first-child { font-weight: 800; }
.faq .faq-aide .faq-bouton { display: inline-block; margin-top: 1.5rem; padding: .85rem 1.25rem; background: #fff; color: #24113f; font-weight: 800; text-decoration: none; }
.faq .faq-aide .faq-bouton:hover { text-decoration: underline; }
.faq .faq-aide a:focus-visible { outline-color: #ffd500; }
.faq .note { margin-top: 4rem; max-width: 40rem; color: #555; }

@media (min-width: 56rem) {
  .faq .faq-corps { display: grid; grid-template-columns: 17rem minmax(0, 1fr); gap: 4rem; margin-top: 3rem; }
  .faq .faq-choix { display: none; }
  .faq nav { display: block; width: auto; height: auto; position: static; background: none; }
  .faq nav h2 { font-size: 1rem; font-weight: 800; margin: 0 0 .5rem; }
  .faq nav ul { margin: 0 0 2rem; padding: 0; }
  .faq nav li { list-style: none; margin: 0; }
  .faq nav button { width: 100%; padding: .35rem .75rem; line-height: 1.35; border-left: 3px solid #ddd; }
  .faq nav button:hover { border-left-color: #111; }
  .faq nav button[aria-current] { border-left-color: #750787; font-weight: 800; }
  .faq .faq-corps section > h2 { margin-top: 0; }
}
`;
