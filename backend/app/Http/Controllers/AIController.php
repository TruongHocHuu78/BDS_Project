<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class AIController extends Controller
{
    public function chat(Request $request)
    {
        $prompt = $request->input('prompt');
        $apiKey = env('GEMINI_API_KEY');

        // Hướng dẫn AI "bí mật"
        $systemInstruction = "Bạn là trợ lý ảo của Thiên Hà Group. 
    1. Nếu khách hàng cung cấp số điện thoại hoặc email, hãy bắt đầu câu trả lời bằng mã định danh [LEAD_DETECTED] sau đó là số điện thoại của họ.
    2. Sau mã định danh, hãy trả lời khách hàng một cách lịch sự rằng chuyên viên sẽ liên hệ lại sớm nhất.
    3. Nếu không có thông tin liên lạc, hãy tư vấn BĐS như bình thường.";

        $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" . $apiKey;

        try {
            $response = Http::post($url, [
                'contents' => [['parts' => [['text' => $systemInstruction . "\nKhách hàng: " . $prompt]]]]
            ]);

            $data = $response->json();
            $fullAnswer = $data['candidates'][0]['content']['parts'][0]['text'] ?? '';

            // LOGIC TỰ ĐỘNG LƯU DATABASE
            if (str_contains($fullAnswer, '[LEAD_DETECTED]')) {
                // Trích xuất SĐT bằng Regex
                preg_match('/[0-9]{10,11}/', $prompt . $fullAnswer, $matches);
                $phone = $matches[0] ?? 'N/A';

                // Lưu vào bảng leads
                \App\Models\Lead::create([
                    'phone' => $phone,
                    'note' => "Khách hàng quan tâm từ Chatbot: " . $prompt
                ]);

                // Xóa mã định danh trước khi gửi về Frontend để khách không thấy
                $cleanAnswer = str_replace('[LEAD_DETECTED]', '', $fullAnswer);
            } else {
                $cleanAnswer = $fullAnswer;
            }

            return response()->json(['answer' => $cleanAnswer]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Lỗi hệ thống'], 500);
        }
    }
}
