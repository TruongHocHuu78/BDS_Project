// Định nghĩa cấu trúc của một bản ghi Contact từ Database
export interface Contact {
  id: number;
  name: string;
  phone: string;
  message: string | null;
  status: 'new' | 'replied' | 'pending'; // Khớp với các enum status của bạn
  created_at: string; // Laravel trả về dạng chuỗi ISO
  updated_at: string;
}

// Kiểu dữ liệu khi gửi Form (thường không có ID và Timestamps)
export interface ContactFormData {
  name: string;
  phone: string;
  message: string;
}

// Kiểu dữ liệu cho phản hồi từ API (nếu cần dùng)
export interface ApiResponse<T> {
  message?: string;
  data: T;
  errors?: Record<string, string[]>;
}