<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class CommentResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => (string) $this->id,
            'articleId' => (string) $this->article_id,
            'authorId' => (string) $this->user_id,
            'authorName' => $this->user?->nom_complet,
            'authorUsername' => $this->user?->username,
            'content' => $this->content,
            'createdAt' => $this->created_at,
        ];
    }
}

