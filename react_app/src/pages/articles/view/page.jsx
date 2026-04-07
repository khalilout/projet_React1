import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { mockApi } from '../../../services/mockApi';
import { mockArticleImages } from '../../../mocks/articles';
import Navbar from '../../../components/feature/Navbar';

const AVATAR_COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500',
  'bg-emerald-500', 'bg-teal-600', 'bg-cyan-600',
  'bg-indigo-500', 'bg-violet-500', 'bg-pink-500',
];

const REACTIONS = [
  { emoji: '👍', label: "J'aime", color: 'text-amber-500' },
  { emoji: '❤️', label: "J'adore", color: 'text-red-500' },
  { emoji: '😂', label: 'Haha', color: 'text-yellow-400' },
  { emoji: '😮', label: 'Wow', color: 'text-yellow-400' },
  { emoji: '😢', label: 'Triste', color: 'text-yellow-400' },
];

function getAvatarColor(userId) {
  const safeId = String(userId ?? '');
  let hash = 0;
  for (let i = 0; i < safeId.length; i++) {
    hash = safeId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name) {
  if (!name) return '';
  return String(name)
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function isAnonymousComment(comment) {
  const rawStatus = comment?.statut ?? comment?.status;
  if (rawStatus === undefined || rawStatus === null) return false;
  return Number(rawStatus) === 0;
}

function getCommentDisplayName(comment) {
  return isAnonymousComment(comment) ? 'Anonyme' : (comment?.authorName || '');
}

function getCommentDisplayUsername(comment) {
  return isAnonymousComment(comment) ? '' : (comment?.authorUsername || '');
}

function getCommentAvatarSeed(comment) {
  if (isAnonymousComment(comment)) return `anonymous-${comment?.id ?? ''}`;
  return comment?.authorId || comment?.id || '';
}

function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 604800) return `Il y a ${Math.floor(diff / 86400)} j`;

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default function ArticleViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [article, setArticle] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reaction, setReaction] = useState(null);
  const [likesCount, setLikesCount] = useState(0);
  const [showReactions, setShowReactions] = useState(false);
  const [activeCommenterId, setActiveCommenterId] = useState(null);
  const [shareStatus, setShareStatus] = useState(null);

  const hoverTimeout = useRef(null);
  const hideTimeout = useRef(null);

  const currentReaction = REACTIONS.find((r) => r.emoji === reaction);

  const handleCommenterClick = (e, comment) => {
    e.stopPropagation();
    if (isAnonymousComment(comment)) return;
    setActiveCommenterId((prev) => (prev === comment.id ? null : comment.id));
  };

  const handleReplyToCommenter = (e, comment) => {
    e.stopPropagation();
    setActiveCommenterId(null);
    if (!article?.allowComments) return;
    if (isAnonymousComment(comment)) {
      setTimeout(() => document.getElementById('comment-input')?.focus(), 0);
      return;
    }

    setNewComment((prev) => {
      if (prev && prev.trim().length > 0) return prev;
      const username = getCommentDisplayUsername(comment);
      if (!username) return prev;
      return `@${username} `;
    });

    setTimeout(() => document.getElementById('comment-input')?.focus(), 0);
  };

  useEffect(() => {
    const onDocClick = () => setActiveCommenterId(null);
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!id) return;

    const load = async () => {
      setLoading(true);
      setError('');

      try {
        const [articleData, commentsData] = await Promise.all([
          mockApi.getArticleById(id),
          mockApi.getCommentsByArticleId(id),
        ]);

        setArticle(articleData);
        setComments(commentsData);
        setReaction(articleData.isLiked ? '❤️' : null);
        setLikesCount(articleData.likesCount || 0);

        const params = new URLSearchParams(location.search);
        const shouldFocus = params.get('focus') === 'comment' || location.hash === '#comment-input';
        if (shouldFocus && articleData.allowComments) {
          setTimeout(() => document.getElementById('comment-input')?.focus(), 0);
        }
      } catch (err) {
        setError(err?.message || 'Erreur lors du chargement');
        setArticle(null);
        setComments([]);
        setReaction(null);
        setLikesCount(0);
      } finally {
        setLoading(false);
      }
    };

    load();

    // Loaded via API in load()


  }, [id, user, navigate, location.search, location.hash]);

  const handleMouseEnterBtn = () => {
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
    hoverTimeout.current = setTimeout(() => setShowReactions(true), 400);
  };

  const handleMouseLeaveBtn = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    hideTimeout.current = setTimeout(() => setShowReactions(false), 300);
  };

  const handleMouseEnterPopup = () => {
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
  };

  const handleMouseLeavePopup = () => {
    hideTimeout.current = setTimeout(() => setShowReactions(false), 300);
  };

  const handleReact = async (emoji) => {
    if (!id || !user) return;
    setShowReactions(false);

    if (reaction === emoji) {
      try {
        const res = await mockApi.toggleLike(id);
        setReaction(res.liked ? emoji : null);
        setLikesCount(res.likesCount);
      } catch {
        // ignore
      }
    } else {
      if (!reaction) {
        try {
          const res = await mockApi.toggleLike(id);
          setReaction(res.liked ? emoji : null);
          setLikesCount(res.likesCount);
        } catch {
          // ignore
        }
        return;
      }
      setReaction(emoji);
    }
  };

  const handleLikeClick = async (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (!id || !user) return;
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setShowReactions(false);

    if (reaction) {
      try {
        const res = await mockApi.toggleLike(id);
        setReaction(res.liked ? reaction : null);
        setLikesCount(res.likesCount);
      } catch {
        // ignore
      }
    } else {
      try {
        const res = await mockApi.toggleLike(id);
        setReaction(res.liked ? '👍' : null);
        setLikesCount(res.likesCount);
      } catch {
        // ignore
      }
    }
  };

  const handleShare = async () => {
    if (!id) return;

    const base = typeof __BASE_PATH__ !== 'undefined' ? __BASE_PATH__ : '/';
    const normalizedBase = base === '/' ? '' : base.replace(/\/$/, '');
    const url = `${window.location.origin}${normalizedBase}/articles/${id}`;

    try {
      if (navigator.share) {
        await navigator.share({ title: article?.title || 'Article', url });
        setShareStatus('shared');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setShareStatus('copied');
      } else {
        window.prompt('Copiez ce lien :', url);
        setShareStatus('copied');
      }
    } catch {
      // ignore
    } finally {
      setTimeout(() => setShareStatus(null), 1500);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !user || !id) return;

    setSubmitting(true);

    try {
      const created = await mockApi.addComment(id, newComment.trim());
      setComments((prev) => [...prev, created]);
      setNewComment('');
    } catch (err) {
      console.warn('Erreur commentaire:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteArticle = async () => {
    if (!id) return;
    await mockApi.deleteArticle(id);
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="w-12 h-12 border-4 border-blue-900 border-t-red-600 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-error-warning-line text-4xl text-red-600"></i>
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">{error || 'Article introuvable'}</h2>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2.5 bg-blue-900 text-white rounded-xl font-semibold cursor-pointer whitespace-nowrap hover:bg-blue-800 transition-colors"
            >
              Retour au fil
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAuthor = user?.id === article?.authorId;
  const authorFullName = article?.author?.fullName ?? article?.authorName ?? '';
  const authorUsername = article?.author?.username ?? article?.authorUsername ?? '';
  const articleImage = mockArticleImages[article?.id ?? ''];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors cursor-pointer whitespace-nowrap text-sm font-medium"
        >
          <i className="ri-arrow-left-line text-lg"></i>
          Retour au fil d&apos;actualité
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-5 pb-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity ${getAvatarColor(article.authorId)}`}
                onClick={() => navigate(`/profile/${article.authorId}`)}
              >
                {getInitials(authorFullName || ' ')}
              </div>
              <div>
                <p
                  className="font-bold text-gray-900 cursor-pointer hover:text-red-600 transition-colors"
                  onClick={() => navigate(`/profile/${article.authorId}`)}
                >
                  {authorFullName}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className="text-xs text-gray-400 cursor-pointer hover:underline"
                    onClick={() => navigate(`/profile/${article.authorId}`)}
                  >
                    @{authorUsername}
                  </span>
                  <span className="text-gray-300 text-xs">·</span>
                  <span className="text-xs text-gray-400">{timeAgo(article.createdAt)}</span>
                  <span className="text-gray-300 text-xs">·</span>
                  <span className={`text-xs flex items-center gap-0.5 ${article.isPublic ? 'text-emerald-600' : 'text-gray-400'}`}>
                    <i className={`ri-${article.isPublic ? 'global' : 'lock'}-line text-xs`}></i>
                    {article.isPublic ? 'Public' : 'Privé'}
                  </span>
                </div>
              </div>
            </div>

            {isAuthor && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate(`/articles/${article.id}/edit`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-gray-600 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer text-xs font-semibold whitespace-nowrap"
                >
                  <i className="ri-edit-line"></i>
                  Modifier
                </button>
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-red-600 border border-red-200 hover:bg-red-50 rounded-lg transition-colors cursor-pointer text-xs font-semibold whitespace-nowrap"
                >
                  <i className="ri-delete-bin-line"></i>
                  Supprimer
                </button>
              </div>
            )}
          </div>

          <div className="px-5 pb-3">
            <h1 className="text-xl font-bold text-gray-900 leading-snug">{article.title}</h1>
          </div>

          {articleImage && (
            <div className="mx-5 mb-4 rounded-xl overflow-hidden h-64 bg-gray-100">
              <img src={articleImage} alt={article.title} className="w-full h-full object-cover object-top" />
            </div>
          )}

          <div className="px-5 pb-4">
            <div
              className="text-gray-700 text-sm leading-relaxed prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          </div>

          <div className="px-5 py-2 flex items-center justify-between border-t border-gray-50">
            <div className="flex items-center gap-1">
              {likesCount > 0 && (
                <div className="flex items-center gap-1">
                  {reaction ? (
                    <span className="text-base leading-none">{reaction}</span>
                  ) : (
                    <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                      <i className="ri-heart-fill text-white text-xs"></i>
                    </div>
                  )}
                  <span className="text-xs text-gray-500 ml-1">{likesCount} j&apos;aime</span>
                </div>
              )}
            </div>
            <span className="text-xs text-gray-400">
              {comments.length} commentaire{comments.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="px-3 py-1 border-t border-gray-100 flex items-center gap-1">
            <div className="flex-1 relative">
              {showReactions && (
                <div
                  className="absolute bottom-full left-0 mb-2 z-30"
                  onMouseEnter={handleMouseEnterPopup}
                  onMouseLeave={handleMouseLeavePopup}
                >
                  <div className="bg-white rounded-full shadow-xl border border-gray-100 px-3 py-2 flex items-center gap-1">
                    {REACTIONS.map((r) => (
                      <button
                        key={r.emoji}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleReact(r.emoji);
                        }}
                        title={r.label}
                        className="group flex flex-col items-center cursor-pointer"
                        type="button"
                      >
                        <span className="text-2xl transition-transform duration-150 group-hover:scale-125 group-hover:-translate-y-1 leading-none">
                          {r.emoji}
                        </span>
                        <span className="text-[10px] text-gray-500 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-medium">
                          {r.label}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="w-3 h-3 bg-white border-b border-r border-gray-100 rotate-45 ml-6 -mt-1.5 shadow-sm"></div>
                </div>
              )}

              <button
                onClick={(e) => handleLikeClick(e)}
                onMouseEnter={handleMouseEnterBtn}
                onMouseLeave={handleMouseLeaveBtn}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all cursor-pointer text-sm font-semibold whitespace-nowrap ${
                  reaction
                    ? `${currentReaction?.color ?? 'text-red-600'} bg-red-50 hover:bg-red-100`
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
                type="button"
              >
                {reaction ? (
                  <span className="text-base leading-none">{reaction}</span>
                ) : (
                  <i className="ri-thumb-up-line text-base"></i>
                )}
                {reaction ? (currentReaction?.label ?? "J'aime") : "J'aime"}
              </button>
            </div>

            <button
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
              onClick={() => document.getElementById('comment-input')?.focus()}
              type="button"
            >
              <i className="ri-chat-3-line text-base"></i>
              Commenter
            </button>

            <button
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
              onClick={handleShare}
              type="button"
            >
              <i className="ri-share-forward-line text-base"></i>
              {shareStatus === 'copied' ? 'Lien copié' : 'Partager'}
            </button>
          </div>
        </div>

        {article.allowComments && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50">
              <h2 className="font-bold text-gray-900 text-sm">
                Commentaires <span className="text-red-600">({comments.length})</span>
              </h2>
            </div>

            <div className="px-5 py-4 border-b border-gray-50">
              <form onSubmit={handleAddComment}>
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0 ${getAvatarColor(user?.id || '')}`}>
                    {getInitials(user?.fullName || '')}
                  </div>
                  <div className="flex-1">
                    <textarea
                      id="comment-input"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Écrire un commentaire..."
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-300 focus:border-transparent resize-none text-sm outline-none transition-all"
                      rows={2}
                      disabled={submitting}
                      maxLength={500}
                    />
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400">{newComment.length}/500</span>
                      <button
                        type="submit"
                        disabled={!newComment.trim() || submitting}
                        className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-900 text-white rounded-xl hover:bg-blue-800 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors cursor-pointer text-xs font-bold whitespace-nowrap"
                      >
                        {submitting ? (
                          <>
                            <i className="ri-loader-4-line animate-spin"></i> Envoi...
                          </>
                        ) : (
                          <>
                            <i className="ri-send-plane-fill"></i> Publier
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <div className="px-5 py-4 space-y-4">
              {comments.length === 0 ? (
                <div className="text-center py-8">
                  <i className="ri-chat-3-line text-4xl text-gray-200"></i>
                  <p className="text-gray-400 text-sm mt-2">Aucun commentaire. Soyez le premier !</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="flex items-start gap-3 relative">
                    <button
                      type="button"
                      disabled={isAnonymousComment(comment)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0 ${getAvatarColor(getCommentAvatarSeed(comment))} ${
                        isAnonymousComment(comment) ? 'cursor-default opacity-80' : 'hover:opacity-90 transition-opacity cursor-pointer'
                      }`}
                      onClick={isAnonymousComment(comment) ? undefined : (e) => handleCommenterClick(e, comment)}
                      title={isAnonymousComment(comment) ? undefined : 'Options'}
                    >
                      {getInitials(getCommentDisplayName(comment))}
                    </button>
                    <div className="flex-1 bg-gray-50 rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-2 mb-1">
                        {isAnonymousComment(comment) ? (
                          <span className="font-bold text-gray-900 text-xs">{getCommentDisplayName(comment)}</span>
                        ) : (
                          <button
                            type="button"
                            className="font-bold text-gray-900 text-xs hover:underline cursor-pointer"
                            onClick={(e) => handleCommenterClick(e, comment)}
                          >
                            {getCommentDisplayName(comment)}
                          </button>
                        )}
                        {!isAnonymousComment(comment) && (
                          <button
                            type="button"
                            className="text-xs text-gray-400 hover:underline cursor-pointer"
                            onClick={(e) => handleCommenterClick(e, comment)}
                          >
                            @{getCommentDisplayUsername(comment)}
                          </button>
                        )}
                        <span className="text-gray-300 text-xs">·</span>
                        <span className="text-xs text-gray-400">{timeAgo(comment.createdAt)}</span>
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed">{comment.content}</p>
                    </div>

                    {!isAnonymousComment(comment) && activeCommenterId === comment.id && (
                      <div
                        className="absolute left-0 top-10 z-30 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden min-w-44"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => navigate(`/profile/${comment.authorId}`)}
                        >
                          Voir le profil
                        </button>
                        <button
                          type="button"
                          disabled={!article?.allowComments}
                          className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer disabled:text-gray-300 disabled:hover:bg-white disabled:cursor-not-allowed"
                          onClick={(e) => handleReplyToCommenter(e, comment)}
                          title={!article?.allowComments ? 'Commentaires désactivés' : 'Commenter'}
                        >
                          Commenter cet article
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-delete-bin-line text-3xl text-red-600"></i>
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Supprimer ce post ?</h3>
            <p className="text-gray-500 text-center mb-6 text-sm">
              Cette action est irréversible. Le post et tous ses commentaires seront supprimés.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2.5 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer font-semibold text-sm whitespace-nowrap"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteArticle}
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
