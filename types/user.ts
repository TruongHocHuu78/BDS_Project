interface User {
  id: number
  name: string
  email: string
  phone: string
  role: string
  created_at: string
}
interface Customer {
    user_id: string;
    total_messages: number;
    unread_count: string | number;
}