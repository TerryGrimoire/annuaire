import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

/* ================================================================== *
 *  À VÉRIFIER : ces informations s’affichent en haut de la page
 * ================================================================== */
const EDITEUR = {
  nom: "Pilon Réunion",
  adresse: "11 allée des Jaspes, 97400 Saint-Denis",
  tel: "06 93 87 30 50",
  mail: "contact@pilon.re",
};
const RESPONSABLE = "Pilon Réunion"; // nom de la personne qui dirige la publication
const HEBERGEUR = {
  nom: "IONOS SARL",
  adresse: "7 place de la Gare, 57200 Sarreguemines",
  tel: "09 70 80 89 11",
};

const SOMMAIRE = [
  ["definitions", "Définitions"],
  ["conditions-dutilisation", "Conditions d’utilisation"],
  ["services-fournis", "Services fournis"],
  ["donnees-techniques", "Données techniques"],
  ["propriete-intellectuelle", "Propriété intellectuelle"],
  ["responsabilite", "Responsabilité"],
  ["donnees-personnelles", "Données personnelles"],
  ["incidents-et-securite", "Incidents et sécurité"],
  ["liens-cookies-et-balises", "Liens, cookies et balises"],
  ["droit-applicable", "Droit applicable"],
];

const Tel = ({ numero }) => <a href={`tel:${numero.replace(/ /g, "")}`}>{numero}</a>;

