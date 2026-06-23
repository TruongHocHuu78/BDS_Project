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
        Schema::create('property_valuations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_id')->constrained()->onDelete('cascade');

            $table->string('valuation_time')->nullable(); // Lần định giá (Lần 1, Lần 2...)
            $table->date('effective_date');               // Ngày hiệu lực
            $table->decimal('total_value', 15, 2);        // Tổng giá
            $table->decimal('highest_price', 15, 2);      // Giá cao nhất
            $table->string('correlation')->nullable();    // Tương quan (Thấp hơn/Cao hơn thị trường)
            $table->string('pdf_report')->nullable();     // Đường dẫn file PDF định giá

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_valuations');
    }
};
