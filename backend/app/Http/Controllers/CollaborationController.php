<?php

namespace App\Http\Controllers;

use App\Models\Collaborations;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CollaborationController extends Controller
{
    /**
     * Lấy danh sách yêu cầu hợp tác
     */
    public function index(Request $request)
    {
        $user = Auth::user();

        // Nếu là admin, lấy toàn bộ. Nếu là user, chỉ lấy của chính họ.
        $query = Collaborations::with(['property', 'user']);

        if ($user->role !== 'admin') {
            $query->where('user_id', $user->id);
        }

        // Lọc theo trạng thái nếu có (ví dụ: ?status=pending)
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $list = $query->latest()->paginate(10);
        return response()->json($list);
    }

    /**
     * Tạo mới yêu cầu hợp tác (Hàm bạn đã có)
     */
    public function store(Request $request)
    {
        $request->validate([
            'property_id' => 'required|exists:properties,id',
            'strengths' => 'required|string|min:10',
            'agreed_terms' => 'accepted'
        ]);

        $collab = Collaborations::create([
            'property_id' => $request->property_id,
            'user_id' => auth()->id(),
            'strengths' => $request->strengths,
            'agreed_terms' => true,
            'status' => 'pending'
        ]);

        return response()->json([
            'message' => 'Gửi lời mời hợp tác thành công!',
            'data' => $collab->load('property')
        ], 201);
    }

    /**
     * Xem chi tiết 1 yêu cầu
     */
    public function show($id)
    {
        $collab = Collaborations::with(['property', 'user'])->findOrFail($id);

        // Bảo mật: Chỉ chủ nhân hoặc admin mới được xem
        if (Auth::id() !== $collab->user_id && Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Không có quyền truy cập'], 403);
        }

        return response()->json($collab);
    }

    /**
     * Cập nhật trạng thái (Thường dành cho Admin)
     */
    public function update(Request $request, $id)
{
    // 1. Lấy dữ liệu kèm theo thông tin BĐS để lấy tên tiêu đề cho thông báo
    $collab = Collaborations::with('property')->findOrFail($id);

    // 2. Kiểm tra quyền Admin
    if (Auth::user()->role !== 'admin') {
        return response()->json(['message' => 'Chỉ Admin mới có thể thực hiện'], 403);
    }

    // 3. Validate trạng thái
    $request->validate([
        'status' => 'required|in:pending,contacted,success,rejected',
    ]);

    $oldStatus = $collab->status;
    $newStatus = $request->status;

    // 4. Cập nhật trạng thái mới
    $collab->update([
        'status' => $newStatus
    ]);

    // 5. Logic tạo thông báo nếu trạng thái thay đổi
    if ($oldStatus !== $newStatus) {
        $propertyName = $collab->property ? $collab->property->title : "Bất động sản";
        $title = "";
        $message = "";
        $type = "info";

        switch ($newStatus) {
            case 'contacted':
                $title = "Đang xử lý yêu cầu";
                $message = "Admin đã tiếp nhận và đang liên hệ cho dự án: $propertyName";
                $type = "info";
                break;
            case 'success':
                $title = "Hợp tác thành công! 🎉";
                $message = "Yêu cầu hợp tác cho dự án $propertyName đã được phê duyệt thành công.";
                $type = "success";
                break;
            case 'rejected':
                $title = "Yêu cầu bị từ chối";
                $message = "Rất tiếc, yêu cầu hợp tác cho dự án $propertyName không phù hợp vào lúc này.";
                $type = "warning";
                break;
        }

        // Lưu vào bảng notifications (đảm bảo bạn đã chạy migration bảng này)
        if ($title) {
            Notification::create([
                'user_id' => $collab->user_id, // Gửi cho CTV (người tạo yêu cầu)
                'title'   => $title,
                'message' => $message,
                'type'    => $type,
                'is_read' => false
            ]);
        }
    }

    return response()->json([
        'message' => 'Cập nhật trạng thái và đã gửi thông báo cho CTV',
        'data' => $collab
    ]);
}

    /**
     * Xóa yêu cầu hợp tác
     */
    public function destroy($id)
    {
        $collab = Collaborations::findOrFail($id);

        if (Auth::id() !== $collab->user_id && Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Không có quyền xóa'], 403);
        }

        $collab->delete();
        return response()->json(['message' => 'Đã xóa yêu cầu hợp tác']);
    }
    public function myCollaborations()
    {
        $userId = auth()->id();

        // Lấy danh sách hợp tác, kèm theo thông tin Property và Ảnh sản phẩm
        $data = Collaborations::with(['property' => function ($query) {
            $query->select('id', 'title', 'district', 'commission_percent', 'price')
                ->with(['images' => function ($q) {
                    $q->limit(1);
                }]);
        }])
            ->where('user_id', $userId)
            ->latest()
            ->paginate(15);

        return response()->json($data);
    }
}
