<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\Lead;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Lấy dữ liệu tổng quan cho trang Dashboard chính
     */
    public function index()
    {
        $properties = Property::select('price')->get();
        $totalValue = $properties->sum('price');
        $listingCount = $properties->count();
        $leadsCount = Lead::where('status', 'new')->count();

        // CHỈ LẤY GIAO DỊCH THÀNH CÔNG ĐỂ TÍNH HOA HỒNG
        $successTransactions = Transaction::where('status', 'success')->get();

        // 2. Tính tổng doanh thu THỰC TẾ (từ đơn thành công)
        $actualRevenue = $successTransactions->sum('price');

        // 3. Tính hoa hồng THỰC TẾ (20% của những đơn thành công)
        $totalCommission = $successTransactions->reduce(function ($carry, $item) {
            // Ưu tiên tiền hoa hồng trong DB, nếu không có thì lấy 20% giá trị đơn đó
            $amount = $item->commission_amount ?? ($item->price * 0.2);
            return $carry + $amount;
        }, 0);

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'totalValue' => $totalValue, // Giá trị niêm yết BĐS
                    'listingCount' => $listingCount,
                    'leadsCount' => $leadsCount,
                    'revenue' => $actualRevenue,    // <--- Thêm cái này để hiện doanh thu thực
                    'commission' => $totalCommission, // <--- Sẽ trả về đúng 2.159.800 đ
                ],
                'recent_properties' => Property::with('images')->latest()->take(5)->get(),
                'user' => auth()->user()
            ]
        ]);
    }

    /**
     * Lấy dữ liệu cho trang Giao dịch (Transactions)
     */
    public function transactions(Request $request)
    {
        $query = Transaction::with(['user:id,name', 'plan:id,title,name']);

        // Lọc theo trạng thái nếu có
        if ($request->has('status') && $request->status !== 'Tất cả') {
            $query->where('status', $request->status);
        }

        // Tìm kiếm theo tên user hoặc mã TRX
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->whereHas('user', function ($u) use ($search) {
                    $u->where('name', 'like', "%{$search}%");
                })->orWhere('id', 'like', "%{$search}%");
            });
        }

        $transactions = $query->orderBy('created_at', 'desc')->get();

        // Tính toán nhanh stats cho trang giao dịch
        $totalRevenue = $transactions->sum('price');

        // Tính hoa hồng thực tế (ưu tiên từ bảng commission, nếu không mặc định 20% như frontend)
        $totalCommission = $transactions->reduce(function ($carry, $item) {
            $amount = $item->commission_amount ?? ($item->price * 0.2);
            return $carry + $amount;
        }, 0);

        return response()->json([
            'success' => true,
            'data' => $transactions,
            'summary' => [
                'revenue' => $totalRevenue,
                'commission' => $totalCommission,
                'count' => $transactions->count()
            ]
        ]);
    }

    /**
     * Thông tin user hiện tại
     */
    public function me(Request $request)
    {
        return response()->json($request->user());
    }
}
