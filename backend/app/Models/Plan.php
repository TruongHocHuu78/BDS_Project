<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    use HasFactory;

    protected $table = 'plans';

    protected $fillable = [
        'name',
        'slug',
        'price',
        'property_limit',
        'features'
    ];

    protected $casts = [
        'features' => 'array', // tự động convert JSON -> array
    ];

    // 1 plan có nhiều subscription
    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }
}