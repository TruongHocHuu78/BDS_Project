<?php
namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\Plan;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SubscriptionController extends Controller
{
    /**
     * API: Đăng ký gói (Xử lý thanh toán/kích hoạt)
     */
    public function subscribe(Request $request)
    {
        $request->validate([
            'plan_id' => 'required|exists:plans,id',
        ]);

        $user = Auth::user();
        $plan = Plan::find($request->plan_id);

        // 1. Kiểm tra xem User có đang dùng gói nào không
        $existingSub = Subscription::where('user_id', $user->id)
            ->where('status', 'active')
            ->where('expires_at', '>', now())
            ->first();

        // 2. Logic kích hoạt (Nếu gói miễn phí hoặc thanh toán thành công)
        // Lưu ý: Nếu tích hợp VNPAY, đoạn này sẽ chuyển hướng sang VNPAY
        // Ở đây tôi viết logic kích hoạt trực tiếp để bạn test luồng trước
        
        $subscription = Subscription::updateOrCreate(
            ['user_id' => $user->id],
            [
                'plan_id' => $plan->id,
                'starts_at' => now(),
                'expires_at' => now()->addMonths(1), // Mặc định gói 1 tháng
                'status' => 'active',
            ]
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Đăng ký gói ' . $plan->name . ' thành công!',
            'data' => $subscription->load('plan')
        ]);
    }
    public function checkExpiredSubscriptions()
    {
        // 1. Lấy danh sách các subscription đang 'active' nhưng đã quá hạn
        $expiredSubs = Subscription::with(['plan', 'user'])
            ->where('status', 'active')
            ->where('expires_at', '<', now())
            ->get();

        $count = 0;

        foreach ($expiredSubs as $sub) {
            // 2. Cập nhật trạng thái sang expired
            $sub->update(['status' => 'expired']);

            // 3. Tạo thông báo cho người dùng
            Notification::create([
                'user_id' => $sub->user_id,
                'title'   => "Gói dịch vụ đã hết hạn ⚠️",
                'message' => "Gói " . ($sub->plan ? $sub->plan->name : 'dịch vụ') . " của bạn đã hết hạn vào ngày " . $sub->expires_at->format('d/m/Y') . ". Vui lòng gia hạn để tiếp tục sử dụng các tính năng ưu việt.",
                'type'    => 'warning',
                'is_read' => false
            ]);

            $count++;
        }

        return response()->json([
            'status' => 'success',
            'message' => "Đã xử lý $count gói dịch vụ hết hạn.",
            'processed_count' => $count
        ]);
    }
}