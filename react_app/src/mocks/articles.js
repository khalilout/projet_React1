export const mockArticles = [
  {
    id: '1',
    authorId: '1',
    title: 'Les merveilles de la programmation React',
    content: 'React est une bibliothèque JavaScript incroyable qui permet de créer des interfaces utilisateur interactives et performantes. Dans cet article, je vais partager mon expérience avec React et comment il a transformé ma façon de développer des applications web. Les hooks ont révolutionné la manière dont nous gérons l\'état et les effets secondaires dans nos composants fonctionnels.',
    isPublic: true,
    allowComments: true,
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-01T10:00:00Z'
  },
  {
    id: '2',
    authorId: '1',
    title: 'Mes réflexions personnelles',
    content: 'Aujourd\'hui, j\'ai réfléchi à l\'importance de prendre du temps pour soi. Dans notre monde moderne où tout va si vite, il est essentiel de faire des pauses et de se reconnecter avec soi-même. La méditation et la lecture sont devenues mes refuges quotidiens.',
    isPublic: false,
    allowComments: false,
    createdAt: '2024-03-05T14:30:00Z',
    updatedAt: '2024-03-05T14:30:00Z'
  },
  {
    id: '3',
    authorId: '2',
    title: 'Voyage en Provence',
    content: 'Mon récent voyage en Provence a été absolument magnifique. Les champs de lavande à perte de vue, les villages perchés et la cuisine locale ont rendu ce séjour inoubliable. Je recommande particulièrement la visite de Gordes et Roussillon pour leurs paysages époustouflants.',
    isPublic: true,
    allowComments: true,
    createdAt: '2024-03-10T09:15:00Z',
    updatedAt: '2024-03-10T09:15:00Z'
  },
  {
    id: '4',
    authorId: '2',
    title: 'Recette de tarte aux pommes',
    content: 'Voici ma recette secrète de tarte aux pommes transmise par ma grand-mère. Ingrédients : pâte brisée, 6 pommes, sucre, cannelle, beurre. Préchauffez le four à 180°C. Disposez les pommes en rosace sur la pâte, saupoudrez de sucre et de cannelle, ajoutez quelques noisettes de beurre. Enfournez 35 minutes.',
    isPublic: true,
    allowComments: true,
    createdAt: '2024-03-12T16:45:00Z',
    updatedAt: '2024-03-12T16:45:00Z'
  },
  {
    id: '5',
    authorId: '3',
    title: 'L\'art de la photographie',
    content: 'La photographie est bien plus qu\'appuyer sur un bouton. C\'est capturer un moment, une émotion, une histoire. Après 5 ans de pratique, j\'ai appris que la lumière naturelle est votre meilleure alliée et que la patience est la clé pour obtenir le cliché parfait.',
    isPublic: true,
    allowComments: true,
    createdAt: '2024-03-15T11:20:00Z',
    updatedAt: '2024-03-15T11:20:00Z'
  },
  {
    id: '6',
    authorId: '3',
    title: 'Mes objectifs pour 2024',
    content: 'Cette année, je me fixe trois objectifs principaux : apprendre une nouvelle langue, courir un semi-marathon et lire 50 livres. Je suis déterminée à sortir de ma zone de confort et à me dépasser.',
    isPublic: true,
    allowComments: true,
    createdAt: '2024-03-18T08:30:00Z',
    updatedAt: '2024-03-18T08:30:00Z'
  },
  {
    id: '7',
    authorId: '4',
    title: 'Le futur de l\'intelligence artificielle',
    content: 'L\'IA transforme notre monde à une vitesse vertigineuse. Des assistants virtuels aux voitures autonomes, en passant par la médecine personnalisée, les applications sont infinies. Mais nous devons rester vigilants sur les questions éthiques et la protection de la vie privée.',
    isPublic: true,
    allowComments: true,
    createdAt: '2024-03-20T13:00:00Z',
    updatedAt: '2024-03-20T13:00:00Z'
  },
  {
    id: '8',
    authorId: '5',
    title: 'Mon jardin urbain',
    content: 'Créer un jardin sur mon balcon parisien a été un défi passionnant. J\'ai réussi à cultiver des tomates cerises, du basilic, de la menthe et même des fraises ! Quelques conseils : choisissez des variétés adaptées aux pots, arrosez régulièrement et assurez-vous d\'avoir au moins 6 heures de soleil par jour.',
    isPublic: true,
    allowComments: true,
    createdAt: '2024-03-22T10:45:00Z',
    updatedAt: '2024-03-22T10:45:00Z'
  }
];

export const mockComments = [
  {
    id: '1',
    articleId: '1',
    authorId: '2',
    content: 'Excellent article ! J\'adore React aussi.',
    createdAt: '2024-03-02T11:30:00Z'
  },
  {
    id: '2',
    articleId: '1',
    authorId: '3',
    content: 'Merci pour ce partage, très instructif !',
    createdAt: '2024-03-03T14:20:00Z'
  },
  {
    id: '3',
    articleId: '3',
    authorId: '1',
    content: 'La Provence est magnifique, j\'aimerais y retourner !',
    createdAt: '2024-03-11T10:00:00Z'
  },
  {
    id: '4',
    articleId: '4',
    authorId: '3',
    content: 'Je vais essayer cette recette ce weekend !',
    createdAt: '2024-03-13T15:30:00Z'
  },
  {
    id: '5',
    articleId: '5',
    authorId: '1',
    content: 'Tes photos sont toujours superbes Sophie !',
    createdAt: '2024-03-16T09:45:00Z'
  }
];

export const mockLikes = [
  { articleId: '1', userId: '2' },
  { articleId: '1', userId: '3' },
  { articleId: '1', userId: '4' },
  { articleId: '3', userId: '1' },
  { articleId: '3', userId: '3' },
  { articleId: '4', userId: '1' },
  { articleId: '4', userId: '2' },
  { articleId: '4', userId: '5' },
  { articleId: '5', userId: '1' },
  { articleId: '5', userId: '2' },
  { articleId: '7', userId: '1' },
  { articleId: '7', userId: '3' },
  { articleId: '7', userId: '5' },
  { articleId: '8', userId: '2' },
  { articleId: '8', userId: '4' },
];

export const mockArticleImages = {
  '1': 'https://st2.depositphotos.com/1006899/8421/i/450/depositphotos_84219350-stock-photo-word-blog-suspended-by-ropes.jpg',
  '3': 'https://img.freepik.com/free-photo/old-camera-notebook-laptop-with-blue-pencil-cup-cappuccino-white-background_23-2147979092.jpg?semt=ais_hybrid&w=740&q=80',
  '4': 'https://www.sterlingcheck.co.uk/wp-content/themes/sterlingemea/resources/assets/images/blog-placeholder.jpg',
  '5': 'https://plus.unsplash.com/premium_photo-1661265944044-bc7248ae54f9?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8YmxvZyUyMGJhY2tncm91bmR8ZW58MHx8MHx8fDA%3D',
  '7': 'https://png.pngtree.com/thumb_back/fh260/background/20220323/pngtree-web-development-concept-blog-on-wall-background-blog-block-online-photo-image_21806570.jpg',
  '8': 'https://img.freepik.com/premium-photo/colorful-cartoon-blog-illustration-with-laptop-camera-envelope-orange-background_494741-113404.jpg?w=360',
};