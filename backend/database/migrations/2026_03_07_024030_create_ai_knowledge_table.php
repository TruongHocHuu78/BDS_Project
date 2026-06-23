<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('ai_knowledge', function (Blueprint $table) {
            $table->id();
            $table->string('topic'); // Ví dụ: Giá bán, Pháp lý, Vị trí
            $table->text('content'); // Nội dung chi tiết để AI học
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ai_knowledge');
    }
};
