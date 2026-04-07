import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { mockApi } from '../../services/mockApi';
import { mockArticleImages } from '../../mocks/articles';
import Navbar from '../../components/feature/Navbar';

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
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 604800) return `Il y a ${Math.floor(diff / 86400)} j`;
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

function getExcerpt(content, max = 180) {
  const text = content.replace(/<[^>]*>/g, '');
  return text.length > max ? text.substring(0, max) + '...' : text;
}

export default function MyArticlesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState(null);
  const [shareStatus, setShareStatus] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadArticles();
  }, [user, navigate]);

  const loadArticles = async () => {
    setLoading(true);
    try {
      const userArticles = await mockApi.getArticlesByAuthor(user.id);
      setArticles(userArticles);
    } catch (error) {
      console.warn('Erreur chargement articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (e, articleId) => {
    e.stopPropagation();
    setArticleToDelete(articleId);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!articleToDelete) return;
    try {
      await mockApi.deleteArticle(articleToDelete, user.id);
      setArticles(articles.filter((a) => a.id !== articleToDelete));
      setDeleteModalOpen(false);
      setArticleToDelete(null);
    } catch (error) {
      console.warn('Erreur suppression:', error);
    }
  };

  const handleToggleLike = async (e, articleId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await mockApi.toggleLike(articleId);
      setArticles((prev) =>
        prev.map((a) => (a.id === articleId ? { ...a, isLiked: res.liked, likesCount: res.likesCount } : a))
      );
    } catch {
      // ignore
    }
  };

  const handleShare = async (e, articleId) => {
    e.stopPropagation();

    const base = typeof __BASE_PATH__ !== 'undefined' ? __BASE_PATH__ : '/';
    const normalizedBase = base === '/' ? '' : base.replace(/\/$/, '');
    const url = `${window.location.origin}${normalizedBase}/articles/${articleId}`;

    try {
      if (navigator.share) {
        await navigator.share({ title: 'Article', url });
        setShareStatus({ id: articleId, status: 'shared' });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setShareStatus({ id: articleId, status: 'copied' });
      } else {
        window.prompt('Copiez ce lien :', url);
        setShareStatus({ id: articleId, status: 'copied' });
      }
    } catch {
      // ignore
    } finally {
      setTimeout(() => setShareStatus(null), 1500);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-56px)]">
          <div className="w-10 h-10 border-4 border-blue-900 border-t-red-600 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="h-20 bg-blue-900"></div>
          <div className="px-5 pb-5">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl border-4 border-white -mt-8 ${getAvatarColor(user?.id || '')}`}>
              {getInitials(user?.fullName || '')}
            </div>
            <div className="mt-2 flex items-end justify-between">
              <div>
                <h1 className="text-lg font-black text-gray-900">{user?.fullName}</h1>
                <p className="text-sm text-gray-400">@{user?.username}</p>
                <p className="text-xs text-gray-500 mt-1">
                  <i className="ri-article-line mr-1 text-red-500"></i>
                  {articles.length} article{articles.length !== 1 ? 's' : ''} publié{articles.length !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={() => navigate('/articles/new')}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-all cursor-pointer whitespace-nowrap shadow-sm"
              >
                <i className="ri-add-line"></i>
                Nouveau post
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-1.5 flex gap-1">
          <button className="flex-1 py-2.5 rounded-xl bg-blue-900 text-white text-sm font-bold whitespace-nowrap cursor-pointer">
            <i className="ri-article-line mr-1.5"></i>
            Mes posts
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 text-sm font-semibold whitespace-nowrap cursor-pointer transition-all"
          >
            <i className="ri-home-5-line mr-1.5"></i>
            Fil d&apos;actualité
          </button>
        </div>

        {articles.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-quill-pen-line text-4xl text-gray-300"></i>
            </div>
            <h3 className="text-lg font-bold text-gray-700 mb-2">Aucun post pour l&apos;instant</h3>
            <p className="text-gray-400 text-sm mb-5">Partagez vos idées avec votre réseau</p>
            <button
              onClick={() => navigate('/articles/new')}
              className="px-6 py-2.5 bg-red-600 text-white rounded-xl font-bold text-sm cursor-pointer whitespace-nowrap hover:bg-red-700 transition-colors"
            >
              <i className="ri-add-line mr-1.5"></i>
              Créer mon premier post
            </button>
          </div>
        ) : (
          articles.map((article) => {
            const image = mockArticleImages[article.id];
            const likesCount = article.likesCount || 0;
            const commentsCount = article.commentsCount || 0;

            return (
              <div
                key={article.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex items-center justify-between px-5 pt-5 pb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0 ${getAvatarColor(user?.id || '')}`}>
                      {getInitials(user?.fullName || '')}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{user?.fullName}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs text-gray-400">{timeAgo(article.createdAt)}</span>
                        <span className="text-gray-300 text-xs">·</span>
                        <span className={`text-xs flex items-center gap-0.5 ${article.isPublic ? 'text-emerald-600' : 'text-gray-400'}`}>
                          <i className={`ri-${article.isPublic ? 'global' : 'lock'}-line text-xs`}></i>
                          {article.isPublic ? 'Public' : 'Privé'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/articles/${article.id}/edit`);
                      }}
                      className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-blue-900 hover:bg-blue-50 rounded-full transition-all cursor-pointer"
                      title="Modifier"
                    >
                      <i className="ri-edit-line text-sm"></i>
                    </button>
                    <button
                      onClick={(e) => handleDeleteClick(e, article.id)}
                      className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all cursor-pointer"
                      title="Supprimer"
                    >
                      <i className="ri-delete-bin-line text-sm"></i>
                    </button>
                  </div>
                </div>

                <div
                  className="px-5 pb-3 cursor-pointer"
                  onClick={() => navigate(`/articles/${article.id}`)}
                >
                  <h2 className="font-bold text-gray-900 text-base mb-1 hover:text-red-600 transition-colors">
                    {article.title}
                  </h2>
                  <p className="text-gray-600 text-sm leading-relaxed">{getExcerpt(article.content)}</p>
                </div>

                {image && (
                  <div
                    className="mx-5 mb-3 rounded-xl overflow-hidden h-44 bg-gray-100 cursor-pointer"
                    onClick={() => navigate(`/articles/${article.id}`)}
                  >
                    <img
                      src={image}
                      alt={article.title}
                      className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}

                <div className="px-5 py-2 flex items-center justify-between border-t border-gray-50">
                  <div className="flex items-center gap-1">
                    {likesCount > 0 && (
                      <>
                        <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                          <i className="ri-heart-fill text-white text-xs"></i>
                        </div>
                        <span className="text-xs text-gray-500 ml-1">{likesCount}</span>
                      </>
                    )}
                  </div>
                  {commentsCount > 0 && (
                    <span
                      className="text-xs text-gray-400 cursor-pointer hover:underline"
                      onClick={() => navigate(`/articles/${article.id}`)}
                    >
                      {commentsCount} commentaire{commentsCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <div className="px-3 py-1 border-t border-gray-100 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleToggleLike(e, article.id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
                  >
                    <i className={`${article.isLiked ? 'ri-heart-fill text-red-600' : 'ri-heart-line'} text-base`}></i>
                    J&apos;aime
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/articles/${article.id}?focus=comment#comment-input`)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
                  >
                    <i className="ri-chat-3-line text-base"></i>
                    Commenter
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleShare(e, article.id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
                  >
                    <i className="ri-share-forward-line text-base"></i>
                    {shareStatus?.id === article.id && shareStatus?.status === 'copied' ? 'Lien copié' : 'Partager'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-alert-line text-3xl text-red-600"></i>
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Supprimer ce post ?</h3>
            <p className="text-gray-500 text-center mb-6 text-sm">
              Cette action est irréversible. Le post et tous ses commentaires seront définitivement supprimés.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setArticleToDelete(null);
                }}
                className="flex-1 px-4 py-2.5 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer font-semibold text-sm whitespace-nowrap"
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors cursor-pointer font-bold text-sm whitespace-nowrap"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
