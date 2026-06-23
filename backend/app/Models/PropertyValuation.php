<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PropertyValuation extends Model
{
    protected $fillable = [
        'property_id',
        'valuation_time',
        'effective_date',
        'total_value',
        'highest_price',
        'correlation',
        'pdf_report'
    ];

    protected $casts = [
        'effective_date' => 'date',
        'total_value' => 'decimal:2',
        'highest_price' => 'decimal:2',
    ];

    public function property()
    {
        return $this->belongsTo(Property::class);
    }
}