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
        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Gói Plus, Gói Pro, Gói Premium
            $table->string('slug')->unique();
            $table->double('price');
            $table->integer('property_limit'); // Giới hạn số BĐS (50, 100, 9999)
            $table->json('features'); // Lưu các tính năng dưới dạng mảng JSON
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plans');
    }
};
