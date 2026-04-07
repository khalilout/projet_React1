import { useNavigate, useLocation } from 'react-router-dom';

const AVATAR_COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500',
  'bg-emerald-500', 'bg-teal-600', 'bg-cyan-600',
  'bg-indigo-500', 'bg-violet-500', 'bg-pink-500',
];

function getAvatarColor(userId) {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function LeftSidebar({ userFullName, userId, username }) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: 'ri-home-5-fill', label: "Fil d'actualité", path: '/dashboard' },
    { icon: 'ri-user-line', label: 'Mon profil', path: '/profile' },
    { icon: 'ri-article-line', label: 'Mes articles', path: '/my-articles' },
    { icon: 'ri-group-line', label: 'Amis', path: '/friends' },
    { icon: 'ri-settings-3-line', label: 'Paramètres', path: '/dashboard' },
  ];

  return (
    <aside className="w-72 flex-shrink-0 sticky top-20 self-start">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-3">
        <div className="h-16 bg-blue-900"></div>
        <div className="px-4 pb-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg border-4 border-white -mt-7 ${getAvatarColor(userId)}`}>
            {getInitials(userFullName)}
          </div>
          <p className="font-bold text-gray-900 mt-2 text-sm">{userFullName}</p>
          <p className="text-xs text-gray-400">@{username}</p>
          <button
            onClick={() => navigate('/profile')}
            className="mt-3 w-full py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap border border-gray-200"
          >
            Voir mon profil
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 mb-3">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer text-sm font-medium whitespace-nowrap ${
              location.pathname === item.path
                ? 'bg-red-50 text-red-600'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <div
              className={`w-8 h-8 flex items-center justify-center rounded-lg ${
                location.pathname === item.path ? 'bg-red-100' : 'bg-gray-100'
              }`}
            >
              <i className={`${item.icon} text-base`}></i>
            </div>
            {item.label}
          </button>
        ))}
      </div>

      <button
        onClick={() => navigate('/articles/new')}
        className="w-full py-3 bg-red-600 text-white rounded-2xl font-bold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 hover:bg-red-700"
      >
        <i className="ri-add-circle-line text-lg"></i>
        Créer un article
      </button>
    </aside>
  );
}