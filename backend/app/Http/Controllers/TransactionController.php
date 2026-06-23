<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Commission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    // Lấy danh sách giao dịch kèm thông tin liên quan
    public function index()
    {
        // 1. Lấy tất cả transactions + user + commission (nếu có)
        $transactions = Transaction::with(['user', 'commission'])
            ->latest()
            ->get();

        // 2. Map lại dữ liệu → chuẩn hóa logic tiền
        $transactions = $transactions->map(function ($item) {

            // Doanh thu
            $price = $item->price ?? 0;

            // Hoa hồng: ưu tiên DB, nếu không có thì tính 20%
            $commission = $item->commission_amount ?? ($price * 0.2);

            return [
                'id' => $item->id,
                'price' => $price,
                'status' => $item->status,
                'created_at' => $item->created_at,

                // user
                'user' => [
                    'name' => $item->user->name ?? 'Không rõ'
                ],

                // chuẩn hóa commission
                'final_commission' => $commission,

                // nếu bạn vẫn muốn giữ structure cũ
                'commission' => [
                    'amount' => $commission
                ]
            ];
        });

        // 3. Tính stats LUÔN tại backend (chuẩn nhất)
        $successItems = $transactions->where('status', 'success');

        $totalRevenue = $successItems->sum('price');
        $totalCommission = $successItems->sum('final_commission');

        return response()->json([
            'success' => true,
            'data' => $transactions,
            'stats' => [
                'revenue' => $totalRevenue,
                'commission' => $totalCommission,
                'count' => $successItems->count()
            ]
        ]);
    }

    // Xem chi tiết một giao dịch
    public function show($id)
    {
        $transaction = Transaction::with(['user', 'property', 'commission'])->findOrFail($id);
        return response()->json($transaction);
    }

    // Cập nhật trạng thái giao dịch (Ví dụ: từ pending sang success thủ công)
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,success,cancel'
        ]);

        $transaction = Transaction::findOrFail($id);

        DB::transaction(function () use ($transaction, $request) {
            $transaction->update(['status' => $request->status]);

            // Nếu thành công thì đảm bảo có commission (nếu chưa có)
            if ($request->status === 'success' && !$transaction->commission) {
                Commission::create([
                    'user_id' => $transaction->user_id,
                    'transaction_id' => $transaction->id,
                    'amount' => $transaction->price * 0.1, // Mặc định 10%
                ]);
            }
        });

        return response()->json(['message' => 'Cập nhật trạng thái thành công']);
    }

    // Xóa giao dịch (Hệ thống sẽ tự xóa Commission nhờ onDelete cascade)
    public function destroy($id)
    {
        $transaction = Transaction::findOrFail($id);
        $transaction->delete();
        return response()->json(['message' => 'Đã xóa giao dịch']);
    }
}
