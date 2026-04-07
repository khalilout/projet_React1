import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockApi } from '../../../services/mockApi';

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
  return safeName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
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
    month: 'short',
  }).format(date);
}

function getExcerpt(content, max = 220) {
  const text = content.replace(/<[^>]*>/g, '');
  return text.length > max ? text.substring(0, max) + '...' : text;
}

export default function PostCard({ post, currentUserId, onDelete }) {
  const navigate = useNavigate();
  const [reaction, setReaction] = useState(post.isLiked ? '❤️' : null);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [showMenu, setShowMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [shareStatus, setShareStatus] = useState(null);

  const hoverTimeout = useRef(null);
  const hideTimeout = useRef(null);

  const author = post?.author ?? {
    id: post?.authorId ?? '',
    fullName: post?.authorName ?? 'Utilisateur',
    username: post?.authorUsername ?? '',
  };

  const isAuthor = String(author?.id ?? '') === String(currentUserId ?? '');
  const contentText = post.content.replace(/<[^>]*>/g, '');
  const isLong = contentText.length > 220;

  const currentReaction = REACTIONS.find((r) => r.emoji === reaction);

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

  const handleReact = async (e, emoji) => {
    e.preventDefault();
    e.stopPropagation();
    setShowReactions(false);

    if (reaction === emoji) {
      try {
        const res = await mockApi.toggleLike(post.id);
        setReaction(res.liked ? emoji : null);
        setLikesCount(res.likesCount);
      } catch {
        // ignore
      }
    } else {
      if (!reaction) {
        try {
          const res = await mockApi.toggleLike(post.id);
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
    e.preventDefault();
    e.stopPropagation();

    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setShowReactions(false);

    if (reaction) {
      try {
        const res = await mockApi.toggleLike(post.id);
        setReaction(res.liked ? reaction : null);
        setLikesCount(res.likesCount);
      } catch {
        // ignore
      }
    } else {
      try {
        const res = await mockApi.toggleLike(post.id);
        setReaction(res.liked ? '👍' : null);
        setLikesCount(res.likesCount);
      } catch {
        // ignore
      }
    }
  };

  const handleShare = async (e) => {
    e.stopPropagation();

    const base = typeof __BASE_PATH__ !== 'undefined' ? __BASE_PATH__ : '/';
    const normalizedBase = base === '/' ? '' : base.replace(/\/$/, '');
    const url = `${window.location.origin}${normalizedBase}/articles/${post.id}`;

    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url });
        setShareStatus('shared');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setShareStatus('copied');
      } else {
        window.prompt('Copiez ce lien :', url);
        setShareStatus('copied');
      }
    } catch {
      // ignore (user cancelled)
    } finally {
      setTimeout(() => setShareStatus(null), 1500);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    if (onDelete) onDelete(post.id);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity ${getAvatarColor(author?.id)}`}
            onClick={() => navigate(`/profile/${author?.id}`)}
          >
            {getInitials(author?.fullName)}
          </div>
          <div>
            <p
              className="font-semibold text-gray-900 text-sm leading-tight cursor-pointer hover:text-red-600 transition-colors"
              onClick={() => navigate(`/profile/${author?.id}`)}
            >
              {author?.fullName}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className="text-xs text-gray-400 cursor-pointer hover:underline"
                onClick={() => navigate(`/profile/${author?.id}`)}
              >
                @{author?.username}
              </span>
              <span className="text-gray-300 text-xs">·</span>
              <span className="text-xs text-gray-400">{timeAgo(post.createdAt)}</span>
              <span className="text-gray-300 text-xs">·</span>
              <span className={`text-xs flex items-center gap-0.5 ${post.isPublic ? 'text-emerald-600' : 'text-gray-400'}`}>
                <i className={`ri-${post.isPublic ? 'global' : 'lock'}-line text-xs`}></i>
                {post.isPublic ? 'Public' : 'Privé'}
              </span>
            </div>
          </div>
        </div>

        {isAuthor && (
          <div className="relative">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-all cursor-pointer"
              type="button"
            >
              <i className="ri-more-fill text-lg"></i>
            </button>

            {showMenu && (
              <div className="absolute right-0 top-10 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-20 w-44">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowMenu(false);
                    navigate(`/articles/${post.id}/edit`);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap"
                  type="button"
                >
                  <i className="ri-edit-line text-gray-500"></i>
                  Modifier
                </button>

                <button
                  onClick={handleDelete}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 cursor-pointer whitespace-nowrap"
                  type="button"
                >
                  <i className="ri-delete-bin-line"></i>
                  Supprimer
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="px-5 pb-2 cursor-pointer" onClick={() => navigate(`/articles/${post.id}`)}>
        <h2 className="font-bold text-gray-900 text-base leading-snug hover:text-red-600 transition-colors">
          {post.title}
        </h2>
      </div>

      <div className="px-5 pb-3 cursor-pointer" onClick={() => navigate(`/articles/${post.id}`)}>
        <p className="text-gray-600 text-sm leading-relaxed">
          {expanded ? contentText : getExcerpt(contentText)}
        </p>

        {isLong && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="text-red-600 text-xs font-semibold mt-1 hover:underline cursor-pointer whitespace-nowrap"
          >
            {expanded ? 'Voir moins' : 'Voir plus'}
          </button>
        )}
      </div>

      {post.image && (
        <div
          className="mx-5 mb-3 rounded-xl overflow-hidden cursor-pointer h-52 bg-gray-100"
          onClick={() => navigate(`/articles/${post.id}`)}
        >
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      <div className="px-5 py-2 flex items-center justify-between border-t border-gray-50">
        <div className="flex items-center gap-1">
          {likesCount > 0 && (
            <div className="flex items-center gap-1">
              <div className="flex -space-x-1">
                <span className="text-base leading-none">{reaction ?? '❤️'}</span>
              </div>
              <span className="text-xs text-gray-500 ml-1">{likesCount}</span>
            </div>
          )}
        </div>

        {post.commentsCount > 0 && (
          <span
            className="text-xs text-gray-400 cursor-pointer hover:underline"
            onClick={() => navigate(`/articles/${post.id}`)}
          >
            {post.commentsCount} commentaire{post.commentsCount > 1 ? 's' : ''}
          </span>
        )}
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
                    onClick={(e) => handleReact(e, r.emoji)}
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
            onClick={handleLikeClick}
            onMouseEnter={handleMouseEnterBtn}
            onMouseLeave={handleMouseLeaveBtn}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all cursor-pointer text-sm font-semibold whitespace-nowrap ${
              reaction
                ? `${currentReaction?.color ?? 'text-red-600'} bg-red-50 hover:bg-red-100`
                : 'text-gray-500 hover:bg-gray-50'
            }`}
            type="button"
          >
            <span className="text-base leading-none">{reaction ?? '👍'}</span>
            {reaction ? (currentReaction?.label ?? "J'aime") : "J'aime"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/articles/${post.id}?focus=comment#comment-input`)}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
        >
          <i className="ri-chat-3-line text-base"></i>
          Commenter
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-all cursor-pointer text-sm font-semibold whitespace-nowrap"
        >
          <i className="ri-share-forward-line text-base"></i>
          {shareStatus === 'copied' ? 'Lien copié' : 'Partager'}
        </button>
      </div>
    </div>
  );
}
