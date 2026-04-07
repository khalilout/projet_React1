import { useState, useEffect } from 'react';
import { mockApi } from '../../../services/mockApi';
import { useAuth } from '../../../contexts/AuthContext';

export default function FriendsList({ refreshTrigger }) {
  const { user } = useAuth();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadFriends();
  }, [refreshTrigger]);

  const loadFriends = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await mockApi.getFriends(user.id);
      setFriends(data);
    } catch {
      setFriends([]);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleRemove = async (friendId) => {
    setProcessingId(friendId);
    try {
      await mockApi.removeFriend(user.id, friendId);
      setFriends((prev) => prev.filter((f) => f.id !== friendId));
      showToast('Ami supprimé avec succès', 'success');
    } catch {
      showToast('Une erreur est survenue', 'error');
    } finally {
      setProcessingId(null);
      setConfirmAction(null);
    }
  };

  const handleBlock = async (friendId) => {
    setProcessingId(friendId);
    try {
      await mockApi.blockUser(user.id, friendId);
      setFriends((prev) => prev.filter((f) => f.id !== friendId));
      showToast('Utilisateur bloqué', 'success');
    } catch {
      showToast('Une erreur est survenue', 'error');
    } finally {
      setProcessingId(null);
      setConfirmAction(null);
    }
  };

  const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(dateString));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6 relative">
      {toast && (
        <div
          className={`absolute top-4 right-4 px-4 py-2 rounded-lg text-sm font-medium shadow-md z-10 flex items-center gap-2 ${
            toast.type === 'success' ? 'bg-teal-600 text-white' : 'bg-red-500 text-white'
          }`}
        >
          <div className="w-4 h-4 flex items-center justify-center">
            <i className={toast.type === 'success' ? 'ri-check-line' : 'ri-error-warning-line'}></i>
          </div>
          {toast.message}
        </div>
      )}

      <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <div className="w-7 h-7 flex items-center justify-center">
          <i className="ri-group-line text-teal-600"></i>
        </div>
        Mes amis
        <span className="ml-auto text-xs text-gray-400 font-normal">
          {friends.length} ami{friends.length !== 1 ? 's' : ''}
        </span>
      </h2>

      {loading ? (
        <div className="flex justify-center py-8">
          <i className="ri-loader-4-line text-2xl text-teal-500 animate-spin"></i>
        </div>
      ) : friends.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3">
            <i className="ri-group-line text-3xl text-gray-200"></i>
          </div>
          <p className="text-sm text-gray-500">Vous n&apos;avez pas encore d&apos;amis</p>
          <p className="text-xs text-gray-400 mt-1">Recherchez des utilisateurs pour les inviter</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {friends.map((friend) => (
            <li
              key={`${friend.id}-${confirmAction?.id === friend.id ? confirmAction.type : 'default'}`}
              className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-white">
                    {(String(friend.fullName ?? '').charAt(0) || '?').toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{friend.fullName}</p>
                  <p className="text-xs text-gray-500">
                    @{friend.username} · Ami depuis {formatDate(friend.friendshipDate)}
                  </p>
                </div>
              </div>

              {confirmAction?.id === friend.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600 mr-1">
                    {confirmAction.type === 'remove' ? 'Supprimer ?' : 'Bloquer ?'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      confirmAction.type === 'remove' ? handleRemove(friend.id) : handleBlock(friend.id)
                    }
                    disabled={processingId === friend.id}
                    className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600 transition-all whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    Confirmer
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-200 transition-all whitespace-nowrap cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button
                    type="button"
                    onClick={() => setConfirmAction({ id: friend.id, type: 'remove' })}
                    className="flex items-center gap-1 px-3 py-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer"
                    title="Supprimer cet ami"
                  >
                    <span className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-user-unfollow-line"></i>
                    </span>
                    Supprimer
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction({ id: friend.id, type: 'block' })}
                    className="flex items-center gap-1 px-3 py-1.5 text-gray-500 hover:bg-orange-50 hover:text-orange-600 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer"
                    title="Bloquer cet utilisateur"
                  >
                    <span className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-forbid-line"></i>
                    </span>
                    Bloquer
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
