<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    use HasFactory;

    /**
     * Các trường có thể nhập liệu trực tiếp
     */
    protected $fillable = ['title', 'slug', 'content', 'image', 'category'];

    /**
     * Tự động format ngày tháng khi trả về JSON
     */
    protected $casts = [
        'created_at' => 'datetime:d/m/Y H:i',
    ];

    /**
     * Quan hệ với User (Người viết bài) - Nếu có
     */
    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}