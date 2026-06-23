<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\PropertyImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use App\Imports\PropertyImport;
use Maatwebsite\Excel\Facades\Excel;

class PropertyController extends Controller
{
    /**
     * 
     * Lấy danh sách tất cả bất động sản
     */
    public function index(Request $request)
    {
        $user = auth()->user();

        $query = Property::with(['images' => function ($q) {
            $q->where('is_thumbnail', true);
        }]);

        // --- Các bộ lọc của bạn ---
        if ($request->location) {
            $query->where('location', 'like', '%' . $request->location . '%');
        }
        // ... (Giữ nguyên các filter khác của bạn)

        $properties = $query->latest()->get();

        // 1. Lấy danh sách ID các căn mà User này ĐÃ MUA LẺ
        $boughtPropertyIds = [];
        if ($user) {
            $boughtPropertyIds = \App\Models\UnlockedProperty::where('user_id', $user->id)
                ->pluck('property_id')
                ->toArray();
        }

        // 2. Xác định giới hạn miễn phí (ví dụ 2 căn mới nhất)
        $freeLimit = 2;
        $now = now();
        if ($user) {
            if ($user->role === 'admin') {
                $freeLimit = 999999;
            } else {
                $sub = $user->subscription;
                // KIỂM TRA: Có sub + trạng thái active + chưa đến ngày hết hạn
                if (
                    $sub &&
                    $sub->status === 'active' &&
                    ($sub->expires_at === null || $sub->expires_at >= $now)
                ) {

                    $freeLimit = $user->subscription->plan->property_limit ?? 2;
                }
            }
        }

        // 3. BIẾN ĐỔI DỮ LIỆU
        $data = $properties->map(function ($property, $index) use ($freeLimit, $boughtPropertyIds) {

            // ĐIỀU KIỆN MỞ KHÓA: 
            // - Nằm trong giới hạn free (index < freeLimit)
            // - HOẶC ID nằm trong danh sách đã mua lẻ (boughtPropertyIds)
            $isUnlocked = ($index < $freeLimit) || in_array($property->id, $boughtPropertyIds);

            if (!$isUnlocked) {
                return [
                    'id' => $property->id,
                    'title' => $property->title,
                    'images' => $property->images,
                    'is_locked' => true, // Vẫn khóa vì không thỏa mãn cả 2 điều kiện
                    'commission_percent' => $property->commission_percent,
                    'unlock_price' => $property->unlock_price,
                    'price' => 0,
                    'total_area' => null,
                    'legal_status' => null,
                    'location' => 'Liên hệ để xem vị trí',
                ];
            }

            // Trả về dữ liệu đầy đủ
            $property->is_locked = false;
            return $property;
        });

        return response()->json([
            'status' => 'success',
            'data' => $data
        ]);
    }

