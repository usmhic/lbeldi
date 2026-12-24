export default {
  name: 'Lbeldi',
  meta: {
    title: 'Acheter aux coopératives marocaines, et connaître leur histoire',
    description:
      'Une place de marché où les coopératives marocaines racontent leur histoire et vendent ce qu’elles font : tapis, huile d’argan, miel, poterie. Libre et gratuite, en anglais, français, arabe et espagnol.',
    tagline: 'Beldi, c’est le mot des Marocains pour le vrai : d’ici, et fait à la main.',
  },
  hero: {
    title: 'Chaque nœud a un nom.',
    lead: 'Lbeldi est une place de marché où les coopératives marocaines racontent leur histoire et vous vendent directement ce qu’elles font.',
    cta: 'Voir comment ça marche',
    cta2: 'L’installer chez vous',
  },
  strip: [
    'Huile d’argan',
    'Tapis',
    'Miel',
    'Poterie',
    'Huile d’olive',
    'Épices et herbes',
    'Textiles',
    'Cosmétiques naturels',
    'Alimentation',
    'Artisanat',
  ],
  steps: {
    title: 'Du métier à tisser à votre porte',
    lead: 'De vrais écrans, pris dans l’application avec ses données de démonstration. Les coopératives y sont fictives.',
    items: [
      [
        'Commencez où vous voulez',
        'Par catégorie, par recherche, ou par une coopérative de l’une des douze régions.',
      ],
      [
        'Lisez qui l’a fait',
        'Chaque coopérative se raconte en chapitres : qui elle est, où elle travaille, comment elle fait.',
      ],
      [
        'Choisissez une pièce',
        'Sa fabrication, son poids, ce qu’il en reste, et le prix dans votre devise.',
      ],
      ['Payez une seule fois', 'Un panier et un paiement, même pour plusieurs coopératives.'],
      [
        'Suivez le colis',
        'Chaque coopérative expédie le sien. Vous recevez un e-mail et un numéro de suivi.',
      ],
    ],
  },
  play: {
    title: 'Tissez votre tapis',
    text: 'Dans l’application, une coopérative sans photo reçoit un tapis, toujours le même pour la même boutique. Tapez un nom et découvrez le vôtre.',
    label: 'Un nom',
    name: 'Tamount',
    caption: 'Teinture : {dye}. Motif {motif} sur 3.',
    dyes: ['garance', 'indigo', 'safran', 'olive', 'aucune, laine naturelle'],
    save: 'Garder ce tapis',
  },
  features: {
    title: 'La personne vient avec le produit',
    items: [
      [
        'Une boutique avec des visages',
        'Dix catégories, une recherche, et le nom de la coopérative sur chaque pièce.',
      ],
      [
        'Des histoires en chapitres',
        'Textes et photos, en quatre langues au plus, avec une langue de secours s’il en manque une.',
      ],
      ['Un panier, plusieurs mains', 'Un seul paiement devient une commande par coopérative.'],
      [
        'Un tableau de bord pour les coopératives',
        'Histoire, photos, produits, stock, et commandes du paiement à la livraison.',
      ],
      [
        'Vérifié par une personne',
        'Une coopérative reste cachée tant qu’un administrateur n’a pas vérifié son enregistrement.',
      ],
      [
        'Quatre devises',
        'Affichage en dirhams, euros, dollars ou livres. Le paiement est toujours en dirhams.',
      ],
      [
        'Des photos sans danger',
        'Chaque image est redimensionnée, sans sa position ni les données de l’appareil.',
      ],
    ],
  },
  langs: {
    title: 'Quatre langues, dans les deux sens',
    text: 'Anglais, français, arabe et espagnol. Les titres arabes sont en coufique, comme sur le bois sculpté, et toute la mise en page se retourne.',
  },
  cases: {
    title: 'Pour qui',
    items: [
      {
        who: 'Acheteurs',
        title: 'Un vrai tapis, pas un souvenir',
        points: ['Savoir qui l’a fait, et comment', 'Payer en une fois', 'Suivre chaque colis'],
      },
      {
        who: 'Coopératives',
        title: 'Connue dans la vallée, inconnue en ligne',
        points: [
          'Raconter son histoire avec ses mots',
          'Vendre sans intermédiaire',
          'Gérer ses commandes sur une page',
        ],
      },
      {
        who: 'Réseaux et associations',
        title: 'Cinquante coopératives, un marché',
        points: [
          'Héberger une place de marché à son nom',
          'Vérifier qui peut vendre',
          'Ajouter des catégories et des langues',
        ],
      },
    ],
  },
  tryit: {
    title: 'Montez le métier chez vous',
    text: 'Une commande lance la base de données, l’API, le site et une boîte mail, avec des coopératives et des produits de démonstration. Il suffit d’avoir Docker.',
    cta: 'Suivre le tutoriel',
    after:
      'Connectez-vous avec buyer@lbeldi.test, azilal@lbeldi.test (une coopérative) ou admin@lbeldi.test, et le mot de passe que vous avez choisi.',
  },
  next: { tech: 'Comment c’est fait', contribute: 'Participer', docs: 'Lire les guides' },
  tech: {
    title: 'Un seul fil, d’un bout à l’autre',
    lead: 'Une API, un site et une application mobile dans un même dépôt TypeScript, reliés par un paquet commun de règles, de types et de traductions.',
    facts: [
      ['{endpoints}', 'routes d’API, documentées depuis le code'],
      ['1', 'langage, de la base de données au téléphone'],
      ['12', 'régions du Maroc couvertes'],
      ['4', 'langues, vérifiées par le compilateur'],
    ],
    flow: {
      title: 'Suivez une requête',
      text: 'Choisissez un scénario et regardez quelle partie du système travaille.',
      nodes: {
        browser: 'Pages, panier et compte',
        mobile: 'Android et iOS',
        web: 'Rend les histoires et produits',
        api: 'Possède les données et les règles',
        db: 'Comptes, produits, commandes',
        cmi: 'Paiement par carte',
        smtp: 'E-mails',
        files: 'Photos',
      },
      flows: [
        {
          name: 'Lire une histoire',
          steps: [
            ['browser', 'Un visiteur ouvre la page d’une coopérative, dans sa langue.'],
            [
              'web',
              'Next.js la rend côté serveur : elle est rapide et lisible par les moteurs de recherche.',
            ],
            ['api', 'L’API ne répond que si la coopérative est vérifiée.'],
            [
              'db',
              'Les textes sont gardés par langue. S’il en manque une, une autre prend sa place.',
            ],
          ],
        },
        {
          name: 'Acheter à deux coopératives',
          steps: [
            [
              'browser',
              'Le panier est envoyé une fois, contrôlé par les règles communes à toutes les applications.',
            ],
            ['db', 'Le stock est réservé, et une commande est créée par coopérative.'],
            [
              'cmi',
              'L’acheteur paie sur la page de CMI. Aucun numéro de carte ne passe par Lbeldi.',
            ],
            ['api', 'CMI rappelle avec un résultat signé, appliqué une seule fois.'],
            ['smtp', 'L’acheteur et chaque coopérative reçoivent un e-mail dans leur langue.'],
          ],
        },
        {
          name: 'Ajouter une photo',
          steps: [
            ['browser', 'Une coopérative choisit une photo sur son téléphone.'],
            [
              'api',
              'Elle est remise à l’endroit, limitée à 2000 pixels, et sa position est effacée.',
            ],
            ['files', 'Elle est gardée en WebP sous un nom aléatoire, sur disque ou dans S3.'],
            ['web', 'La page l’affiche à la place du tapis tissé.'],
          ],
        },
      ],
    },
    decisions: {
      title: 'Les choix, et leur prix',
      items: [
        [
          'TypeScript partout',
          'Types, validation et traductions sont écrits une fois et servent à l’API, au site et à l’application.',
          'Le paquet commun doit être construit avant le reste.',
        ],
        [
          'Un paiement, plusieurs commandes',
          'Chaque coopérative expédie son colis : chacune a donc sa commande, et l’acheteur paie une fois.',
          'Remboursements et statuts se gèrent commande par commande.',
        ],
        [
          'Les histoires sont rendues côté serveur',
          'Elles doivent s’ouvrir vite sur une connexion faible et se trouver dans les moteurs de recherche.',
          'Le site a besoin d’un serveur Node.',
        ],
        [
          'Le texte est une donnée, par langue',
          'Une coopérative écrit dans la langue qu’elle connaît. Le lecteur reçoit la version la plus proche.',
          'Chercher en quatre langues demande plus de soin.',
        ],
        [
          'Payer en dirhams seulement',
          'Les autres devises guident l’acheteur. Il n’y a qu’un vrai prix.',
          'La banque de l’acheteur fixe le taux final.',
        ],
        [
          'Les paiements derrière une interface',
          'Une imitation pour le développement, CMI pour le Maroc, et de la place pour d’autres sans toucher aux commandes.',
          'Chaque passerelle demande son adaptateur et ses tests.',
        ],
      ],
    },
    stack: {
      title: 'Les technologies',
      parts: {
        api: [
          'API',
          'Un module par fonctionnalité, des migrations versionnées, des photos réencodées à l’arrivée.',
        ],
        web: [
          'Site web',
          'Composants serveur pour les pages publiques, composants client pour le panier et les comptes.',
        ],
        mobile: [
          'Application mobile',
          'Android et iOS natifs depuis un seul code, pour acheter et suivre ses commandes.',
        ],
        shared: ['Paquet commun', 'Schémas, prix, régions, statuts, messages, et les tapis.'],
        tests: [
          'Tests',
          'L’API sur une vraie base, et des navigateurs qui achètent, expédient et vérifient.',
        ],
        ops: [
          'Livraison',
          'Des images pour l’API et le site, une pile Compose et un conteneur de développement.',
        ],
      },
    },
    integrations: {
      title: 'À quoi elle se connecte',
      items: [
        ['CMI', 'Le paiement par carte des banques marocaines, sur leur page, avec 3D Secure.'],
        [
          'D’autres passerelles',
          'Stripe, PayPal ou Payzone s’ajoutent derrière la même interface.',
        ],
        [
          'Stockage compatible S3',
          'AWS S3, Cloudflare R2 ou SeaweedFS pour les photos. Un dossier local par défaut.',
        ],
        [
          'SMTP',
          'Les e-mails de commande par n’importe quel fournisseur. En développement, ils restent dans une boîte locale.',
        ],
        ['Taux de change', 'Fournis, et remplaçables par un seul réglage.'],
        [
          'Votre application',
          'L’API est publique et documentée. Un client typé se trouve dans les exemples.',
        ],
      ],
    },
    api: {
      title: 'Une API qui se lit',
      text: 'Du JSON sur HTTP, les textes dans chaque langue et les prix en centimes. Lire les coopératives et les produits ne demande pas de compte.',
    },
    quality: {
      title: 'Ce qui garantit la qualité',
      items: [
        [
          'Une connexion surveillée',
          'Les mots de passe sont hachés avec bcrypt, et la connexion limitée à dix essais par minute.',
        ],
        [
          'Aucun prix venu du navigateur',
          'L’API calcule elle-même chaque total, en centimes entiers.',
        ],
        ['Des tests sur du réel', 'Les tests de l’API utilisent PostgreSQL, pas une imitation.'],
        [
          'Un achat complet, à chaque fois',
          'Playwright achète, paie, expédie et vérifie sur les applications lancées.',
        ],
        [
          'Lisible par tous',
          'Les contrastes respectent WCAG AA, tout s’utilise au clavier, et la page se retourne en arabe.',
        ],
        ['Pas un mot ne manque', 'Le compilateur refuse une traduction où il manque un message.'],
      ],
    },
    scale: {
      title: 'Grandit quand il le faut',
      text: 'Les mêmes images vont du petit serveur au cluster. Le guide dit quand chaque étape vaut la peine.',
      items: [
        ['Un serveur', 'Docker Compose derrière un CDN, avec une sauvegarde chaque nuit.'],
        [
          'Des services gérés',
          'Une base gérée, S3 pour les photos, et deux copies de chaque application.',
        ],
        [
          'Un fort trafic',
          'Un cache, une file et des répliques de lecture, seulement si les mesures le demandent.',
        ],
      ],
    },
  },
  contribute: {
    title: 'Ajoutez votre fil',
    lead: 'Corrigez une phrase, ajoutez une catégorie, construisez une fonctionnalité. Le tutoriel parcourt tout le projet en une heure environ.',
    stepsTitle: 'Votre premier changement',
    steps: [
      [
        'Récupérez le code',
        'Il vous faut Node.js 22, pnpm 10 et Docker. Ou ouvrez le conteneur de développement, qui a tout.',
      ],
      [
        'Lancez les applications',
        'Le remplissage affiche le mot de passe des comptes de démonstration. Le site se recharge pendant que vous écrivez.',
      ],
      ['Lancez les vérifications', 'Les mêmes que la CI : linter, mise en forme, types et tests.'],
      [
        'Ouvrez une pull request',
        'Travaillez sur une branche, avec des Conventional Commits. La CI construit aussi les images et l’application mobile.',
      ],
    ],
    waysTitle: 'Comment aider',
    ways: [
      [
        'Écrire une fonctionnalité',
        'Le chapitre 3 du tutoriel ajoute une catégorie, partout où il le faut.',
      ],
      [
        'Améliorer une traduction',
        'Chaque langue est un fichier, et le compilateur signale ce qui manque.',
      ],
      [
        'Signaler un problème',
        'Dites ce que vous avez fait, ce que vous attendiez et ce qui s’est passé.',
      ],
      [
        'Signaler une faille',
        'En privé, s’il vous plaît. La politique de sécurité explique comment.',
      ],
    ],
  },
  docs: {
    tutorial: ['Tutoriel', 'Quatre chapitres, du premier lancement à la première pull request'],
    'tutorial-1': [
      '1. Lancer et découvrir',
      'Jouer l’acheteur, la coopérative et l’administrateur',
    ],
    'tutorial-2': ['2. Suivre une commande', 'Du bouton du panier à l’e-mail reçu'],
    'tutorial-3': [
      '3. Votre première fonctionnalité',
      'Ajouter une catégorie dans chaque application',
    ],
    'tutorial-4': ['4. Et ensuite', 'Choisir un vrai sujet'],
    architecture: ['Architecture', 'Applications, données, vie d’une commande et choix'],
    design: ['Guide de marque', 'Logo, couleurs, typographie et tapis tissés'],
    scaling: ['Montée en charge', 'Trois étapes, où héberger, et les coûts'],
    development: ['Développement', 'Installer, lancer et tester chaque application'],
    configuration: ['Configuration', 'Chaque réglage, sa valeur par défaut et son usage'],
    deployment: ['Déploiement', 'Mettre en ligne avec HTTPS, sauvegardes et mises à jour'],
    payments: ['Paiements', 'L’imitation, CMI, et l’ajout d’une passerelle'],
    examples: ['Exemples', 'Ce que contient le dossier et comment le lancer'],
    'example-api-client': ['Client d’API', 'Un script typé qui parcourt et commande'],
    contributing: ['Guide de contribution', 'Branches, commits, relectures et tests'],
    'code-of-conduct': ['Code de conduite', 'Comment nous nous traitons'],
    security: ['Politique de sécurité', 'Signaler une faille en privé'],
    support: ['Aide', 'Où demander, et quoi préciser'],
    changelog: ['Journal des versions', 'Ce qui a changé, version après version'],
  },
};
