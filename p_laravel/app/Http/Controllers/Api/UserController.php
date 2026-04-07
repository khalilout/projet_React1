<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Friend;
use App\Models\Article;
use Illuminate\Support\Facades\Auth;
use App\Http\Resources\ArticleResource;

class UserController extends Controller
{
    public function show($id)
    {
        $user = User::findOrFail($id);

        return response()->json(['user' => new UserResource($user)]);
    }

    public function friends($id)
    {
        $user = User::findOrFail($id);

        $relations = Friend::where('status', 'accepted')
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)->orWhere('friend_id', $user->id);
            })
            ->with(['sender', 'receiver'])
            ->orderByDesc('created_at')
            ->get();

        $friends = $relations->map(function (Friend $rel) use ($user) {
            $friend = ($rel->user_id == $user->id) ? $rel->receiver : $rel->sender;

            return [
                'id' => (string) $friend->id,
                'username' => $friend->username,
                'fullName' => $friend->nom_complet,
                'createdAt' => $friend->created_at,
                'friendshipDate' => $rel->created_at,
            ];
        });

        return response()->json(['friends' => $friends->values()]);
    }

    public function articles($id)
    {
        $targetUser = User::findOrFail($id);
        $currentUser = Auth::user();

        $query = Article::where('user_id', $targetUser->id)
            ->with('user')
            ->withCount(['comments', 'likes'])
            ->withExists(['likes as liked_by_me' => function ($q) use ($currentUser) {
                $q->where('user_id', $currentUser?->id);
            }])
            ->orderByDesc('created_at');

        if ($currentUser?->id !== $targetUser->id) {
            $blocked = Friend::where('status', 'blocked')
                ->where(function ($q) use ($currentUser, $targetUser) {
                    $q->where(function ($q2) use ($currentUser, $targetUser) {
                        $q2->where('user_id', $currentUser->id)->where('friend_id', $targetUser->id);
                    })->orWhere(function ($q2) use ($currentUser, $targetUser) {
                        $q2->where('user_id', $targetUser->id)->where('friend_id', $currentUser->id);
                    });
                })
                ->exists();

            if ($blocked) {
                return response()->json(['articles' => []]);
            }

            $isFriend = Friend::where('status', 'accepted')
                ->where(function ($q) use ($currentUser, $targetUser) {
                    $q->where(function ($q2) use ($currentUser, $targetUser) {
                        $q2->where('user_id', $currentUser->id)->where('friend_id', $targetUser->id);
                    })->orWhere(function ($q2) use ($currentUser, $targetUser) {
                        $q2->where('user_id', $targetUser->id)->where('friend_id', $currentUser->id);
                    });
                })
                ->exists();

            if (!$isFriend) {
                return response()->json(['articles' => []]);
            }

            // Friends can only see public articles.
            $query->where('visibility', 'public');
        }

        return response()->json(['articles' => ArticleResource::collection($query->get())]);
    }
}
