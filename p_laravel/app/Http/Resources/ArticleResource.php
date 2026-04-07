<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ArticleResource extends JsonResource
{
    public function toArray($request): array
    {
        $likesCount = $this->likes_count ?? ($this->likes?->count() ?? 0);
        $commentsCount = $this->comments_count ?? ($this->comments?->count() ?? 0);
        $isLiked = $this->liked_by_me ?? false;

        return [
            'id' => (string) $this->id,
            'authorId' => (string) $this->user_id,
            'title' => $this->title,
            'content' => $this->content,
            'isPublic' => $this->visibility === 'public',
            'allowComments' => (bool) $this->comment_status,
            'createdAt' => $this->created_at,
            'updatedAt' => $this->updated_at,
            'author' => new UserResource($this->whenLoaded('user')),
            'likesCount' => (int) $likesCount,
            'commentsCount' => (int) $commentsCount,
            'isLiked' => (bool) $isLiked,
        ];
    }
}

