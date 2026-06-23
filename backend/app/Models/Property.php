<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Property extends Model
{
    use HasFactory;

    protected $guarded = ['id']; // Cho phép mass assignment cho tất cả trừ ID

    /**
     * Kết nối với người đăng tin
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Kết nối với danh sách hình ảnh
     */
    public function images()
    {
        return $this->hasMany(PropertyImage::class);
    }

    /**
     * Kết nối với lịch sử định giá (Ảnh 3)
     */
    public function valuations()
    {
        return $this->hasMany(PropertyValuation::class)->orderBy('effective_date', 'desc');
    }
    /**
     * Helper để lấy ảnh đại diện nhanh
     */
    public function thumbnail()
    {
        return $this->hasOne(PropertyImage::class)->where('is_thumbnail', true);
    }
}
