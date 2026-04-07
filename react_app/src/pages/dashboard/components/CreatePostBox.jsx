import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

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

export default function CreatePostBox({ userFullName, userId }) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const firstName = String(userFullName ?? '').trim().split(' ').filter(Boolean)[0] ?? '';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      <div className="flex items-center gap-3">
        <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${getAvatarColor(userId)}`}>
          {getInitials(userFullName)}
        </div>
        <button
          type="button"
          onClick={() => navigate('/articles/new')}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className={`flex-1 text-left px-4 py-3 rounded-full border-2 transition-all cursor-pointer text-sm whitespace-nowrap ${
            hovered ? 'border-red-300 bg-red-50 text-red-500' : 'border-gray-200 bg-gray-50 text-gray-400'
          }`}
        >
          Quoi de neuf, {firstName} ?
        </button>
      </div>
      <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-100">
        <button
          type="button"
          onClick={() => navigate('/articles/new')}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
        >
          <i className="ri-image-line text-emerald-500 text-base"></i>
          Photo
        </button>
        <button
          type="button"
          onClick={() => navigate('/articles/new')}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
        >
          <i className="ri-article-line text-red-500 text-base"></i>
          Article
        </button>
        <button
          type="button"
          onClick={() => navigate('/articles/new')}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
        >
          <i className="ri-emotion-happy-line text-amber-500 text-base"></i>
          Humeur
        </button>
      </div>
    </div>
  );
}
