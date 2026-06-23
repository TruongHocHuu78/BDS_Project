<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Message;
use Illuminate\Support\Facades\DB;

class ChatController extends Controller
{
    /**
     * PHẦN DÀNH CHO KHÁCH HÀNG (WIDGET)
     */
    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|string',
            'prompt' => 'required|string',
            'msg_count' => 'required|integer'
        ]);

        // 1. Lưu tin nhắn của khách
        Message::create([
            'user_id' => $request->user_id,
            'role'    => 'user',
            'content' => $request->prompt,
            'is_read' => false, // Mặc định là chưa đọc để admin biết
        ]);

        // 2. Trả lời tự động (Bot) - Chỉ trả lời 3 tin đầu
        $replyText = null;
        if ($request->msg_count <= 3) {
            $autoReplies = [
                "Chào bạn! Tôi là trợ lý ảo của Thiên Hà Group. Chúc bạn một ngày tốt lành!",
                "Cảm ơn bạn đã quan tâm! Bạn vui lòng để lại nhu cầu cụ thể để tôi hỗ trợ tốt nhất nhé.",
                "Hiện tại tôi đang kết nối bạn với chuyên viên tư vấn. Vui lòng đợi trong giây lát!"
            ];
            $replyText = $autoReplies[$request->msg_count - 1];

            Message::create([
                'user_id' => $request->user_id,
                'role'    => 'bot',
                'content' => $replyText,
                'is_read' => true, // Tin của bot/staff mặc định là đã đọc đối với admin
            ]);
        }

        return response()->json([
            'answer' => $replyText,
            'status' => 'success'
        ]);
    }

    /**
     * PHẦN DÀNH CHO ADMIN (DASHBOARD)
     */

    // Lấy danh sách khách hàng và số tin nhắn chưa đọc
    public function getCustomers()
    {
        try {
            // Lấy danh sách user_id duy nhất và đếm số tin chưa đọc
            $customers = Message::select('user_id')
                ->selectRaw('COUNT(*) as total_messages')
                ->selectRaw('SUM(CASE WHEN is_read = 0 AND role = "user" THEN 1 ELSE 0 END) as unread_count')
                ->selectRaw('MAX(created_at) as last_message_at') // Lấy thời gian tin mới nhất
                ->groupBy('user_id')
                ->orderBy('last_message_at', 'desc')
                ->get();

            return response()->json($customers);
        } catch (\Exception $e) {
            // Trả về lỗi chi tiết nếu có để bạn debug
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // Lấy lịch sử chat và đánh dấu đã đọc
    public function getChatHistory($userId)
    {
        // 1. Đánh dấu tất cả tin nhắn của khách này là đã đọc
        Message::where('user_id', $userId)
            ->where('role', 'user')
            ->update(['is_read' => true]);

        // 2. Lấy toàn bộ lịch sử
        $history = Message::where('user_id', $userId)
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json($history);
    }

    // Nhân viên phản hồi khách
    public function reply(Request $request)
    {
        $request->validate([
            'user_id' => 'required|string',
            'content' => 'required|string'
        ]);

        $message = Message::create([
            'user_id' => $request->user_id,
            'role'    => 'staff',
            'content' => $request->content,
            'is_read' => true,
        ]);

        return response()->json($message);
    }
}
