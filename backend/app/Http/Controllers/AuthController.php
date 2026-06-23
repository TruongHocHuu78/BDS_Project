<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    // 1. Đăng ký
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required',
            'phone' => 'required|unique:users',
            'email' => 'required|email|unique:users',
            'password' => 'required|min:6'
        ]);

        $otp = rand(100000, 999999);

        $user = User::create([
            'name' => $request->name,
            'phone' => $request->phone,
            'email' => $request->email,
            'password' => bcrypt($request->password),
            'email_otp' => $otp,
            'otp_expired_at' => now()->addMinutes(5),
        ]);

        // gửi mail OTP
        Mail::raw("Mã xác nhận của bạn là: $otp", function ($message) use ($user) {
            $message->to($user->email)
                ->subject('Mã xác nhận email');
        });

        return response()->json([
            'message' => 'Đăng ký thành công, kiểm tra email',
            'email' => $user->email
        ]);
    }

    // 2. Đăng nhập
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'phone' => 'required|string',
            'password' => 'required|string',
        ]);

        if (!Auth::attempt($credentials)) {
            return response()->json(['message' => 'Thông tin đăng nhập không chính xác.'], 401);
        }

        $user = Auth::user();

        // Kiểm tra xem đã verify chưa (nếu bạn muốn bắt buộc)
        if (!$user->verify) {
            return response()->json(['message' => 'Tài khoản chưa được xác minh email.'], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Đăng nhập thành công',
            'token' => $token,
            'user' => $user
        ]);
    }

    // 3. Xác nhận Email (Logic đơn giản dựa trên field 'verify')
    public function verifyEmail(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'otp' => 'required'
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['message' => 'Không tìm thấy user'], 404);
        }

        if ($user->email_otp !== $request->otp) {
            return response()->json(['message' => 'OTP không đúng'], 400);
        }

        if (now()->gt($user->otp_expired_at)) {
            return response()->json(['message' => 'OTP đã hết hạn'], 400);
        }

        $user->verify = 1;
        $user->email_otp = null;
        $user->save();

        return response()->json(['message' => 'Xác minh thành công']);
    }
    // 4. Quên mật khẩu - Gửi OTP
    public function forgotPassword(Request $request)
    {
        $request->validate([
            'phone' => 'required|exists:users,phone',
        ]);

        $user = User::where('phone', $request->phone)->first();
        $otp = rand(100000, 999999);

        $user->update([
            'email_otp' => $otp,
            'otp_expired_at' => now()->addMinutes(5),
        ]);

        Mail::raw("Mã khôi phục mật khẩu của bạn là: $otp", function ($message) use ($user) {
            $message->to($user->email)->subject('Khôi phục mật khẩu');
        });

        return response()->json(['message' => 'Mã OTP đã được gửi đến email đăng ký của bạn.']);
    }

    // 5. Đặt lại mật khẩu mới
    public function resetPassword(Request $request)
    {
        $request->validate([
            'phone' => 'required|exists:users,phone',
            'otp' => 'required',
            'password' => 'required|min:6|confirmed', // Cần gửi password_confirmation từ frontend
        ]);

        $user = User::where('phone', $request->phone)->first();

        if ($user->email_otp !== $request->otp || now()->gt($user->otp_expired_at)) {
            return response()->json(['message' => 'Mã OTP không hợp lệ hoặc đã hết hạn.'], 400);
        }

        $user->update([
            'password' => bcrypt($request->password),
            'email_otp' => null,
            'otp_expired_at' => null,
        ]);

        return response()->json(['message' => 'Mật khẩu đã được thay đổi thành công.']);
    }

    // 6. Gửi lại mã OTP (Resend)
    public function resendOtp(Request $request)
    {
        $request->validate(['phone' => 'required|exists:users,phone']);

        $user = User::where('phone', $request->phone)->first();
        $otp = rand(100000, 999999);

        $user->update([
            'email_otp' => $otp,
            'otp_expired_at' => now()->addMinutes(5),
        ]);

        Mail::raw("Mã xác nhận mới của bạn là: $otp", function ($message) use ($user) {
            $message->to($user->email)->subject('Gửi lại mã xác nhận');
        });

        return response()->json(['message' => 'Mã OTP mới đã được gửi.']);
    }
}
