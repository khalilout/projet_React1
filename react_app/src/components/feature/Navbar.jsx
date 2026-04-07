import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const AVATAR_COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500',
  'bg-emerald-500', 'bg-teal-600', 'bg-cyan-600',
  'bg-indigo-500', 'bg-violet-500', 'bg-pink-500',
];

function getAvatarColor(userId) {
  const id = String(userId ?? '');
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name) {
  const safeName = String(name ?? '').trim();
  if (!safeName) return '?';
  return safeName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    const pathname = location.pathname;

    if (path === '/my-articles') {
      return pathname === '/my-articles' || pathname.startsWith('/articles');
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const navItems = [
    {
      path: '/dashboard',
      icon: 'ri-home-5-fill',
      iconOff: 'ri-home-5-line',
      label: 'Accueil',
      color: 'text-blue-700',
      hoverBg: 'hover:bg-blue-50',
      underline: 'bg-blue-700',
    },
    {
      path: '/my-articles',
      icon: 'ri-article-fill',
      iconOff: 'ri-article-line',
      label: 'Articles',
      color: 'text-red-600',
      hoverBg: 'hover:bg-red-50',
      underline: 'bg-red-600',
    },
    {
      path: '/friends',
      icon: 'ri-group-fill',
      iconOff: 'ri-group-line',
      label: 'Amis',
      color: 'text-emerald-600',
      hoverBg: 'hover:bg-emerald-50',
      underline: 'bg-emerald-600',
    },
  ];

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-200">
      <div className="px-4">
        <div className="flex items-center justify-between h-14 gap-4">

          {/* Logo */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 cursor-pointer flex-shrink-0"
          >
            <span className="flex h-9 w-9 overflow-hidden rounded-xl shadow-sm">
              <span className="flex-1 bg-blue-900"></span>
            </span>
            <span className="text-lg font-black text-gray-900 tracking-tight whitespace-nowrap hidden sm:block">
             Blogify
            </span>
          </button>

          {/* Barre de recherche */}
          {user && (
            <div className="flex-1 max-w-xs hidden md:block">
              <div className="relative">
                <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-full text-sm outline-none focus:bg-white focus:ring-2 focus:ring-red-300 transition-all"
                />
              </div>
            </div>
          )}

          {/* Navigation centrale (icônes) */}
          {user && (
            <div className="flex items-center gap-1">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  title={item.label}
                  className={`relative px-4 py-2 rounded-xl transition-all cursor-pointer group whitespace-nowrap flex flex-col items-center justify-center gap-0.5 ${
                    isActive(item.path) ? item.color : `${item.color} ${item.hoverBg}`
                  }`}
                >
                  <span className="w-6 h-6 flex items-center justify-center">
                    <i className={`${isActive(item.path) ? item.icon : item.iconOff} text-xl`}></i>
                  </span>
                  <span className="text-[11px] font-semibold leading-none">{item.label}</span>
                  {isActive(item.path) && (
                    <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-0.5 ${item.underline} rounded-full`}></span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Droite : actions + avatar */}
          {user && (
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Créer */}
              <button
                type="button"
                onClick={() => navigate('/articles/new')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold text-xs transition-all cursor-pointer whitespace-nowrap shadow-sm"
              >
                <i className="ri-add-line text-sm"></i>
                Publier
              </button>

              {/* Notifications */}
              <button type="button" className="relative w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-full transition-all cursor-pointer">
                <i className="ri-notification-3-line text-lg"></i>
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              {/* Avatar + menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs cursor-pointer transition-all ring-2 ${
                    menuOpen ? 'ring-red-400' : 'ring-transparent hover:ring-gray-300'
                  } ${getAvatarColor(user.id)}`}
                >
                  {getInitials(user.fullName)}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-12 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 w-56">
                    {/* Profil */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${getAvatarColor(user.id)}`}>
                          {getInitials(user.fullName)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 text-sm">{user.fullName}</p>
                          <p className="text-xs text-gray-400">@{user.username}</p>
                        </div>
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          navigate('/profile');
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-user-line text-gray-400 text-base"></i>
                        Mon profil
                      </button>

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          navigate('/my-articles');
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-article-line text-gray-400 text-base"></i>
                        Mes articles
                      </button>

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          navigate('/friends');
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-group-line text-gray-400 text-base"></i>
                        Mes amis
                      </button>
                    </div>

                    <div className="border-t border-gray-100 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-logout-box-line text-base"></i>
                        Se déconnecter
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Non connecté */}
          {!user && (
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 bg-blue-900 text-white rounded-xl font-semibold text-sm cursor-pointer whitespace-nowrap hover:bg-blue-800 transition-colors"
            >
              Connexion
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