    /**
     * Tạo mới bất động sản kèm danh sách ảnh
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        if ($user->role !== 'admin') {
            $sub = $user->subscription;
            if (!$sub || $sub->status !== 'active' || $sub->expires_at < now()) {
                return response()->json(['message' => 'Gói của bạn đã hết hạn hoặc chưa đăng ký.'], 403);
            }
            $currentCount = Property::where('user_id', $user->id)->count();
            $limit = $sub->plan->property_limit;

            if ($currentCount >= $limit) {
                return response()->json(['message' => 'Bạn đã đạt giới hạn tin đăng.'], 403);
            }
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'price' => 'required|numeric',
            'commission_percent' => 'nullable|numeric|between:0,99.99',
            // --- Các trường mới ---
            'internal_price' => 'nullable|numeric',
            'desired_price' => 'nullable|numeric',
            'city_province' => 'nullable|string',
            'district' => 'nullable|string',
            'ward_commune' => 'nullable|string',
            'street' => 'nullable|string',
            'old_address' => 'nullable|string',
            'map_sheet_number' => 'nullable|string',
            'lot_number' => 'nullable|string',
            'land_type' => 'nullable|string',
            'ownership_type' => 'nullable|string',
            'legal_status' => 'nullable|string',
            'planning_info' => 'nullable|string',
            'road_limit' => 'nullable|string',
            'total_area' => 'required|numeric',
            'floor_area' => 'nullable|numeric',
            'width' => 'nullable|numeric',
            'length' => 'nullable|numeric',
            'total_rooms' => 'nullable|integer',
            'floors' => 'nullable|integer',
            'build_year' => 'nullable|integer',
            'furniture_status' => 'nullable|string',
            'current_condition' => 'nullable|string',
            'frontage' => 'nullable|string',
            'position' => 'nullable|string',
            // --- Định giá (Valuations) ---
            'valuations' => 'nullable|array',
            'valuations.*.effective_date' => 'required_with:valuations|date',
            'valuations.*.total_value' => 'required_with:valuations|numeric',
            // --- Images ---
            'images' => 'required|array|min:1',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        try {
            return DB::transaction(function () use ($request) {
                // 1. Tạo Property với tất cả fields
                $property = Property::create([
                    'user_id' => Auth::id(),
                    'title' => $request->title,
                    'commission_percent' => $request->commission_percent,
                    'description' => $request->description,
                    'price' => $request->price,
                    'internal_price' => $request->internal_price,
                    'desired_price' => $request->desired_price,
                    'city_province' => $request->city_province ?? 'Thành phố Hồ Chí Minh',
                    'district' => $request->district,
                    'ward_commune' => $request->ward_commune,
                    'street' => $request->street,
                    'old_address' => $request->old_address,
                    'map_sheet_number' => $request->map_sheet_number,
                    'lot_number' => $request->lot_number,
                    'land_type' => $request->land_type,
                    'ownership_type' => $request->ownership_type,
                    'legal_status' => $request->legal_status,
                    'planning_info' => $request->planning_info,
                    'road_limit' => $request->road_limit,
                    'total_area' => $request->total_area,
                    'floor_area' => $request->floor_area,
                    'width' => $request->width,
                    'length' => $request->length,
                    'beds' => $request->beds ?? 0,
                    'baths' => $request->baths ?? 0,
                    'total_rooms' => $request->total_rooms ?? 0,
                    'floors' => $request->floors ?? 0,
                    'build_year' => $request->build_year,
                    'furniture_status' => $request->furniture_status,
                    'current_condition' => $request->current_condition,
                    'frontage' => $request->frontage,
                    'position' => $request->position,
                    'status' => $request->status ?? 'available',
                    'type' => $request->type ?? 'house',
                    'sale_urgency' => $request->sale_urgency ?? 'market_price',
                    'urgency_reason' => $request->urgency_reason,
                    'view_price' => $request->view_price ?? 0,
                ]);

                // 2. Lưu hình ảnh
                foreach ($request->images as $index => $img) {
                    $property->images()->create([
                        'image_url' => $img['image_url'],
                        'public_id' => $img['public_id'],
                        'is_thumbnail' => $index === 0
                    ]);
                }

                // 3. Lưu thông tin định giá (nếu có)
                if ($request->has('valuations')) {
                    foreach ($request->valuations as $index => $val) {
                        $property->valuations()->create([
                            'valuation_time' => 'Lần ' . ($index + 1),
                            'effective_date' => $val['effective_date'],
                            'total_value' => $val['total_value'],
                            'highest_price' => $val['highest_price'] ?? $val['total_value'],
                            'correlation' => $val['correlation'] ?? null,
                        ]);
                    }
                }

                return response()->json([
                    'message' => 'Thành công!',
                    'data' => $property->load(['images', 'valuations'])
                ], 201);
            });
        } catch (\Exception $e) {
            return response()->json(['message' => 'Lỗi: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Xem chi tiết một dự án
     */
    private function canViewFull($user, $property)
    {
        // 1. Ưu tiên Admin và Chủ tin
        if ($user && ($user->role === 'admin' || $user->id === $property->user_id)) {
            return true;
        }

        if (!$user) return false;
        // 2. MỚI: Kiểm tra xem User đã mua lẻ sản phẩm này chưa
        $isUnlocked = \App\Models\UnlockedProperty::where('user_id', $user->id)
            ->where('property_id', $property->id)
            ->exists();
        if ($isUnlocked) return true;
        // 2. Lấy subscription kèm theo Plan
        $sub = $user->subscription;
        if (!$sub) return false;
        $now = now();
        $isActive = ($sub->status === 'active');
        $isStarted = $sub->starts_at <= $now;
        $isNotExpired = is_null($sub->expires_at) || $sub->expires_at >= $now;
        if ($isActive && $isStarted && $isNotExpired) {
            return true;
        }

        return false;
    }
    public function show($id)
    {
        // 1. Lấy thông tin tài sản kèm theo tất cả các bảng liên quan
        $property = Property::with(['images', 'valuations'])->find($id);

        if (!$property) {
            return response()->json(['message' => 'Không tìm thấy sản phẩm'], 404);
        }

        $user = auth()->user();
        $now = now();
        // 2. KIỂM TRA QUYỀN TRUY CẬP (ĐÃ MỞ KHÓA LẺ)
        $isUnlockedSeparately = false;
        if ($user) {
            $isUnlockedSeparately = \App\Models\UnlockedProperty::where('user_id', $user->id)
                ->where('property_id', $id)
                ->exists();
        }

        // 3. KIỂM TRA QUYỀN VIP (ADMIN HOẶC SUBSCRIPTION)
        $isVip = false;
        if ($user) {
            if ($user->role === 'admin') {
                $isVip = true;
            } else {
                $sub = $user->subscription;
                if ($sub && $sub->status === 'active' && ($sub->expires_at === null || $sub->expires_at >= $now)) {
                    $isVip = true;
                }
            }
        }

        // --- NẾU ĐÃ MỞ KHÓA HOẶC LÀ VIP: TRẢ VỀ HẾT ---
        if ($isUnlockedSeparately || $isVip) {
            return response()->json([
                'locked' => false,
                'data' => $property // Trả về toàn bộ object không che giấu gì cả
            ]);
        }

        // --- NẾU CHƯA MỞ KHÓA: TRẢ VỀ DỮ LIỆU BỊ CHE (MASKED) ---
        $maskedData = [
            'id' => $property->id,
            'title' => $property->title,
            'unlock_price' => $property->unlock_price,
            'price' => $property->price,
            'commission_percent' => $property->commission_percent,
            'city_province' => $property->city_province,
            'district' => $property->district,
            'ward_commune' => $property->ward_commune,
            'total_area' => $property->total_area,
            'type' => $property->type,
            'images' => $property->images->where('is_thumbnail', true)->values(),

            // Các trường quan trọng trả về thông báo hoặc null
            'street' => 'Vui lòng mở khóa để xem địa chỉ chi tiết',
            'map_sheet_number' => '***',
            'lot_number' => '***',
            'planning_info' => 'Nội dung quy hoạch đã bị ẩn',
            'valuations' => [],
        ];

        return response()->json([
            'locked' => true,
            'message' => 'Căn này đang bị khóa. Bạn có thể mở khóa lẻ hoặc nâng cấp Premium.',
            'data' => $maskedData
        ]);
    }

