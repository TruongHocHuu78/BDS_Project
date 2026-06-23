<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',   // ID định danh khách (guest_xxx hoặc ID thật)
        'role',      // user, bot, staff
        'content',   // Nội dung tin nhắn
        'is_read',   // Trạng thái đã đọc
    ];

    // Optional: Nếu user_id là khóa ngoại liên kết bảng Users
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }
}