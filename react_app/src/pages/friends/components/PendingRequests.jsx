import { useState, useEffect } from 'react';
import { mockApi } from '../../../services/mockApi';
import { useAuth } from '../../../contexts/AuthContext';

export default function PendingRequests({ refreshTrigger, onAccepted }) {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    loadRequests();
  }, [refreshTrigger]);

  const loadRequests = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await mockApi.getPendingRequests(user.id);
      setRequests(data);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requesterId) => {
    setProcessingId(requesterId);
    try {
      await mockApi.acceptFriendRequest(user.id, requesterId);
      setRequests((prev) => prev.filter((r) => r.id !== requesterId));
      onAccepted();
    } catch {
      // silently fail
    } finally {
      setProcessingId(null);
    }
  };

  const handleDecline = async (requesterId) => {
    setProcessingId(requesterId);
    try {
      await mockApi.removeFriend(user.id, requesterId);
      setRequests((prev) => prev.filter((r) => r.id !== requesterId));
    } catch {
      // silently fail
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
    }).format(new Date(dateString));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <div className="w-7 h-7 flex items-center justify-center">
          <i className="ri-user-received-line text-teal-600"></i>
        </div>
        Demandes reçues
        {requests.length > 0 && (
          <span className="ml-auto bg-teal-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            {requests.length}
          </span>
        )}
      </h2>

      {loading ? (
        <div className="flex justify-center py-6">
          <i className="ri-loader-4-line text-2xl text-teal-500 animate-spin"></i>
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-6">
          <div className="w-10 h-10 flex items-center justify-center mx-auto mb-2">
            <i className="ri-inbox-line text-2xl text-gray-300"></i>
          </div>
          <p className="text-sm text-gray-500">Aucune demande en attente</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {requests.map((req) => (
            <li
              key={req.id}
              className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-100"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-amber-500 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-white">
                    {(String(req.fullName ?? '').charAt(0) || '?').toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{req.fullName}</p>
                  <p className="text-xs text-gray-500">
                    @{req.username} · {formatDate(req.requestDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAccept(req.id)}
                  disabled={processingId === req.id}
                  className="flex items-center gap-1 px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-medium hover:bg-teal-700 transition-all whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  <span className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-check-line"></i>
                  </span>
                  Accepter
                </button>
                <button
                  type="button"
                  onClick={() => handleDecline(req.id)}
                  disabled={processingId === req.id}
                  className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-200 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-50 transition-all whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  <span className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-close-line"></i>
                  </span>
                  Refuser
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
