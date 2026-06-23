<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class LeadController extends Controller
{
    public function store(Request $request)
    {
        // 1. Validate dữ liệu đầu vào
        $validator = Validator::make($request->all(), [
            'property_id' => 'required|exists:properties,id',
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'content' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // 2. Lưu vào database
        $lead = Lead::create($request->all());

        // 3. (Optional) Gửi thông báo cho Admin qua Email hoặc Telegram tại đây

        return response()->json([
            'message' => 'Yêu cầu tư vấn đã được gửi thành công!',
            'data' => $lead
        ], 201);
    }
    public function updateStatus(Request $request, $id)
    {
        // 1. Validate trạng thái gửi lên
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,contacted,closed,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // 2. Tìm Lead và cập nhật
        $lead = Lead::findOrFail($id);
        $lead->status = $request->status;
        $lead->save();

        return response()->json([
            'message' => 'Cập nhật trạng thái thành công!',
            'data' => $lead
        ]);
    }
    // Lấy danh sách cho trang Admin Dashboard
    public function index()
    {
        return response()->json(Lead::with('property')->latest()->get());
    }
}
