<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('collaborations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->nullable()->constrained(); // Người gửi yêu cầu

            // Thông tin từ giao diện
            $table->text('strengths'); // Ô "Chia sẻ thế mạnh của bạn"
            $table->boolean('agreed_terms')->default(false); // Checkbox đồng ý điều khoản

            // Quản lý
            $table->string('status')->default('pending'); // pending, contacted, success, rejected
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('collaborations');
    }
};
