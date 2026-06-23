<?php

namespace App\Http\Controllers;

use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        // Kiểm tra nhanh định dạng số điện thoại VN (10 số)
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:100',
            'phone' => [
                'required',
                'regex:/^0(3|5|7|8|9)[0-9]{8}$/'
            ],
            'message' => 'required|string|min:10',
        ], [
            'phone.regex' => 'Số điện thoại không đúng định dạng Việt Nam.',
            'message.min' => 'Nội dung tư vấn quá ngắn.'
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Chống Spam: Kiểm tra nếu số điện thoại này vừa gửi trong vòng 5 phút qua
        $exists = Contact::where('phone', $request->phone)
            ->where('created_at', '>', now()->subMinutes(5))
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'Bạn vừa gửi yêu cầu cách đây ít phút. Vui lòng đợi nhân viên phản hồi!'
            ], 429);
        }

        $contact = Contact::create([
            'name' => strip_tags($request->name),
            'phone' => $request->phone,
            'message' => strip_tags($request->message),
            'status' => 'new'
        ]);

        return response()->json(['message' => 'Gửi liên hệ thành công!', 'data' => $contact], 201);
    }
    // Lấy danh sách liên hệ cho Admin
    public function index()
    {
        return response()->json(Contact::latest()->get());
    }

    // Cập nhật trạng thái (ví dụ: từ 'new' sang 'replied')
    public function updateStatus(Request $request, $id)
    {
        $contact = Contact::findOrFail($id);
        $contact->update(['status' => $request->status]);
        return response()->json(['message' => 'Cập nhật thành công']);
    }

    // Xóa liên hệ
    public function destroy($id)
    {
        Contact::destroy($id);
        return response()->json(['message' => 'Đã xóa liên hệ']);
    }
}
