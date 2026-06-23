<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\PropertyValuation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PropertyValuationController extends Controller
{
    /**
     * THÊM MỚI ĐỊNH GIÁ CHO MỘT BẤT ĐỘNG SẢN
     */
    public function store(Request $request, $propertyId)
    {
        $property = Property::findOrFail($propertyId);

        $validator = Validator::make($request->all(), [
            'effective_date' => 'required|date',
            'total_value' => 'required|numeric',
            'highest_price' => 'nullable|numeric',
            'valuation_time' => 'nullable|string',
            'correlation' => 'nullable|string',
            'pdf_report' => 'nullable|string', // Hoặc file nếu bạn upload trực tiếp
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Tự động tính toán "Lần định giá" nếu không gửi lên
        $count = $property->valuations()->count() + 1;
        $valuationTime = $request->valuation_time ?? "Lần " . $count;

        $valuation = $property->valuations()->create([
            'valuation_time' => $valuationTime,
            'effective_date' => $request->effective_date,
            'total_value' => $request->total_value,
            'highest_price' => $request->highest_price ?? $request->total_value,
            'correlation' => $request->correlation,
            'pdf_report' => $request->pdf_report,
        ]);

        return response()->json([
            'message' => 'Thêm định giá thành công!',
            'data' => $valuation
        ], 201);
    }

    /**
     * CẬP NHẬT ĐỊNH GIÁ
     */
    public function update(Request $request, $id)
    {
        $valuation = PropertyValuation::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'effective_date' => 'date',
            'total_value' => 'numeric',
            'highest_price' => 'numeric',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $valuation->update($request->all());

        return response()->json([
            'message' => 'Cập nhật định giá thành công!',
            'data' => $valuation
        ]);
    }

    /**
     * XÓA ĐỊNH GIÁ
     */
    public function destroy($id)
    {
        $valuation = PropertyValuation::findOrFail($id);
        $valuation->delete();

        return response()->json(['message' => 'Đã xóa bản ghi định giá']);
    }
}