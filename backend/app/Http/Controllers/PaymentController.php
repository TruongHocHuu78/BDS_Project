<?php

namespace App\Http\Controllers;

use App\Models\Plan;
use App\Models\Property;
use App\Models\Subscription;
use App\Models\UnlockedProperty;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;

class PaymentController extends Controller
{

    public function momoPayment(Request $request)
    {

        $request->validate([
            'plan_id' => 'required|exists:plans,id'
        ]);

        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Bạn cần đăng nhập để thanh toán'], 401);
        }
        $plan = Plan::findOrFail($request->plan_id);

        $endpoint = config('momo.endpoint');

        $partnerCode = config('momo.partner_code');
        $accessKey = config('momo.access_key');
        $secretKey = config('momo.secret_key');

        $orderId = time();
        $requestId = time();

        $amount = $plan->price;

        $orderInfo = "Thanh toán gói " . $plan->name;

        $redirectUrl = route('momo.return');
        $ipnUrl = route('momo.ipn');

        $extraData = base64_encode(json_encode([
            'plan_id' => $plan->id,
            'user_id' => Auth::id()
        ]));

        $requestType = "payWithATM"; #payWithATM captureWallet
        $bankCode = "SML";
        $rawHash =
            "accessKey=" . $accessKey .
            "&amount=" . $amount .
            "&extraData=" . $extraData .
            "&ipnUrl=" . $ipnUrl .
            "&orderId=" . $orderId .
            "&orderInfo=" . $orderInfo .
            "&partnerCode=" . $partnerCode .
            "&redirectUrl=" . $redirectUrl .
            "&requestId=" . $requestId .
            "&requestType=" . $requestType;

        $signature = hash_hmac("sha256", $rawHash, $secretKey);

        $data = [
            "partnerCode" => $partnerCode,
            "requestId" => $requestId,
            "amount" => $amount,
            "orderId" => $orderId,
            "orderInfo" => $orderInfo,
            "redirectUrl" => $redirectUrl,
            "ipnUrl" => $ipnUrl,
            "lang" => "vi",
            "extraData" => $extraData,
            "requestType" => $requestType,
            "signature" => $signature,
            "bankCode" => $bankCode,
        ];

        $response = Http::post($endpoint, $data)->json();

