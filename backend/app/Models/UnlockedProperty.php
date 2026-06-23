<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UnlockedProperty extends Model
{
    protected $fillable = ['property_id', 'user_id', 'amount_paid', 'momo_order_id'];
}
