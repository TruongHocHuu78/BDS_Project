<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AiKnowledge extends Model
{
    protected $fillable = ['topic', 'content'];

    public function aiKnowleadge()
    {
        return $this->belongsTo(AiKnowledge::class);
    }
}
