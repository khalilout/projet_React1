<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleResource;
use App\Http\Resources\CommentResource;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Comment;
use App\Models\Friend;
use App\Models\Like;
use Illuminate\Support\Facades\Auth;

class ArticleController extends Controller
{
    private function isBlocked(int $currentUserId, int $authorId): bool
    {
        return Friend::where('status', 'blocked')
            ->where(function ($q) use ($currentUserId, $authorId) {
                $q->where(function ($q2) use ($currentUserId, $authorId) {
                    $q2->where('user_id', $currentUserId)->where('friend_id', $authorId);
                })->orWhere(function ($q2) use ($currentUserId, $authorId) {
                    $q2->where('user_id', $authorId)->where('friend_id', $currentUserId);
                });
            })
            ->exists();
    }

    private function isFriend(int $currentUserId, int $authorId): bool
    {
        return Friend::where('status', 'accepted')
            ->where(function ($q) use ($currentUserId, $authorId) {
                $q->where(function ($q2) use ($currentUserId, $authorId) {
                    $q2->where('user_id', $currentUserId)->where('friend_id', $authorId);
                })->orWhere(function ($q2) use ($currentUserId, $authorId) {
                    $q2->where('user_id', $authorId)->where('friend_id', $currentUserId);
                });
            })
            ->exists();
    }

    private function canViewArticle(int $currentUserId, Article $article): bool
    {
        if ($article->user_id === $currentUserId) {
            return true;
        }

        if ($this->isBlocked($currentUserId, $article->user_id)) {
            return false;
        }

        // Private is only visible to the author.
        if ($article->visibility !== 'public') {
            return false;
        }

        // Public is visible to the author's friends (not everyone).
        return $this->isFriend($currentUserId, $article->user_id);
    }

    public function index()
    {
        $user = Auth::user();
        $userId = $user->id;

        $friendIds = Friend::where('status', 'accepted')
            ->where(function($q) use ($userId) {
                $q->where('user_id', $userId)
                  ->orWhere('friend_id', $userId);
            })
            ->get()
            ->map(function($f) use ($userId) {
                return $f->user_id == $userId ? $f->friend_id : $f->user_id;
            })->toArray();

        $articles = Article::where('user_id', $userId)
            ->orWhere(function ($q) use ($friendIds) {
                $q->whereIn('user_id', $friendIds)->where('visibility', 'public');
            })
            ->with('user')
            ->withCount(['comments', 'likes'])
            ->withExists(['likes as liked_by_me' => function ($q) use ($userId) {
                $q->where('user_id', $userId);
            }])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['articles' => ArticleResource::collection($articles)]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        $visibility = $request->has('isPublic')
            ? ($request->boolean('isPublic') ? 'public' : 'private')
            : $request->input('visibility', 'public');

        if (!in_array($visibility, ['public', 'private'], true)) {
            return response()->json(['message' => 'Invalid visibility'], 422);
        }

        $commentStatus = $request->has('allowComments')
            ? $request->boolean('allowComments')
            : $request->boolean('comment_status');

        $article = Article::create([
            'title' => $request->title,
            'content' => $request->content,
            'visibility' => $visibility,
            'comment_status' => $commentStatus,
            'user_id' => Auth::id(),
        ]);

        $article->load('user');
        $article->loadCount(['comments', 'likes']);
        $article->liked_by_me = false;

        return response()->json(['article' => new ArticleResource($article)], 201);
    }

    public function update(Request $request, Article $article)
    {
        if ($article->user_id !== Auth::id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        $visibility = $request->has('isPublic')
            ? ($request->boolean('isPublic') ? 'public' : 'private')
            : $request->input('visibility', $article->visibility);

        if (!in_array($visibility, ['public', 'private'], true)) {
            return response()->json(['message' => 'Invalid visibility'], 422);
        }

        $commentStatus = $request->has('allowComments')
            ? $request->boolean('allowComments')
            : $request->boolean('comment_status');

        $article->update([
            'title' => $request->title,
            'content' => $request->content,
            'visibility' => $visibility,
            'comment_status' => $commentStatus,
        ]);

        $article->load('user');
        $article->loadCount(['comments', 'likes']);
        $article->liked_by_me = $article->likes()->where('user_id', Auth::id())->exists();

        return response()->json(['article' => new ArticleResource($article)]);
    }

    public function destroy(Article $article)
    {
        if ($article->user_id !== Auth::id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $article->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function show(Article $article)
    {
        $currentUserId = Auth::id();

        if (!$this->canViewArticle($currentUserId, $article)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $article->load('user');
        $article->loadCount(['comments', 'likes']);
        $article->liked_by_me = $article->likes()->where('user_id', $currentUserId)->exists();

        return response()->json(['article' => new ArticleResource($article)]);
    }

    public function comments(Article $article)
    {
        $currentUserId = Auth::id();

        if (!$this->canViewArticle($currentUserId, $article)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $comments = $article->comments()->with('user')->orderBy('created_at', 'asc')->get();

        return response()->json(['comments' => CommentResource::collection($comments)]);
    }

    public function toggleLike(Article $article)
    {
        $currentUserId = Auth::id();

        if (!$this->canViewArticle($currentUserId, $article)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $existing = Like::where('article_id', $article->id)->where('user_id', $currentUserId)->first();

        $liked = false;
        if ($existing) {
            $existing->delete();
        } else {
            Like::create([
                'article_id' => $article->id,
                'user_id' => $currentUserId,
            ]);
            $liked = true;
        }

        $likesCount = Like::where('article_id', $article->id)->count();

        return response()->json([
            'liked' => $liked,
            'likesCount' => $likesCount,
        ]);
    }

    public function comment(Request $request, Article $article)
    {
        $request->validate(['content' => 'required|string']);

        if (!$article->comment_status) {
            return response()->json(['message' => 'Comments disabled'], 400);
        }

        if (!$this->canViewArticle(Auth::id(), $article)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $comment = $article->comments()->create([
            'user_id' => Auth::id(),
            'content' => $request->content,
        ]);

        $comment->load('user');

        return response()->json(['comment' => new CommentResource($comment)], 201);
    }

    public function editComment(Request $request, Comment $comment)
    {
        if ($comment->user_id !== Auth::id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $request->validate(['content' => 'required|string']);

        $comment->update(['content' => $request->content]);
        return response()->json(['comment' => $comment]);
    }

    public function deleteComment(Comment $comment)
    {
        if ($comment->user_id !== Auth::id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $comment->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
