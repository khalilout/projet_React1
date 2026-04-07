import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../../components/feature/Navbar';
import SearchUsers from './components/SearchUsers';
import PendingRequests from './components/PendingRequests';
import FriendsList from './components/FriendsList';
import { mockApi } from '../../services/mockApi';

export default function FriendsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('friends');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loadingBlocked, setLoadingBlocked] = useState(false);
  const [unblockingId, setUnblockingId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadPendingCount();
  }, [user, navigate]);

  useEffect(() => {
    if (activeTab === 'blocked') loadBlockedUsers();
  }, [activeTab]);

  const loadPendingCount = async () => {
    if (!user) return;
    try {
      const data = await mockApi.getPendingRequests(user.id);
      setPendingCount(data.length);
    } catch {
      setPendingCount(0);
    }
  };

  const loadBlockedUsers = async () => {
    if (!user) return;
    setLoadingBlocked(true);
    try {
      const data = await mockApi.getBlockedUsers(user.id);
      setBlockedUsers(data);
    } catch {
      setBlockedUsers([]);
    } finally {
      setLoadingBlocked(false);
    }
  };

  const handleRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
    loadPendingCount();
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleUnblock = async (blockedUserId) => {
    if (!user) return;
    setUnblockingId(blockedUserId);
    try {
      await mockApi.unblockUser(user.id, blockedUserId);
      setBlockedUsers((prev) => prev.filter((u) => u.id !== blockedUserId));
      showToast('Utilisateur débloqué avec succès', 'success');
    } catch {
      showToast('Une erreur est survenue', 'error');
    } finally {
      setUnblockingId(null);
    }
  };

  const tabs = [
    { key: 'friends', label: 'Mes amis', icon: 'ri-group-line' },
    { key: 'requests', label: 'Demandes', icon: 'ri-user-received-line', badge: pendingCount },
    { key: 'search', label: 'Rechercher', icon: 'ri-search-line' },
    { key: 'blocked', label: 'Bloqués', icon: 'ri-forbid-line' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {toast && (
        <div
          className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-xl text-sm font-semibold shadow-xl flex items-center gap-2 transition-all ${
            toast.type === 'success' ? 'bg-blue-900 text-white' : 'bg-red-600 text-white'
          }`}
        >
          <div className="w-5 h-5 flex items-center justify-center">
            <i className={toast.type === 'success' ? 'ri-check-line' : 'ri-error-warning-line'}></i>
          </div>
          {toast.message}
        </div>
      )}

      <div className="relative bg-blue-900 overflow-hidden">
        <img
          src="https://readdy.ai/api/search-image?query=group%20of%20diverse%20friends%20laughing%20together%20warm%20light%20bokeh%20background%20friendship%20concept%20lifestyle%20photography%20soft%20colors&width=1400&height=200&seq=friends-banner-01&orientation=landscape"
          alt="banner"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-20"
        />
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-red-600"></div>
        <div className="relative max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-bold text-white mb-1">Gestion des amis</h1>
          <p className="text-blue-200 text-sm">Gérez vos amis, demandes d&apos;invitation et utilisateurs bloqués</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex gap-1 bg-white border border-gray-100 rounded-xl p-1 mb-6 shadow-sm w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-blue-50 hover:text-blue-900'
              }`}
            >
              <span className="w-4 h-4 flex items-center justify-center">
                <i className={tab.icon}></i>
              </span>
              {tab.label}
              {'badge' in tab && tab.badge > 0 && (
                <span
                  className={`absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold ${
                    activeTab === tab.key ? 'bg-red-600 text-white' : 'bg-red-600 text-white'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {activeTab === 'friends' && <FriendsList refreshTrigger={refreshTrigger} />}
          {activeTab === 'requests' && (
            <PendingRequests refreshTrigger={refreshTrigger} onAccepted={handleRefresh} />
          )}
          {activeTab === 'search' && <SearchUsers onRequestSent={handleRefresh} />}

          {activeTab === 'blocked' && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h2 className="text-base font-bold text-blue-900 flex items-center gap-2">
                  <div className="w-7 h-7 flex items-center justify-center">
                    <i className="ri-forbid-line text-red-600"></i>
                  </div>
                  Utilisateurs bloqués
                </h2>
                <span className="text-xs text-gray-400 font-medium bg-white px-2.5 py-1 rounded-full border border-gray-200">
                  {blockedUsers.length} bloqué{blockedUsers.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="p-6">
                {loadingBlocked ? (
                  <div className="flex justify-center py-8">
                    <div className="w-8 h-8 border-4 border-blue-900 border-t-red-600 rounded-full animate-spin"></div>
                  </div>
                ) : blockedUsers.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
                      <i className="ri-shield-check-line text-3xl text-blue-900"></i>
                    </div>
                    <p className="text-sm font-medium text-gray-600">Aucun utilisateur bloqué</p>
                    <p className="text-xs text-gray-400 mt-1">Votre liste de blocage est vide</p>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {blockedUsers.map((u) => (
                      <li key={u.id} className="flex items-center justify-between p-3.5 rounded-xl bg-red-50 border border-red-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                            <span className="text-sm font-bold text-white">
                              {(String(u.fullName ?? '').charAt(0) || '?').toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{u.fullName}</p>
                            <p className="text-xs text-gray-400">@{u.username}</p>
                          </div>
                        </div>
                        <button type="button"
                          onClick={() => handleUnblock(u.id)}
                          disabled={unblockingId === u.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-blue-900 rounded-lg text-xs font-semibold hover:bg-blue-50 transition-all whitespace-nowrap cursor-pointer disabled:opacity-50"
                        >
                          <span className="w-4 h-4 flex items-center justify-center">
                            <i className={unblockingId === u.id ? 'ri-loader-4-line animate-spin' : 'ri-lock-unlock-line'}></i>
                          </span>
                          Débloquer
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
