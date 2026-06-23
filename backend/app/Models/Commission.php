<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Commission extends Model
{
    protected $fillable = ['user_id', 'transaction_id', 'amount'];
    public function transaction()
    {
        return $this->belongsTo(Transaction::class);
    }
}
