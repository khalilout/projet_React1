import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { mockApi } from '../../services/mockApi';
import { mockArticleImages } from '../../mocks/articles';
import Navbar from '../../components/feature/Navbar';
import CoverPhoto from './components/CoverPhoto';
import ProfileStats from './components/ProfileStats';

interface Article {
  id: string;
  title: string;
  content: string;
  authorId: string;
  isPublic: boolean;
  allowComments: boolean;
  createdAt: string;
  updatedAt: string;
  likesCount?: number;
  commentsCount?: number;
  isLiked?: boolean;
  author?: ProfileUser;
}

interface ProfileUser {
  id: string;
  username: string;
  fullName: string;
  createdAt: string;
}

const AVATAR_COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500',
  'bg-emerald-500', 'bg-teal-600', 'bg-cyan-600',
  'bg-indigo-500', 'bg-violet-500', 'bg-pink-500',
];

const DEFAULT_COVER = 'https://readdy.ai/api/search-image?query=abstract%20geometric%20pattern%20deep%20navy%20blue%20red%20white%20minimalist%20modern%20background%20texture%20elegant%20professional&width=1200&height=320&seq=cover-01&orientation=landscape';

function getAvatarColor(userId: string) {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function timeAgo(dateString: string) {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 604800) return `Il y a ${Math.floor(diff / 86400)} j`;
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

function getExcerpt(content: string, max = 180) {
  const text = content.replace(/<[^>]*>/g, '');
  return text.length > max ? text.substring(0, max) + '...' : text;
}

type TabType = 'posts' | 'about';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser } = useAuth();

  const [profileUser, setProfileUser] = useState<ProfileUser | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('posts');
  const [coverUrl, setCoverUrl] = useState<string>(DEFAULT_COVER);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<string | null>(null);
  const [bio, setBio] = useState('Passionné(e) de partage et d\'écriture. J\'aime explorer de nouvelles idées et les partager avec ma communauté. ✍️');
  const [editingBio, setEditingBio] = useState(false);
  const [bioInput, setBioInput] = useState(bio);
  const [shareStatus, setShareStatus] = useState<{ id: string; status: 'copied' | 'shared' } | null>(null);

  const targetUserId = userId || currentUser?.id || '';
  const isOwner = currentUser?.id === targetUserId;

  useEffect(() => {
    if (!currentUser) { navigate('/login'); return; }
    loadProfile();
  }, [currentUser, targetUserId, navigate]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const [userData, userArticles, userFriends] = await Promise.all([
        mockApi.getUserById(targetUserId),
        mockApi.getArticlesByAuthor(targetUserId),
        mockApi.getFriends(targetUserId),
      ]);
      setProfileUser(userData);
      setArticles(userArticles);
      setFriends(userFriends);

      // Charger la couverture depuis le localStorage
      const savedCover = localStorage.getItem(`cover_${targetUserId}`);
      if (savedCover) setCoverUrl(savedCover);
      const savedBio = localStorage.getItem(`bio_${targetUserId}`);
      if (savedBio) { setBio(savedBio); setBioInput(savedBio); }
    } catch (error) {
      console.warn('Erreur chargement profil:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeCover = (url: string) => {
    setCoverUrl(url);
    localStorage.setItem(`cover_${targetUserId}`, url);
  };

  const handleSaveBio = () => {
    setBio(bioInput);
    localStorage.setItem(`bio_${targetUserId}`, bioInput);
    setEditingBio(false);
  };

  const handleToggleLike = async (e: React.MouseEvent, articleId: string) => {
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

  const handleShare = async (e: React.MouseEvent, articleId: string) => {
    e.stopPropagation();

    const base = typeof (globalThis as any).__BASE_PATH__ !== 'undefined' ? (globalThis as any).__BASE_PATH__ : '/';
    const normalizedBase = base === '/' ? '' : String(base).replace(/\/$/, '');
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

  const handleDeleteClick = (e: React.MouseEvent, articleId: string) => {
    e.stopPropagation();
    setArticleToDelete(articleId);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!articleToDelete) return;
    try {
      await mockApi.deleteArticle(articleToDelete, currentUser!.id);
      setArticles(articles.filter(a => a.id !== articleToDelete));
      setDeleteModalOpen(false);
      setArticleToDelete(null);
    } catch (error) {
      console.warn('Erreur suppression:', error);
    }
  };

  // Calcul des statistiques
  const likesReceived = articles.reduce((acc, a: any) => acc + (a.likesCount || 0), 0);
  const commentsReceived = articles.reduce((acc, a: any) => acc + (a.commentsCount || 0), 0);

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

  if (!profileUser) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-56px)]">
          <p className="text-gray-500">Utilisateur introuvable.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Colonne principale */}
          <div className="flex-1 min-w-0 space-y-4">

            {/* Carte profil principale */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <CoverPhoto
                coverUrl={coverUrl}
                avatarColor={getAvatarColor(profileUser.id)}
                initials={getInitials(profileUser.fullName)}
                fullName={profileUser.fullName}
                username={profileUser.username}
                isOwner={isOwner}
                onChangeCover={handleChangeCover}
              />

              {/* Infos profil */}
              <div className="px-6 pt-3 pb-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-2xl font-black text-gray-900 leading-tight">{profileUser.fullName}</h1>
                    <p className="text-sm text-gray-400 mt-0.5">@{profileUser.username}</p>

                    {/* Bio */}
                    {editingBio ? (
                      <div className="mt-3 flex flex-col gap-2">
                        <textarea
                          value={bioInput}
                          onChange={e => setBioInput(e.target.value)}
                          maxLength={200}
                          rows={3}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 resize-none focus:outline-none focus:border-blue-900"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={handleSaveBio}
                            className="px-4 py-1.5 bg-blue-900 text-white rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap hover:bg-blue-800 transition-colors"
                          >
                            Enregistrer
                          </button>
                          <button
                            onClick={() => { setEditingBio(false); setBioInput(bio); }}
                            className="px-4 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap hover:bg-gray-50 transition-colors"
                          >
                            Annuler
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex items-start gap-2">
                        <p className="text-sm text-gray-600 leading-relaxed max-w-md">{bio}</p>
                        {isOwner && (
                          <button
                            onClick={() => setEditingBio(true)}
                            className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-blue-900 cursor-pointer rounded-full hover:bg-blue-50 transition-all"
                            title="Modifier la bio"
                          >
                            <i className="ri-edit-line text-xs"></i>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Badges infos */}
                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      <span className="flex items-center gap-1.5 text-xs text-gray-500">
                        <i className="ri-calendar-line text-blue-900"></i>
                        Membre depuis {new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date(profileUser.createdAt))}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs text-gray-500">
                        <i className="ri-group-line text-red-600"></i>
                        {friends.length} ami{friends.length !== 1 ? 's' : ''}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs text-gray-500">
                        <i className="ri-article-line text-blue-900"></i>
                        {articles.length} article{articles.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  {/* Boutons d'action */}
                  <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                    {isOwner ? (
                      <button
                        onClick={() => navigate('/articles/new')}
                        className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-all cursor-pointer whitespace-nowrap shadow-sm"
                      >
                        <i className="ri-add-line"></i>
                        Nouveau post
                      </button>
                    ) : (
                      <button
                        className="flex items-center gap-1.5 px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl font-bold text-sm transition-all cursor-pointer whitespace-nowrap shadow-sm"
                      >
                        <i className="ri-user-add-line"></i>
                        Ajouter
                      </button>
                    )}
                  </div>
                </div>

                {/* Barre de progression popularité */}
                <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                      <i className="ri-fire-line text-red-500"></i>
                      Score d&apos;engagement
                    </span>
                    <span className="text-xs font-black text-blue-900">
                      {Math.min(100, Math.round((likesReceived * 3 + commentsReceived * 5 + articles.length * 10) / 2))} pts
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-red-600 transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.round((likesReceived * 3 + commentsReceived * 5 + articles.length * 10) / 2))}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-gray-400">Débutant</span>
                    <span className="text-[10px] text-gray-400">Expert</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Onglets */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-1.5 flex gap-1">
              <button
                onClick={() => setActiveTab('posts')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer transition-all ${activeTab === 'posts' ? 'bg-blue-900 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                <i className="ri-article-line mr-1.5"></i>
                Posts ({articles.length})
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer transition-all ${activeTab === 'about' ? 'bg-blue-900 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                <i className="ri-information-line mr-1.5"></i>
                À propos
              </button>
            </div>

            {/* Contenu onglet Posts */}
            {activeTab === 'posts' && (
              <div className="space-y-4">
                {articles.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="ri-quill-pen-line text-4xl text-gray-300"></i>
                    </div>
                    <h3 className="text-lg font-bold text-gray-700 mb-2">Aucun post pour l&apos;instant</h3>
                    <p className="text-gray-400 text-sm mb-5">Partagez vos idées avec votre réseau</p>
                    {isOwner && (
                      <button
                        onClick={() => navigate('/articles/new')}
                        className="px-6 py-2.5 bg-red-600 text-white rounded-xl font-bold text-sm cursor-pointer whitespace-nowrap hover:bg-red-700 transition-colors"
                      >
                        <i className="ri-add-line mr-1.5"></i>
                        Créer mon premier post
                      </button>
                    )}
                  </div>
                ) : (
                  articles.map((article) => {
                    const image = mockArticleImages[article.id];
                    const likesCount = (article as any).likesCount || 0;
                    const commentsCount = (article as any).commentsCount || 0;
                    return (
                      <div
                        key={article.id}
                        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200"
                      >
                        <div className="flex items-center justify-between px-5 pt-5 pb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0 ${getAvatarColor(profileUser.id)}`}>
                              {getInitials(profileUser.fullName)}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">{profileUser.fullName}</p>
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
                          {isOwner && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={(e) => { e.stopPropagation(); navigate(`/articles/${article.id}/edit`); }}
                                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-blue-900 hover:bg-blue-50 rounded-full transition-all cursor-pointer"
                              >
                                <i className="ri-edit-line text-sm"></i>
                              </button>
                              <button
                                onClick={(e) => handleDeleteClick(e, article.id)}
                                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all cursor-pointer"
                              >
                                <i className="ri-delete-bin-line text-sm"></i>
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="px-5 pb-3 cursor-pointer" onClick={() => navigate(`/articles/${article.id}`)}>
                          <h2 className="font-bold text-gray-900 text-base mb-1 hover:text-red-600 transition-colors">{article.title}</h2>
                          <p className="text-gray-600 text-sm leading-relaxed">{getExcerpt(article.content)}</p>
                        </div>

                        {image && (
                          <div className="mx-5 mb-3 rounded-xl overflow-hidden h-44 bg-gray-100 cursor-pointer" onClick={() => navigate(`/articles/${article.id}`)}>
                            <img src={image} alt={article.title} className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300" />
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
                            <span className="text-xs text-gray-400 cursor-pointer hover:underline" onClick={() => navigate(`/articles/${article.id}`)}>
                              {commentsCount} commentaire{commentsCount > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>

                        <div className="px-3 py-1 border-t border-gray-100 flex items-center gap-1">
                          <button type="button" onClick={(e) => handleToggleLike(e, article.id)} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap">
                            <i className={`${(article as any).isLiked ? 'ri-heart-fill text-red-600' : 'ri-heart-line'} text-base`}></i>J&apos;aime
                          </button>
                          <button type="button" onClick={() => navigate(`/articles/${article.id}?focus=comment#comment-input`)} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap">
                            <i className="ri-chat-3-line text-base"></i>Commenter
                          </button>
                          <button type="button" onClick={(e) => handleShare(e, article.id)} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap">
                            <i className="ri-share-forward-line text-base"></i>
                            {shareStatus?.id === article.id && shareStatus?.status === 'copied' ? 'Lien copié' : 'Partager'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Contenu onglet À propos */}
            {activeTab === 'about' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  <i className="ri-user-line text-blue-900"></i>
                  À propos de {profileUser.fullName}
                </h3>

                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl">
                    <div className="w-9 h-9 flex items-center justify-center bg-blue-900 rounded-lg flex-shrink-0">
                      <i className="ri-user-smile-line text-white text-base"></i>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-0.5">Nom complet</p>
                      <p className="text-sm font-bold text-gray-900">{profileUser.fullName}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-red-50 rounded-xl">
                    <div className="w-9 h-9 flex items-center justify-center bg-red-600 rounded-lg flex-shrink-0">
                      <i className="ri-at-line text-white text-base"></i>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-0.5">Nom d&apos;utilisateur</p>
                      <p className="text-sm font-bold text-gray-900">@{profileUser.username}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-9 h-9 flex items-center justify-center bg-gray-700 rounded-lg flex-shrink-0">
                      <i className="ri-calendar-check-line text-white text-base"></i>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-0.5">Membre depuis</p>
                      <p className="text-sm font-bold text-gray-900">
                        {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(profileUser.createdAt))}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-emerald-50 rounded-xl">
                    <div className="w-9 h-9 flex items-center justify-center bg-emerald-600 rounded-lg flex-shrink-0">
                      <i className="ri-quill-pen-line text-white text-base"></i>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-0.5">Bio</p>
                      <p className="text-sm text-gray-700 leading-relaxed">{bio}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar droite */}
          <aside className="w-72 flex-shrink-0 space-y-4 sticky top-20 self-start">
            {/* Statistiques */}
            <ProfileStats
              articlesCount={articles.length}
              friendsCount={friends.length}
              likesReceived={likesReceived}
              commentsReceived={commentsReceived}
              joinDate={profileUser.createdAt}
            />

            {/* Amis */}
            {friends.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <i className="ri-group-line text-red-600"></i>
                    Amis
                  </h3>
                  <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{friends.length}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {friends.slice(0, 9).map((friend) => (
                    <button
                      key={friend.id}
                      onClick={() => navigate(`/profile/${friend.id}`)}
                      className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-gray-50 transition-all cursor-pointer group"
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm ${getAvatarColor(friend.id)}`}>
                        {getInitials(friend.fullName)}
                      </div>
                      <span className="text-[10px] text-gray-600 font-medium text-center leading-tight group-hover:text-blue-900 transition-colors line-clamp-2">
                        {friend.fullName.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
                {friends.length > 9 && (
                  <button
                    onClick={() => navigate('/friends')}
                    className="mt-3 w-full py-2 text-xs text-blue-900 font-semibold hover:bg-blue-50 rounded-xl transition-all cursor-pointer whitespace-nowrap"
                  >
                    Voir tous les amis
                  </button>
                )}
              </div>
            )}

            {/* Navigation rapide */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <div className="space-y-1">
                <button type="button" onClick={() => navigate('/dashboard')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 transition-all cursor-pointer text-sm font-medium whitespace-nowrap">
                  <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                    <i className="ri-home-5-line text-base"></i>
                  </span>
                  Fil d&apos;actualité
                </button>
                <button type="button" onClick={() => navigate('/friends')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 transition-all cursor-pointer text-sm font-medium whitespace-nowrap">
                  <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                    <i className="ri-group-line text-base"></i>
                  </span>
                  Amis
                </button>
                {isOwner && (
                  <button type="button" onClick={() => navigate('/articles/new')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-600 hover:bg-red-50 transition-all cursor-pointer text-sm font-medium whitespace-nowrap">
                    <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-100">
                      <i className="ri-add-circle-line text-base"></i>
                    </span>
                    Créer un article
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Modal suppression */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-alert-line text-3xl text-red-600"></i>
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Supprimer ce post ?</h3>
            <p className="text-gray-500 text-center mb-6 text-sm">Cette action est irréversible.</p>
            <div className="flex gap-3">
              <button
                onClick={() => { setDeleteModalOpen(false); setArticleToDelete(null); }}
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