        return response()->json([
            "payUrl" => $response["payUrl"]
        ]);
    }
    public function payToUnlockProperty(Request $request)
    {
        // 1. Validate đầu vào
        $request->validate([
            'property_id' => 'required|exists:properties,id'
        ]);

        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Bạn cần đăng nhập để thanh toán'], 401);
        }

        $property = Property::findOrFail($request->property_id);

        // 2. Kiểm tra xem đã mở khóa chưa
        $alreadyUnlocked = UnlockedProperty::where('user_id', $user->id)
            ->where('property_id', $property->id)
            ->exists();

        if ($alreadyUnlocked) {
            return response()->json(['message' => 'Sản phẩm này đã được mở khóa trước đó.'], 400);
        }

        // 3. Lấy giá mở khóa và cấu hình MoMo
        $amount = (int) $property->unlock_price; // Ép kiểu về Int để tránh số thập phân
        if ($amount <= 0) {
            return response()->json(['message' => 'Sản phẩm này không yêu cầu phí mở khóa.'], 400);
        }

        $endpoint = config('momo.endpoint');
        $partnerCode = config('momo.partner_code');
        $accessKey = config('momo.access_key');
        $secretKey = config('momo.secret_key');

        // Sử dụng time() làm ID như hàm momoPayment để đảm bảo độ dài và định dạng chuẩn
        $orderId = time();
        $requestId = (string)time();
        $orderInfo = "Mở khóa thông tin: " . $property->title;

        // Lưu ý: route('momo.return') đảm bảo format URL chuẩn hơn gõ tay localhost
        $redirectUrl = route('momo.return');
        $ipnUrl = route('momo.ipn');

        // 4. extraData bọc lại giống hàm momoPayment
        $extraData = base64_encode(json_encode([
            'type' => 'unlock_property',
            'user_id' => $user->id,
            'property_id' => $property->id,
        ]));

        // Đổi sang payWithATM hoặc captureWallet tùy theo tài khoản MoMo của bạn (nên để giống hàm đang chạy được)
        $requestType = "payWithATM";
        $bankCode = "SML";

        // 5. Xây dựng chuỗi RawHash - THỨ TỰ CỰC KỲ QUAN TRỌNG
        $rawHash =
            "accessKey=" . $accessKey .
            "&amount=" . $amount .
            "&extraData=" . $extraData .
            "&ipnUrl=" . $ipnUrl .
            "&orderId=" . $orderId .
            "&orderInfo=" . $orderInfo .
            "&partnerCode=" . $partnerCode .
            "&redirectUrl=" . $redirectUrl .
            "&requestId=" . $requestId .
            "&requestType=" . $requestType;

        $signature = hash_hmac("sha256", $rawHash, $secretKey);

        // 6. Mảng data gửi đi (Phải khớp hoàn toàn với rawHash)
        $data = [
            "partnerCode" => $partnerCode,
            "requestId" => $requestId,
            "amount" => $amount,
            "orderId" => $orderId,
            "orderInfo" => $orderInfo,
            "redirectUrl" => $redirectUrl,
            "ipnUrl" => $ipnUrl,
            "lang" => "vi",
            "extraData" => $extraData,
            "requestType" => $requestType,
            "signature" => $signature,
            "bankCode" => $bankCode, // Thêm bankCode nếu dùng payWithATM
        ];

        try {
            $response = Http::post($endpoint, $data)->json();

            if (isset($response['payUrl'])) {
                return response()->json(['payUrl' => $response['payUrl']]);
            }

            return response()->json([
                'message' => 'Lỗi từ phía MoMo: ' . ($response['message'] ?? 'Unknown'),
                'momo_response' => $response // Debug để xem MoMo báo sai trường nào
            ], 500);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Không thể kết nối đến máy chủ thanh toán.'], 500);
        }
    }
    public function momoReturn(Request $request)
    {
        // 1. Kiểm tra mã kết quả từ MoMo (0 là thành công)
        if ($request->resultCode != 0) {
            return redirect('http://localhost:3000/customer/pricing?status=payment_failed');
        }

        // 2. Giải mã dữ liệu extraData
        $data = json_decode(base64_decode($request->extraData), true);

        if (!$data || !isset($data['user_id'])) {
            return redirect('http://localhost:3000/customer/pricing?status=error_invalid_data');
        }

        $userId = $data['user_id'];
        // Ép kiểu amount về float/double để tránh lỗi tính toán hoặc format chuỗi
        $amount = (float) $request->amount;
        $momoOrderId = $request->orderId;

        // --- TRƯỜNG HỢP 1: MỞ KHÓA SẢN PHẨM LẺ (Unlock Property) ---
        if (isset($data['type']) && $data['type'] === 'unlock_property') {
            $propertyId = $data['property_id'];

            // SỬA TÊN CỘT: Từ price_paid thành amount_paid theo đúng Schema của bạn
            \App\Models\UnlockedProperty::firstOrCreate(
                ['user_id' => $userId, 'property_id' => $propertyId],
                [
                    'amount_paid'   => $amount,
                    'momo_order_id' => $momoOrderId
                ]
            );

            // Lưu log giao dịch
            \App\Models\Transaction::create([
                'user_id'     => $userId,
                'property_id' => $propertyId,
                'price'       => $amount,
                'status'      => 'success',
                'type'        => 'unlock'
            ]);

            return redirect("http://localhost:3000/customer/properties/{$propertyId}?status=unlocked");
        }

        // --- TRƯỜNG HỢP 2: MUA GÓI HỘI VIÊN (Subscription Plan) ---
        if (isset($data['plan_id'])) {
            $plan = \App\Models\Plan::find($data['plan_id']);

            if (!$plan) {
                return redirect('http://localhost:3000/customer/pricing?status=plan_not_found');
            }

            // 1. Cập nhật hoặc tạo mới Subscription
            \App\Models\Subscription::updateOrCreate(
                ['user_id' => $userId],
                [
                    'plan_id'    => $plan->id,
                    'starts_at'  => now(),
                    'expires_at' => now()->addMonth(),
                    'status'     => 'active'
                ]
            );

            // 2. Lưu log giao dịch
            $transaction = \App\Models\Transaction::create([
                'user_id' => $userId,
                'plan_id' => $plan->id,
                'price'   => $amount,
                'status'  => 'success',
                'type'    => 'subscription'
            ]);

            // 3. Tính toán hoa hồng (Nếu cần)
            $commissionRate = 0.1;
            \App\Models\Commission::create([
                'user_id'        => $userId,
                'transaction_id' => $transaction->id,
                'amount'         => $amount * $commissionRate,
            ]);

            return redirect('http://localhost:3000/customer/dashboard?status=subscription_success');
        }

        return redirect('http://localhost:3000/customer/pricing?status=error_unknown_type');
    }
    public function momoIpn(Request $request)
    {
        // 1. Kiểm tra chữ ký (signature) từ MoMo để đảm bảo dữ liệu thật
        // 2. Kiểm tra resultCode == 0 (Thành công)
        if ($request->resultCode == 0) {
            $planId = $request->extraData;
            $orderId = $request->orderId; // Dùng để lưu vết giao dịch

            // Tìm User thông qua logic của bạn (có thể truyền user_id vào extraData cùng plan_id)
            // Ví dụ: extraData => "user_id=1&plan_id=2"

            // Cập nhật Database
            Subscription::updateOrCreate(...);
        }

        return response()->json(['message' => 'Received'], 200);
    }
}
