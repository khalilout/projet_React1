import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { mockApi } from '../../services/mockApi';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/feature/Navbar';
import PostCard from './components/PostCard';
import CreatePostBox from './components/CreatePostBox';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import { mockArticleImages } from '../../mocks/articles';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const loadData = useCallback(async () => {
    if (!user) return;

    try {
      const [data, friendsData] = await Promise.all([
        mockApi.getArticles(user.id),
        mockApi.getFriends(user.id),
      ]);

      const enriched = data.map((a) => ({
        ...a,
        image: mockArticleImages[a.id],
      }));

      setArticles(enriched);
      setFriends(friendsData);
    } catch (err) {
      console.warn('Erreur chargement:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadData();
  }, [user, navigate, loadData]);

  const handleDelete = async (id) => {
    if (!user) return;
    await mockApi.deleteArticle(id, user.id);
    setArticles((prev) => prev.filter((a) => a.id !== id));
  };

  const filteredArticles = articles.filter((a) => {
    if (filter === 'mine') return String(a?.author?.id ?? '') === String(user?.id ?? '');
    if (filter === 'friends') return String(a?.author?.id ?? '') !== String(user?.id ?? '');
    return true;
  });

  const trendingPosts = [...articles]
    .sort((a, b) => b.likesCount - a.likesCount)
    .slice(0, 4)
    .map((a) => ({
      id: a.id,
      title: a.title,
      likesCount: a.likesCount,
      author: a?.author?.fullName ?? 'Utilisateur',
    }));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-900 border-t-red-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-blue-900 font-medium text-sm">Chargement du fil...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-6 flex gap-5">
        {user && (
          <LeftSidebar
            userFullName={user.fullName}
            userId={user.id}
            username={user.username}
          />
        )}

        <main className="flex-1 min-w-0 space-y-4">
          {user && <CreatePostBox userFullName={user.fullName} userId={user.id} />}

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-1.5 flex gap-1">
            {[
              { key: 'all', label: 'Tout', icon: 'ri-apps-line' },
              { key: 'mine', label: 'Mes posts', icon: 'ri-user-line' },
              { key: 'friends', label: 'Amis', icon: 'ri-group-line' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all cursor-pointer text-sm font-semibold whitespace-nowrap ${
                  filter === f.key
                    ? 'bg-blue-900 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                <i className={f.icon}></i>
                {f.label}
              </button>
            ))}
          </div>

          {filteredArticles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-newspaper-line text-4xl text-gray-300"></i>
              </div>
              <h3 className="text-lg font-bold text-gray-700 mb-2">Aucun post pour l&apos;instant</h3>
              <p className="text-gray-400 text-sm mb-5">
                {filter === 'mine'
                  ? "Vous n'avez pas encore publié"
                  : filter === 'friends'
                  ? "Vos amis n'ont rien publié"
                  : 'Commencez à publier ou ajoutez des amis'}
              </p>
              <button
                onClick={() => navigate('/articles/new')}
                className="px-6 py-2.5 bg-red-600 text-white rounded-xl font-semibold text-sm cursor-pointer whitespace-nowrap hover:bg-red-700 transition-colors"
              >
                <i className="ri-add-line mr-1.5"></i>
                Créer un post
              </button>
            </div>
          ) : (
            filteredArticles.map((article) => (
              <PostCard
                key={article.id}
                post={article}
                currentUserId={user?.id || ''}
                onDelete={handleDelete}
              />
            ))
          )}
        </main>

        <RightSidebar friends={friends} trendingPosts={trendingPosts} />
      </div>
    </div>
  );
}
