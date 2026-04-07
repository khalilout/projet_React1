import { useState } from 'react';
import { mockApi } from '../../../services/mockApi';
import { useAuth } from '../../../contexts/AuthContext';

export default function SearchUsers({ onRequestSent }) {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sentRequests, setSentRequests] = useState(new Set());
  const [feedback, setFeedback] = useState(null);

  const handleSearch = async (value) => {
    setQuery(value);

    if (value.trim().length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const data = await mockApi.searchUsers(value, user.id);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (targetId) => {
    try {
      await mockApi.sendFriendRequest(user.id, targetId);
      setSentRequests((prev) => new Set(prev).add(targetId));
      setFeedback({ id: targetId, message: 'Demande envoyée !', type: 'success' });
      onRequestSent();
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      setFeedback({ id: targetId, message: err.message, type: 'error' });
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <div className="w-7 h-7 flex items-center justify-center">
          <i className="ri-search-line text-teal-600"></i>
        </div>
        Rechercher des utilisateurs
      </h2>

      <div className="relative mb-4">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none w-5 h-full">
          <i className="ri-search-line text-gray-400 text-sm"></i>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Rechercher par nom d'utilisateur..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
        />
        {loading && (
          <div className="absolute inset-y-0 right-3 flex items-center w-5 h-full">
            <i className="ri-loader-4-line text-gray-400 animate-spin text-sm"></i>
          </div>
        )}
      </div>

      {query.length >= 2 && results.length === 0 && !loading && (
        <div className="text-center py-6 text-sm text-gray-500">
          <div className="w-10 h-10 flex items-center justify-center mx-auto mb-2">
            <i className="ri-user-search-line text-2xl text-gray-300"></i>
          </div>
          Aucun utilisateur trouvé pour &quot;{query}&quot;
        </div>
      )}

      {results.length > 0 && (
        <ul className="space-y-2">
          {results.map((u) => (
            <li key={u.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-teal-50 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-teal-600 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-white">
                    {(String(u.fullName ?? '').charAt(0) || '?').toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{u.fullName}</p>
                  <p className="text-xs text-gray-500">@{u.username}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {feedback?.id === u.id && (
                  <span className={`text-xs font-medium ${feedback.type === 'success' ? 'text-teal-600' : 'text-red-500'}`}>
                    {feedback.message}
                  </span>
                )}
                <button type="button"
                  onClick={() => handleSendRequest(u.id)}
                  disabled={sentRequests.has(u.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                    sentRequests.has(u.id)
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-teal-600 text-white hover:bg-teal-700'
                  }`}
                >
                  <span className="w-4 h-4 flex items-center justify-center">
                    <i className={sentRequests.has(u.id) ? 'ri-check-line' : 'ri-user-add-line'}></i>
                  </span>
                  {sentRequests.has(u.id) ? 'Envoyée' : 'Inviter'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
