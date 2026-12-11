<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Category extends Model
{
    public const STATUS_HIDDEN = 'hidden';
    public const STATUS_OPEN = 'open';
    public const STATUS_CLOSED = 'closed';

    public const STATUSES = [self::STATUS_HIDDEN, self::STATUS_OPEN, self::STATUS_CLOSED];

    protected $fillable = ['name', 'slug', 'description', 'image_url', 'sort_order', 'is_active', 'voting_status'];

    protected $attributes = [
        'voting_status' => self::STATUS_HIDDEN,
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /** Visible al público: activa y ya habilitada desde el control maestro. */
    public function isPublic(): bool
    {
        return $this->is_active && $this->voting_status !== self::STATUS_HIDDEN;
    }

    public function isVotingOpen(): bool
    {
        return $this->is_active && $this->voting_status === self::STATUS_OPEN;
    }

    public function nominees(): HasMany
    {
        return $this->hasMany(Nominee::class)->orderBy('sort_order')->orderBy('id');
    }

    public function votes(): HasMany
    {
        return $this->hasMany(Vote::class);
    }

    public function winner(): HasOne
    {
        return $this->hasOne(Winner::class);
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
