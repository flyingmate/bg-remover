'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import Link from 'next/link';

function SuccessContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const confirmPayment = async () => {
            const paymentKey = searchParams.get('paymentKey');
            const orderId = searchParams.get('orderId');
            const amount = searchParams.get('amount');

            if (!paymentKey || !orderId || !amount) {
                setStatus('error');
                setMessage('결제 정보가 부족합니다.');
                return;
            }

            try {
                const response = await fetch('/api/payment/confirm', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        paymentKey,
                        orderId,
                        amount: Number(amount),
                    }),
                });

                const data = await response.json();

                if (response.ok) {
                    setStatus('success');
                } else {
                    setStatus('error');
                    setMessage(data.message || '결제 승인 중 오류가 발생했습니다.');
                }
            } catch (error) {
                console.error('Payment confirmation error:', error);
                setStatus('error');
                setMessage('서버 통신 중 오류가 발생했습니다.');
            }
        };

        confirmPayment();
    }, [searchParams]);

    if (status === 'loading') {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6">
                <Loader2 className="w-16 h-16 text-purple-500 animate-spin mb-6" />
                <h1 className="text-3xl font-bold mb-2">결제 확인 중...</h1>
                <p className="text-slate-400">잠시만 기다려 주세요. 결제를 안전하게 확인하고 있습니다.</p>
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6">
                <XCircle className="w-20 h-20 text-red-500 mb-8" />
                <h1 className="text-4xl font-extrabold mb-4">결제 실패</h1>
                <p className="text-slate-400 text-lg mb-10 max-w-md text-center">
                    {message || '알 수 없는 이유로 결제가 중단되었습니다. 다시 시도해 주세요.'}
                </p>
                <Link
                    href="/"
                    className="px-8 py-4 bg-white text-slate-950 rounded-2xl font-bold text-lg hover:bg-slate-200 transition-all"
                >
                    홈으로 돌아가기
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6">
            <div className="relative mb-10">
                <div className="absolute inset-0 bg-purple-500 blur-[80px] opacity-20 animate-pulse"></div>
                <CheckCircle2 className="relative w-24 h-24 text-purple-500" />
            </div>
            <h1 className="text-5xl font-extrabold mb-4 tracking-tight">Pro 업그레이드 완료!</h1>
            <p className="text-slate-400 text-xl mb-12 text-center max-w-lg leading-relaxed">
                축하합니다! 이제 BG Magic Pro 멤버가 되셨습니다. <br />
                무제한 배경 제거와 고화질 다운로드를 즐겨보세요.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
                <Link
                    href="/remove"
                    className="flex-1 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-purple-500/25 transition-all text-center"
                >
                    도구로 이동하기
                </Link>
                <Link
                    href="/"
                    className="flex-1 px-8 py-4 bg-slate-800 text-white rounded-2xl font-bold text-lg hover:bg-slate-700 transition-all text-center"
                >
                    홈으로 가기
                </Link>
            </div>
        </div>
    );
}

export default function SuccessPage() {
    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6">
                <Loader2 className="w-16 h-16 text-purple-500 animate-spin mb-6" />
                <h1 className="text-3xl font-bold mb-2">결제 확인 준비 중...</h1>
            </div>
        }>
            <SuccessContent />
        </Suspense>
    );
}
