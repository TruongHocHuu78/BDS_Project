<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{

    // 1. Danh sách user
    public function index()
    {
        $users = User::latest()->get();

        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }
    public function me(Request $request)
    {
        $user = $request->user();
        // TỰ ĐỘNG KIỂM TRA HẾT HẠN CHO USER NÀY
        $currentSub = \App\Models\Subscription::where('user_id', $user->id)
            ->where('status', 'active')
            ->first();
        if ($currentSub && $currentSub->expires_at < now()) {
            // Đổi trạng thái
            $currentSub->update(['status' => 'expired']);

            // Gửi thông báo
            \App\Models\Notification::create([
                'user_id' => $user->id,
                'title'   => "Gói dịch vụ hết hạn",
                'message' => "Gói " . ($currentSub->plan->name ?? '') . " của bạn đã hết hạn. Hãy gia hạn ngay nhé!",
                'type'    => 'warning',
                'is_read' => false
            ]);

            // Refresh lại model để trả về plan_name là "Thành viên" ngay lập tức
            $user->unsetRelation('subscription');
        }
        // Load thông tin gói dịch vụ (subscription) đang active
        $user->load(['subscription.plan']);

        return response()->json([
            'id'          => $user->id,
            'name'        => $user->name,
            'email'       => $user->email,
            'phone'       => $user->phone,
            'gender'      => $user->gender,
            'address'     => $user->address,
            'role'        => $user->role,
            'province_id' => $user->province_id,
            'district_id' => $user->district_id,
            'ward_id'     => $user->ward_id,
            // Thêm thông tin gói dịch vụ để hiển thị trên Header
            'plan_name'   => ($user->subscription && $user->subscription->status === 'active')
                ? $user->subscription->plan->name
                : 'Thành viên',
        ]);
    }
    public function changePassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required',
            'new_password'     => 'required|min:6|confirmed', // Yêu cầu có trường new_password_confirmation
        ], [
            'current_password.required' => 'Vui lòng nhập mật khẩu hiện tại',
            'new_password.min'          => 'Mật khẩu mới phải ít nhất 6 ký tự',
            'new_password.confirmed'    => 'Xác nhận mật khẩu mới không khớp',
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }
        $user = $request->user();

        // Kiểm tra mật khẩu cũ
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'message' => 'Mật khẩu hiện tại không chính xác'
            ], 422);
        }

        // Cập nhật mật khẩu mới
        $user->update([
            'password' => Hash::make($request->new_password)
        ]);

        return response()->json(['message' => 'Đổi mật khẩu thành công']);
    }
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name'     => 'nullable|string|max:255',
            'phone'    => 'nullable|string|max:20|unique:users,phone,' . $user->id,
            'gender'   => 'nullable|string',
            'province' => 'nullable|string', // Key nhận từ Frontend
            'district' => 'nullable|string',
            'ward'     => 'nullable|string',
            'address'  => 'nullable|string',
        ]);

        // Lọc bỏ các trường rỗng
        $data = array_filter($validated, fn($value) => $value !== null && $value !== '');

        // Map lại tên key cho đúng với Migration (province -> province_id)
        $updateData = [];
        if (isset($data['name']))     $updateData['name'] = $data['name'];
        if (isset($data['phone']))    $updateData['phone'] = $data['phone'];
        if (isset($data['gender']))   $updateData['gender'] = $data['gender'];
        if (isset($data['address']))  $updateData['address'] = $data['address'];

        // Phần địa chỉ quan trọng:
        if (isset($data['province'])) $updateData['province_id'] = $data['province'];
        if (isset($data['district'])) $updateData['district_id'] = $data['district'];
        if (isset($data['ward']))     $updateData['ward_id']     = $data['ward'];

        if (!empty($updateData)) {
            $user->update($updateData);
        }

        return response()->json([
            'message' => 'Cập nhật thành công',
            'user' => $user->fresh()
        ]);
    }
    // 2. Tạo user
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'phone' => 'required|string|unique:users',
            'role' => 'required|in:admin,ctv',
            'password' => 'required|min:6'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'phone' => $request->phone,
            'role' => $request->role,
            'password' => Hash::make($request->password)
        ]);

        return response()->json([
            'message' => 'Tạo user thành công',
            'data' => $user
        ], 201);
    }

    // 3. Xem chi tiết
    public function show($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'message' => 'User không tồn tại'
            ], 404);
        }

        return response()->json($user);
    }

    // 4. Cập nhật user
    public function update(Request $request, $id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'message' => 'User không tồn tại'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'nullable|string|max:255',
            'phone' => 'nullable|string|unique:users,phone,' . $id,
            'role' => 'nullable|in:admin,ctv',
            'password' => 'nullable|min:6'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only(['name', 'phone', 'role']);

        if ($request->password) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        return response()->json([
            'message' => 'Cập nhật thành công',
            'data' => $user
        ]);
    }

    // 5. Xóa user
    public function destroy($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'message' => 'User không tồn tại'
            ], 404);
        }

        $user->delete();

        return response()->json([
            'message' => 'Xóa user thành công'
        ]);
    }
}
