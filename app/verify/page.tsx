"use client";
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VerifyPage() {
    const searchParams = useSearchParams();
    const email = searchParams.get('email');
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const router = useRouter();

    useEffect(() => {
        if (email) {
            fetch('http://127.0.0.1:8000/api/verify-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            })
            .then(res => res.ok ? setStatus('success') : setStatus('error'))
            .catch(() => setStatus('error'));
        }
    }, [email]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="max-w-md w-full bg-white p-10 rounded-[40px] shadow-xl text-center">
                {status === 'loading' && <Loader2 className="w-12 h-12 animate-spin mx-auto text-amber-500" />}
                {status === 'success' && (
                    <>
                        <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                        <h1 className="text-2xl font-bold">Xác minh thành công!</h1>
                        <button onClick={() => router.push('/login')} className="mt-6 w-full bg-black text-white py-3 rounded-xl">Đăng nhập ngay</button>
                    </>
                )}
                {status === 'error' && (
                    <>
                        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <h1 className="text-2xl font-bold">Xác minh thất bại</h1>
                        <p className="text-gray-500">Link không hợp lệ hoặc đã hết hạn.</p>
                    </>
                )}
            </div>
        </div>
    );
}