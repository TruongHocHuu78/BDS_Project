<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'phone',
        'email', // Thêm
        'email_otp',
        'otp_expired_at',
        'password',
        'role',
        'verify', // Thêm
        'gender',
        'province_id',
        'district_id',
        'ward_id',
        'address',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
    public function properties()
    {
        return $this->hasMany(Property::class);
    }
    // public function subscriptions()
    // {
    //     return $this->hasMany(Subscription::class);
    // }
    public function propertyViews()
    {
        return $this->hasMany(PropertyView::class);
    }
    public function activeSubscription()
    {
        return $this->hasOne(Subscription::class)
            ->where('status', 'active')
            ->latest();
    }
    public function currentSubscription()
    {
        return $this->hasOne(Subscription::class)->where('status', 'active')->with('plan');
    }
    // app/Models/User.php
    public function subscription()
    {
        // Lấy gói mới nhất đang active
        return $this->hasOne(Subscription::class)->where('status', 'active')->latestOfMany();
    }
    public function unlockedProperties()
    {
        return $this->belongsToMany(Property::class, 'unlocked_properties');
    }
}
