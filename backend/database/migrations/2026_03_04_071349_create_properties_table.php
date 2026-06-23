<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');

            // --- Thông tin cơ bản ---
            $table->string('title');
            $table->text('description')->nullable();
            $table->decimal('price', 15, 2); // Giá bán công khai
            $table->decimal('internal_price', 15, 2)->nullable(); // Giá nội bộ (ẩn bằng *****)
            $table->decimal('desired_price', 15, 2)->nullable();  // Giá mong muốn
            $table->decimal('unlock_price', 15, 2)->default(0)->after('view_price');

            // --- Địa chỉ chi tiết ---
            $table->string('city_province')->default('Thành phố Hồ Chí Minh');
            $table->string('district')->nullable();
            $table->string('ward_commune')->nullable(); // Phường/Xã
            $table->string('street')->nullable();
            $table->string('old_address')->nullable(); // Địa chỉ cũ

            // --- Pháp lý (Ảnh 1) ---
            $table->string('map_sheet_number')->nullable(); // Số tờ bản đồ
            $table->string('lot_number')->nullable();       // Số thửa đất
            $table->string('land_type')->nullable();        // Loại đất (Đất nông nghiệp, thổ cư...)
            $table->string('ownership_type')->nullable();   // Quan hệ sở hữu (Đồng sở hữu, cá nhân...)
            $table->string('legal_status')->nullable();     // Quyền sử dụng đất (Giấy tờ khác, Sổ hồng...)
            $table->string('planning_info')->nullable();    // Quy hoạch (Không dính quy hoạch...)
            $table->string('road_limit')->nullable();       // Lộ giới & Độ rộng đường

            // --- Kích thước & Kết cấu (Ảnh 3) ---
            $table->decimal('total_area', 10, 2);           // Diện tích tổng (m2)
            $table->decimal('floor_area', 10, 2)->nullable(); // Diện tích sàn
            $table->decimal('width', 8, 2)->nullable();     // Chiều ngang
            $table->decimal('length', 8, 2)->nullable();    // Chiều dài
            $table->integer('beds')->default(0);
            $table->integer('baths')->default(0);
            $table->integer('total_rooms')->default(0);
            $table->integer('floors')->default(0);          // Số tầng/lầu
            $table->year('build_year')->nullable();         // Năm xây dựng
            $table->string('furniture_status')->nullable(); // Nội thất
            $table->string('current_condition')->nullable(); // Hiện trạng (Chưa cập nhật, nhà trống...)
            $table->string('frontage')->nullable();         // Mặt tiền
            $table->string('position')->nullable();         // Vị trí (Khu dân cư...)

            // --- Trạng thái & Phân loại ---
            $table->decimal('commission_percent', 5, 2)->nullable(); 
            $table->enum('status', ['available', 'sold', 'renting'])->default('available');
            $table->enum('type', ['house', 'land'])->default('house');
            $table->enum('sale_urgency', ['urgent', 'market_price', 'desired'])->default('market_price');
            $table->string('urgency_reason')->nullable();
            $table->decimal('view_price', 15, 2)->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
