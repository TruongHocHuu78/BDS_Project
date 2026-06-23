interface ChatMessage {
    id: number;
    user_id: string;
    role: 'user' | 'bot' | 'staff';
    content: string;
    created_at: string;
}