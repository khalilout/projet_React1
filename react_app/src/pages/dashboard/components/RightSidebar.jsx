import { useNavigate } from 'react-router-dom';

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
  return safeName.split(' ').filter(Boolean).map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function RightSidebar({ friends, trendingPosts }) {
  const navigate = useNavigate();

  return (
    <aside className="w-72 flex-shrink-0 sticky top-20 self-start space-y-3">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-900 text-sm">Contacts</h3>
          <button
            type="button"
            onClick={() => navigate('/friends')}
            className="text-xs text-red-600 hover:underline cursor-pointer whitespace-nowrap font-semibold"
          >
            Voir tous
          </button>
        </div>

        {friends.length === 0 ? (
          <div className="text-center py-4">
            <i className="ri-group-line text-3xl text-gray-300"></i>
            <p className="text-xs text-gray-400 mt-1">Aucun ami pour l&apos;instant</p>
            <button
              type="button"
              onClick={() => navigate('/friends')}
              className="mt-2 text-xs text-red-600 font-semibold hover:underline cursor-pointer whitespace-nowrap"
            >
              Trouver des amis
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {friends.slice(0, 6).map((friend) => (
              <div key={friend.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-all">
                <div className="relative">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs ${getAvatarColor(friend.id)}`}>
                    {getInitials(friend.fullName)}
                  </div>
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{friend.fullName}</p>
                  <p className="text-xs text-gray-400 truncate">@{friend.username}</p>
                </div>
                <button type="button" className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all cursor-pointer">
                  <i className="ri-message-3-line text-sm"></i>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