export default function Mentions() {
  const { hash } = useLocation();

  useEffect(() => {
    document.title = "Mentions légales | LGBT Réunion";
  }, []);

  // /mentions#donnees-personnelles ouvre la page à cet endroit
  useEffect(() => {
    const cible = hash && document.getElementById(hash.slice(1));
    if (cible) cible.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);

  const liens = (
    <ol>
      {SOMMAIRE.map(([id, titre]) => <li key={id}><a href={`#${id}`}>{titre}</a></li>)}
    </ol>
  );

  return (
    <main className="ml">
      <style>{css}</style>
      <h1>Mentions légales</h1>

      <div className="ml-fiche">
        <div>
          <h2>Éditeur du site</h2>
          <p><strong>{EDITEUR.nom}</strong></p>
          <p>{EDITEUR.adresse}</p>
          <p><Tel numero={EDITEUR.tel} /></p>
          <p><a href={`mailto:${EDITEUR.mail}`}>{EDITEUR.mail}</a></p>
        </div>
        <div>
          <h2>Publication</h2>
          <p><strong>{RESPONSABLE}</strong></p>
          <p>Responsable de la publication</p>
        </div>
        <div>
          <h2>Hébergeur</h2>
          <p><strong>{HEBERGEUR.nom}</strong></p>
          <p>{HEBERGEUR.adresse}</p>
          <p><Tel numero={HEBERGEUR.tel} /></p>
        </div>
      </div>

      <div className="ml-corps">
        <nav aria-label="Sommaire">{liens}</nav>
        <details className="ml-sommaire">
          <summary>Sommaire</summary>
          {liens}
        </details>

        <div className="ml-texte">
          <section id="definitions">
            <h2>Définitions</h2>
            <dl>
              <dt>Client</dt>
              <dd>
                Tout professionnel ou personne physique capable au sens des articles 1123 et suivants du Code civil, ou
                personne morale, qui visite le Site objet des présentes conditions générales.
              </dd>
              <dt>Prestations et services</dt>
              <dd>
                lgbtreunion.com met à disposition des Clients des informations et actualités pour la communauté LGBT de La
                Réunion.
              </dd>
              <dt>Contenu</dt>
              <dd>
                Ensemble des éléments constituant l’information présente sur le Site, notamment textes, images et vidéos.
              </dd>
              <dt>Informations clients</dt>
              <dd>
                Ci-après dénommées « Informations », elles correspondent à l’ensemble des données personnelles susceptibles
                d’être détenues par lgbtreunion.com pour la gestion de votre compte, la gestion de la relation client et à
                des fins d’analyses et de statistiques.
              </dd>
              <dt>Utilisateur</dt>
              <dd>Internaute se connectant, utilisant le site susnommé.</dd>
              <dt>Informations personnelles</dt>
              <dd>
                « Les informations qui permettent, sous quelque forme que ce soit, directement ou non, l’identification des
                personnes physiques auxquelles elles s’appliquent » (article 4 de la loi n° 78-17 du 6 janvier 1978).
              </dd>
              <dt>Autres termes</dt>
              <dd>
                Les termes « données à caractère personnel », « personne concernée », « sous-traitant » et « données
                sensibles » ont le sens défini par le Règlement général sur la protection des données (RGPD, n° 2016-679).
              </dd>
            </dl>
          </section>

          <section id="conditions-dutilisation">
            <h2>Conditions générales d’utilisation du site et des services proposés</h2>
            <p>
              Le Site constitue une œuvre de l’esprit protégée par les dispositions du Code de la Propriété Intellectuelle
              et des Réglementations Internationales applicables. Le Client ne peut en aucune manière réutiliser, céder ou
              exploiter pour son propre compte tout ou partie des éléments ou travaux du Site.
            </p>
            <p>
              L’utilisation du site lgbtreunion.com implique l’acceptation pleine et entière des conditions générales
              d’utilisation ci-après décrites. Ces conditions d’utilisation sont susceptibles d’être modifiées ou
              complétées à tout moment, les utilisateurs du site lgbtreunion.com sont donc invités à les consulter de
              manière régulière.
            </p>
            <p>
              Ce site internet est normalement accessible à tout moment aux utilisateurs. Une interruption pour raison de
              maintenance technique peut être toutefois décidée par lgbtreunion.com, qui s’efforcera alors de communiquer
              préalablement aux utilisateurs les dates et heures de l’intervention. Le site web lgbtreunion.com est mis à
              jour régulièrement par lgbtreunion.com responsable. De la même façon, les mentions légales peuvent être
              modifiées à tout moment : elles s’imposent néanmoins à l’utilisateur qui est invité à s’y référer le plus
              souvent possible afin d’en prendre connaissance.
            </p>
          </section>

          <section id="services-fournis">
            <h2>Description des services fournis</h2>
            <p>
              Le site internet lgbtreunion.com a pour objet de fournir une information concernant l’ensemble des activités
              de la société. lgbtreunion.com s’efforce de fournir sur le site lgbtreunion.com des informations aussi
              précises que possible. Toutefois, il ne pourra être tenu responsable des oublis, des inexactitudes et des
              carences dans la mise à jour, qu’elles soient de son fait ou du fait des tiers partenaires qui lui
              fournissent ces informations.
            </p>
            <p>
              Toutes les informations indiquées sur le site lgbtreunion.com sont données à titre indicatif, et sont
              susceptibles d’évoluer. Par ailleurs, les renseignements figurant sur le site lgbtreunion.com ne sont pas
              exhaustifs. Ils sont donnés sous réserve de modifications ayant été apportées depuis leur mise en ligne.
            </p>
          </section>

          <section id="donnees-techniques">
            <h2>Limitations contractuelles sur les données techniques</h2>
            <p>
              Le site utilise la technologie JavaScript. Le site Internet ne pourra être tenu responsable de dommages
              matériels liés à l’utilisation du site. De plus, l’utilisateur du site s’engage à accéder au site en
              utilisant un matériel récent, ne contenant pas de virus et avec un navigateur de dernière génération mis à
              jour. Le site lgbtreunion.com est hébergé chez un prestataire sur le territoire de l’Union Européenne
              conformément aux dispositions du Règlement Général sur la Protection des Données (RGPD : n° 2016-679)
            </p>
            <p>
              L’objectif est d’apporter une prestation qui assure le meilleur taux d’accessibilité. L’hébergeur assure la
              continuité de son service 24 Heures sur 24, tous les jours de l’année. Il se réserve néanmoins la
              possibilité d’interrompre le service d’hébergement pour les durées les plus courtes possibles notamment à
              des fins de maintenance, d’amélioration de ses infrastructures, de défaillance de ses infrastructures ou si
              les Prestations et Services génèrent un trafic réputé anormal.
            </p>
            <p>
              lgbtreunion.com et l’hébergeur ne pourront être tenus responsables en cas de dysfonctionnement du réseau
              Internet, des lignes téléphoniques ou du matériel informatique et de téléphonie lié notamment à
              l’encombrement du réseau empêchant l’accès au serveur.
            </p>
          </section>

          <section id="propriete-intellectuelle">
            <h2>Propriété intellectuelle et contrefaçons</h2>
            <p>
              lgbtreunion.com est propriétaire des droits de propriété intellectuelle et détient les droits d’usage sur
              tous les éléments accessibles sur le site internet, notamment les textes, images, graphismes, logos, vidéos,
              icônes et sons. Toute reproduction, représentation, modification, publication, adaptation de tout ou partie
              des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite, sauf autorisation écrite
              préalable de : lgbtreunion.com.
            </p>
            <p>
              Toute exploitation non autorisée du site ou de l’un quelconque des éléments qu’il contient sera considérée
              comme constitutive d’une contrefaçon et poursuivie conformément aux dispositions des articles L.335-2 et
              suivants du Code de Propriété Intellectuelle.
            </p>
          </section>

          <section id="responsabilite">
            <h2>Limitations de responsabilité</h2>
            <p>
              lgbtreunion.com agit en tant qu’éditeur du site. lgbtreunion.com est responsable de la qualité et de la
              véracité du Contenu qu’il publie.
            </p>
            <p>
              lgbtreunion.com ne pourra être tenu responsable des dommages directs et indirects causés au matériel de
              l’utilisateur, lors de l’accès au site internet lgbtreunion.com, et résultant soit de l’utilisation d’un
              matériel ne répondant pas aux spécifications indiquées dans la partie « Données techniques », soit de
              l’apparition d’un bug ou d’une incompatibilité.
            </p>
            <p>
              lgbtreunion.com ne pourra également être tenu responsable des dommages indirects (tels par exemple qu’une
              perte de marché ou perte d’une chance) consécutifs à l’utilisation du site lgbtreunion.com.
            </p>
          </section>

          <section id="donnees-personnelles">
            <h2>Gestion des données personnelles</h2>
            <p>
              Le Client est informé des réglementations concernant la communication marketing, la loi du 21 Juin 2014 pour
              la confiance dans l’Economie Numérique, la Loi Informatique et Liberté du 06 Août 2004 ainsi que du
              Règlement Général sur la Protection des Données (RGPD : n° 2016-679).
            </p>
            <h3>Responsables de la collecte des données personnelles</h3>
            <p>
              Pour les Données Personnelles collectées dans le cadre de la création du compte personnel de l’Utilisateur
              et de sa navigation sur le Site, le responsable du traitement des Données Personnelles est : Pilon Réunion.
              lgbtreunion.com est représenté par Pilon Réunion, son représentant légal
            </p>
            <p>
              En tant que responsable du traitement des données qu’il collecte, lgbtreunion.com s’engage à respecter le
              cadre des dispositions légales en vigueur. Il lui appartient notamment au Client d’établir les finalités de
              ses traitements de données, de fournir à ses prospects et clients, à partir de la collecte de leurs
              consentements, une information complète sur le traitement de leurs données personnelles et de maintenir un
              registre des traitements conforme à la réalité. Chaque fois que lgbtreunion.com traite des Données
              Personnelles, lgbtreunion.com prend toutes les mesures raisonnables pour s’assurer de l’exactitude et de la
              pertinence des Données Personnelles au regard des finalités pour lesquelles lgbtreunion.com les traite.
            </p>
            <h3>Finalité des données collectées</h3>
            <p>lgbtreunion.com est susceptible de traiter tout ou partie des données :</p>
            <ul>
              <li>
                pour permettre la navigation sur le Site et la gestion et la traçabilité des prestations et services
                commandés par l’utilisateur : données de connexion et d’utilisation du Site, facturation, historique des
                commandes, etc.
              </li>
              <li>
                pour prévenir et lutter contre la fraude informatique (spamming, hacking…) : matériel informatique utilisé
                pour la navigation, l’adresse IP, le mot de passe (hashé)
              </li>
              <li>pour améliorer la navigation sur le Site : données de connexion et d’utilisation</li>
              <li>pour mener des enquêtes de satisfaction facultatives sur lgbtreunion.com : adresse email</li>
              <li>pour mener des campagnes de communication (sms, mail) : numéro de téléphone, adresse email</li>
            </ul>
            <p>
              lgbtreunion.com ne commercialise pas vos données personnelles qui sont donc uniquement utilisées par
              nécessité ou à des fins statistiques et d’analyses.
            </p>
            <h3>Droit d’accès, de rectification et d’opposition</h3>
            <p>
              Conformément à la réglementation européenne en vigueur, les Utilisateurs de lgbtreunion.com disposent des
              droits suivants :
            </p>
            <ul>
              <li>
                droit d’accès (article 15 RGPD) et de rectification (article 16 RGPD), de mise à jour, de complétude des
                données des Utilisateurs
              </li>
              <li>
                droit de verrouillage ou d’effacement des données des Utilisateurs à caractère personnel (article 17 du
                RGPD), lorsqu’elles sont inexactes, incomplètes, équivoques, périmées, ou dont la collecte, l’utilisation,
                la communication ou la conservation est interdite
              </li>
              <li>droit de retirer à tout moment un consentement (article 13-2c RGPD)</li>
              <li>droit à la limitation du traitement des données des Utilisateurs (article 18 RGPD)</li>
              <li>droit d’opposition au traitement des données des Utilisateurs (article 21 RGPD)</li>
              <li>
                droit à la portabilité des données que les Utilisateurs auront fournies, lorsque ces données font l’objet de
                traitements automatisés fondés sur leur consentement ou sur un contrat (article 20 RGPD)
              </li>
              <li>
                droit de définir le sort des données des Utilisateurs après leur mort et de choisir à qui lgbtreunion.com
                devra communiquer (ou non) ses données à un tiers qu’il aura préalablement désigné
              </li>
            </ul>
            <p>
              Dès que lgbtreunion.com a connaissance du décès d’un Utilisateur et à défaut d’instructions de sa part,
              lgbtreunion.com s’engage à détruire ses données, sauf si leur conservation s’avère nécessaire à des fins
              probatoires ou pour répondre à une obligation légale.
            </p>
            <p>
              Si l’Utilisateur souhaite savoir comment lgbtreunion.com utilise ses Données Personnelles, demander à les
              rectifier ou s’oppose à leur traitement, l’Utilisateur peut contacter lgbtreunion.com par écrit à l’adresse
              suivante :
            </p>
            <p>Pilon Réunion, 11 allée des Jaspes, 97400 Saint-Denis</p>
            <p>
              Dans ce cas, l’Utilisateur doit indiquer les Données Personnelles qu’il souhaiterait que lgbtreunion.com
              corrige, mette à jour ou supprime, en s’identifiant précisément avec une copie d’une pièce d’identité (carte
              d’identité ou passeport).
            </p>
            <p>
              Les demandes de suppression de Données Personnelles seront soumises aux obligations qui sont imposées à
              lgbtreunion.com par la loi, notamment en matière de conservation ou d’archivage des documents. Enfin, les
              Utilisateurs de lgbtreunion.com peuvent déposer une réclamation auprès des autorités de contrôle, et
              notamment de la CNIL (<a href="https://www.cnil.fr/fr/plaintes" target="_blank"
              rel="noreferrer">cnil.fr/fr/plaintes</a>).
            </p>
            <h3>Non-communication des données personnelles</h3>
            <p>
              lgbtreunion.com s’interdit de traiter, héberger ou transférer les Informations collectées sur ses Clients
              vers un pays situé en dehors de l’Union européenne ou reconnu comme « non adéquat » par la Commission
              européenne sans en informer préalablement le client. Pour autant, lgbtreunion.com reste libre du choix de ses
              sous-traitants techniques et commerciaux à la condition qu’ils présentent les garanties suffisantes au
              regard des exigences du Règlement Général sur la Protection des Données (RGPD : n° 2016-679).
            </p>
            <p>
              lgbtreunion.com s’engage à prendre toutes les précautions nécessaires afin de préserver la sécurité des
              Informations et notamment qu’elles ne soient pas communiquées à des personnes non autorisées. Cependant, si
              un incident impactant l’intégrité ou la confidentialité des Informations du Client est portée à la
              connaissance de lgbtreunion.com, celle-ci devra dans les meilleurs délais informer le Client et lui
              communiquer les mesures de corrections prises. Par ailleurs lgbtreunion.com ne collecte aucune « données
              sensibles ».
            </p>
            <p>
              Les Données Personnelles de l’Utilisateur peuvent être traitées par des filiales de lgbtreunion.com et des
              sous-traitants (prestataires de services), exclusivement afin de réaliser les finalités de la présente
              politique.
            </p>
            <p>
              Dans la limite de leurs attributions respectives et pour les finalités rappelées ci-dessus, les principales
              personnes susceptibles d’avoir accès aux données des Utilisateurs de lgbtreunion.com sont principalement les
              agents de notre service client.
            </p>
          </section>

          <section id="incidents-et-securite">
            <h2>Notification d’incident</h2>
            <p>
              Quels que soient les efforts fournis, aucune méthode de transmission sur Internet et aucune méthode de
              stockage électronique n’est complètement sûre. Nous ne pouvons en conséquence pas garantir une sécurité
              absolue. Si nous prenions connaissance d’une brèche de la sécurité, nous avertirions les utilisateurs
              concernés afin qu’ils puissent prendre les mesures appropriées. Nos procédures de notification d’incident
              tiennent compte de nos obligations légales, qu’elles se situent au niveau national ou européen. Nous nous
              engageons à informer pleinement nos clients de toutes les questions relevant de la sécurité de leur compte
              et à leur fournir toutes les informations nécessaires pour les aider à respecter leurs propres obligations
              réglementaires en matière de reporting.
            </p>
            <p>
              Aucune information personnelle de l’utilisateur du site lgbtreunion.com n’est publiée à l’insu de
              l’utilisateur, échangée, transférée, cédée ou vendue sur un support quelconque à des tiers. Seule
              l’hypothèse du rachat de lgbtreunion.com et de ses droits permettrait la transmission des dites informations
              à l’éventuel acquéreur qui serait à son tour tenu de la même obligation de conservation et de modification
              des données vis à vis de l’utilisateur du site lgbtreunion.com.
            </p>
            <h3>Sécurité</h3>
            <p>
              Pour assurer la sécurité et la confidentialité des Données Personnelles et des Données Personnelles de
              Santé, lgbtreunion.com utilise des réseaux protégés par des dispositifs standards tels que par pare-feu, la
              pseudonymisation, l’encryption et mot de passe.
            </p>
            <p>
              Lors du traitement des Données Personnelles, lgbtreunion.com prend toutes les mesures raisonnables visant à
              les protéger contre toute perte, utilisation détournée, accès non autorisé, divulgation, altération ou
              destruction.
            </p>
          </section>

          <section id="liens-cookies-et-balises">
            <h2>Liens hypertextes, cookies et balises (« tags ») internet</h2>
            <p>
              Le site lgbtreunion.com contient un certain nombre de liens hypertextes vers d’autres sites, mis en place
              avec l’autorisation de lgbtreunion.com. Cependant, lgbtreunion.com n’a pas la possibilité de vérifier le
              contenu des sites ainsi visités, et n’assumera en conséquence aucune responsabilité de ce fait.
            </p>
            <p>
              Sauf si vous décidez de désactiver les cookies, vous acceptez que le site puisse les utiliser. Vous pouvez à
              tout moment désactiver ces cookies et ce gratuitement à partir des possibilités de désactivation qui vous
              sont offertes et rappelées ci-après, sachant que cela peut réduire ou empêcher l’accessibilité à tout ou
              partie des Services proposés par le site.
            </p>
            <h3>Cookies</h3>
            <p>
              Un « cookie » est un petit fichier d’information envoyé sur le navigateur de l’Utilisateur et enregistré au
              sein du terminal de l’Utilisateur (ex : ordinateur, smartphone), (ci-après « Cookies »). Ce fichier comprend
              des informations telles que le nom de domaine de l’Utilisateur, le fournisseur d’accès Internet de
              l’Utilisateur, le système d’exploitation de l’Utilisateur, ainsi que la date et l’heure d’accès. Les Cookies
              ne risquent en aucun cas d’endommager le terminal de l’Utilisateur.
            </p>
            <p>
              lgbtreunion.com est susceptible de traiter les informations de l’Utilisateur concernant sa visite du Site,
              telles que les pages consultées, les recherches effectuées. Ces informations permettent à lgbtreunion.com
              d’améliorer le contenu du Site, de la navigation de l’Utilisateur.
            </p>
            <p>
              Les Cookies facilitant la navigation et/ou la fourniture des services proposés par le Site, l’Utilisateur
              peut configurer son navigateur pour qu’il lui permette de décider s’il souhaite ou non les accepter de
              manière à ce que des Cookies soient enregistrés dans le terminal ou, au contraire, qu’ils soient rejetés,
              soit systématiquement, soit selon leur émetteur. L’Utilisateur peut également configurer son logiciel de
              navigation de manière à ce que l’acceptation ou le refus des Cookies lui soient proposés ponctuellement,
              avant qu’un Cookie soit susceptible d’être enregistré dans son terminal. lgbtreunion.com informe
              l’Utilisateur que, dans ce cas, il se peut que les fonctionnalités de son logiciel de navigation ne soient
              pas toutes disponibles.
            </p>
            <p>
              Si l’Utilisateur refuse l’enregistrement de Cookies dans son terminal ou son navigateur, ou si l’Utilisateur
              supprime ceux qui y sont enregistrés, l’Utilisateur est informé que sa navigation et son expérience sur le
              Site peuvent être limitées. Cela pourrait également être le cas lorsque lgbtreunion.com ou l’un de ses
              prestataires ne peut pas reconnaître, à des fins de compatibilité technique, le type de navigateur utilisé
              par le terminal, les paramètres de langue et d’affichage ou le pays depuis lequel le terminal semble
              connecté à Internet.
            </p>
            <p>
              Le cas échéant, lgbtreunion.com décline toute responsabilité pour les conséquences liées au fonctionnement
              dégradé du Site et des services éventuellement proposés par lgbtreunion.com, résultant (i) du refus de
              Cookies par l’Utilisateur (ii) de l’impossibilité pour lgbtreunion.com d’enregistrer ou de consulter les
              Cookies nécessaires à leur fonctionnement du fait du choix de l’Utilisateur. Pour la gestion des Cookies et
              des choix de l’Utilisateur, la configuration de chaque navigateur est différente. Elle est décrite dans le
              menu d’aide du navigateur, qui permettra de savoir de quelle manière l’Utilisateur peut modifier ses
              souhaits en matière de Cookies.
            </p>
            <p>
              À tout moment, l’Utilisateur peut faire le choix d’exprimer et de modifier ses souhaits en matière de
              Cookies. lgbtreunion.com pourra en outre faire appel aux services de prestataires externes pour l’aider à
              recueillir et traiter les informations décrites dans cette section.
            </p>
            <p>
              Enfin, en cliquant sur les icônes dédiées aux réseaux sociaux Twitter, Facebook, Linkedin et Google Plus
              figurant sur le Site de lgbtreunion.com ou dans son application mobile et si l’Utilisateur a accepté le dépôt
              de cookies en poursuivant sa navigation sur le Site Internet ou l’application mobile de lgbtreunion.com,
              Twitter, Facebook, Linkedin et Google Plus peuvent également déposer des cookies sur vos terminaux
              (ordinateur, tablette, téléphone portable).
            </p>
            <p>
              Ces types de cookies ne sont déposés sur vos terminaux qu’à condition que vous y consentiez, en continuant
              votre navigation sur le Site Internet ou l’application mobile de lgbtreunion.com. À tout moment,
              l’Utilisateur peut néanmoins revenir sur son consentement à ce que lgbtreunion.com dépose ce type de cookies.
            </p>
            <h3>Balises (« tags ») internet</h3>
            <p>
              lgbtreunion.com peut employer occasionnellement des balises Internet (également appelées « tags », ou balises
              d’action, GIF à un pixel, GIF transparents, GIF invisibles et GIF un à un) et les déployer par
              l’intermédiaire d’un partenaire spécialiste d’analyses Web susceptible de se trouver (et donc de stocker les
              informations correspondantes, y compris l’adresse IP de l’Utilisateur) dans un pays étranger.
            </p>
            <p>
              Ces balises sont placées à la fois dans les publicités en ligne permettant aux internautes d’accéder au
              Site, et sur les différentes pages de celui-ci.
            </p>
            <p>
              Cette technologie permet à lgbtreunion.com d’évaluer les réponses des visiteurs face au Site et l’efficacité
              de ses actions (par exemple, le nombre de fois où une page est ouverte et les informations consultées),
              ainsi que l’utilisation de ce Site par l’Utilisateur.
            </p>
            <p>
              Le prestataire externe pourra éventuellement recueillir des informations sur les visiteurs du Site et
              d’autres sites Internet grâce à ces balises, constituer des rapports sur l’activité du Site à l’attention de
              lgbtreunion.com, et fournir d’autres services relatifs à l’utilisation de celui-ci et d’Internet.
            </p>
          </section>

          <section id="droit-applicable">
            <h2>Droit applicable et attribution de juridiction</h2>
            <p>
              Tout litige en relation avec l’utilisation du site lgbtreunion.com est soumis au droit français. En dehors
              des cas où la loi ne le permet pas, il est fait attribution exclusive de juridiction aux tribunaux
              compétents de La Réunion.
            </p>
          </section>

          <p className="ml-source">
            Modèle de départ : <a href="https://fr.orson.io/1371/generateur-mentions-legales" target="_blank" rel="noreferrer">générateur de mentions légales RGPD d’Orson.io</a>
          </p>
        </div>
      </div>
    </main>
  );
}

const css = `
.ml { --encre: #211a2b; --doux: #f7f1ec; max-width: 80rem; margin: 0 auto; padding: clamp(2.5rem, 6vw, 5rem) clamp(1.1rem, 4vw, 2.5rem) 5rem; font-family: "Schibsted Grotesk", sans-serif; font-size: 1.0625rem; line-height: 1.65; color: var(--encre); }
.ml *, .ml *::before { box-sizing: border-box; font-family: inherit; }
.ml :is(h1, h2, h3, p, ul, ol, li, dl, dt, dd, section, nav, div) { width: auto; height: auto; max-height: none; margin: 0; padding: 0; border: 0; color: inherit; background: none; list-style: none; position: static; }
.ml :is(h1, h2, h3) { line-height: 1.15; font-weight: 800; letter-spacing: -.015em; text-wrap: balance; }
.ml h1 { font-size: clamp(2.4rem, 7vw, 4.5rem); }
.ml h1::before { content: ""; display: block; width: 7rem; height: .5rem; margin-bottom: 1.5rem; border-radius: 99rem; background: linear-gradient(90deg, #e40303 0 16.6%, #ff8c00 0 33.3%, #ffd500 0 50%, #008026 0 66.6%, #004dff 0 83.3%, #750787 0); }
.ml a { color: inherit; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .2em; overflow-wrap: anywhere; }
.ml a:hover { text-decoration-thickness: 2px; }
.ml :is(a, summary):focus-visible { outline: 3px solid #004dff; outline-offset: 3px; }

.ml .ml-fiche { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: 2rem 3rem; margin-top: 2.5rem; padding: clamp(1.5rem, 4vw, 2.5rem); background-color: var(--doux); border-radius: 1.25rem; }
.ml .ml-fiche h2 { margin-bottom: .75rem; font-size: 1.35rem; }

.ml .ml-corps { margin-top: 2.5rem; }
.ml .ml-corps > nav { display: none; }
.ml .ml-sommaire { padding: 0 1.25rem; border: 1px solid #b9aeb4; border-radius: .75rem; }
.ml .ml-sommaire summary { padding: .85rem 0; font-weight: 700; cursor: pointer; }
.ml .ml-sommaire ol { padding-bottom: .75rem; }
.ml .ml-sommaire a { display: block; padding: .5rem 0; }

.ml .ml-texte { max-width: 44rem; }
.ml .ml-texte section { padding-top: 3rem; scroll-margin-top: 4rem; }
.ml .ml-texte h2 { margin-bottom: 1rem; font-size: clamp(1.5rem, 3.5vw, 2rem); }
.ml .ml-texte h3 { margin: 2rem 0 .75rem; font-size: 1.25rem; }
.ml .ml-texte p { margin-bottom: 1rem; }
.ml .ml-texte ul { margin-bottom: 1rem; padding-left: 1.25rem; }
.ml .ml-texte li { margin-bottom: .5rem; list-style: disc; }
.ml .ml-texte dt { font-weight: 700; }
.ml .ml-texte dd { margin-bottom: 1rem; }
.ml .ml-texte .ml-source { margin-top: 3rem; padding-top: 1.25rem; border-top: 1px solid #d9cfd3; }

@media (min-width: 60rem) {
  .ml .ml-corps { display: grid; grid-template-columns: 16rem minmax(0, 1fr); gap: 5rem; margin-top: 4rem; }
  .ml .ml-corps > nav { display: block; position: sticky; top: 7rem; align-self: start; }
  .ml .ml-corps > nav a { display: block; padding: .35rem 0; text-decoration: none; }
  .ml .ml-corps > nav a:hover { text-decoration: underline; }
  .ml .ml-sommaire { display: none; }
  .ml .ml-texte section:first-child { padding-top: 0; }
}
`;
