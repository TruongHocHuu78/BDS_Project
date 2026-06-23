<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    use HasFactory;

    protected $table = 'subscriptions';

    protected $fillable = [
        'user_id',
        'plan_id',
        'starts_at',
        'expires_at',
        'status'
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    // subscription thuộc về user
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // subscription thuộc về plan
    public function plan()
    {
        return $this->belongsTo(Plan::class);
    }
}