    /**
     * Cập nhật thông tin (Chỉ cập nhật thông tin text)
     */
    public function update(Request $request, $id)
    {
        $property = Property::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'price' => 'required|numeric',
            'commission_percent' => 'nullable|numeric|between:0,99.99',
            // --- Các trường mới ---
            'internal_price' => 'nullable|numeric',
            'desired_price' => 'nullable|numeric',
            'city_province' => 'nullable|string',
            'district' => 'nullable|string',
            'ward_commune' => 'nullable|string',
            'street' => 'nullable|string',
            'old_address' => 'nullable|string',
            'map_sheet_number' => 'nullable|string',
            'lot_number' => 'nullable|string',
            'land_type' => 'nullable|string',
            'ownership_type' => 'nullable|string',
            'legal_status' => 'nullable|string',
            'planning_info' => 'nullable|string',
            'road_limit' => 'nullable|string',
            'total_area' => 'required|numeric',
            'floor_area' => 'nullable|numeric',
            'width' => 'nullable|numeric',
            'length' => 'nullable|numeric',
            'total_rooms' => 'nullable|integer',
            'floors' => 'nullable|integer',
            'build_year' => 'nullable|integer',
            'furniture_status' => 'nullable|string',
            'current_condition' => 'nullable|string',
            'frontage' => 'nullable|string',
            'position' => 'nullable|string',
            // --- Định giá (Valuations) ---
            'valuations' => 'nullable|array',
            'valuations.*.effective_date' => 'required_with:valuations|date',
            'valuations.*.total_value' => 'required_with:valuations|numeric',
            // --- Images ---
            'images' => 'required|array|min:1',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        try {
            return DB::transaction(function () use ($request, $property) {
                // 1. Cập nhật tất cả thông tin text
                $property->update($request->except(['images', 'valuations']));

                // 2. Cập nhật hình ảnh (nếu có gửi lên)
                if ($request->has('images')) {
                    $property->images()->delete();
                    foreach ($request->images as $index => $img) {
                        $property->images()->create([
                            'image_url' => $img['image_url'],
                            'public_id' => $img['public_id'],
                            'is_thumbnail' => $index === 0
                        ]);
                    }
                }

                // 3. Cập nhật hoặc Thêm mới định giá
                if ($request->has('valuations')) {
                    // Xóa cũ thêm mới hoặc update tùy logic của bạn, thường định giá là lịch sử nên chỉ thêm mới
                    $property->valuations()->delete();
                    foreach ($request->valuations as $index => $val) {
                        $property->valuations()->create($val);
                    }
                }

                return response()->json([
                    'message' => 'Cập nhật thành công!',
                    'data' => $property->load(['images', 'valuations'])
                ]);
            });
        } catch (\Exception $e) {
            return response()->json(['message' => 'Lỗi: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Xóa dự án (Tự động xóa ảnh trong DB nhờ Cascade)
     */
    public function destroy($id)
    {
        $property = Property::find($id);

        if (!$property) {
            return response()->json(['message' => 'Dự án không tồn tại'], 404);
        }

        $property->delete();

        return response()->json(['message' => 'Đã xóa bất động sản thành công'], 200);
    }
    public function importExcel(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,xls,csv'
        ]);

        try {
            // Lấy ID người dùng hiện tại
            $userId = $request->user()->id;

            // Truyền $userId vào class Import
            Excel::import(new PropertyImport($userId), $request->file('file'));

            return response()->json(['message' => 'Import thành công!']);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}
