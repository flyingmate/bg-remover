'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { XCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function FailContent() {
    const searchParams = useSearchParams();
    const errorCode = searchParams.get('code');
    const errorMessage = searchParams.get('message');

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6">
            <div className="bg-red-500/10 p-4 rounded-3xl border border-red-500/20 mb-10 group hover:scale-105 transition-transform">
                <XCircle className="w-20 h-20 text-red-500 group-hover:animate-pulse" />
            </div>
            <h1 className="text-5xl font-extrabold mb-4 tracking-tight">결제 실패</h1>
            <div className="bg-slate-900 border border-white/5 p-8 rounded-[2rem] max-w-lg w-full mb-12 shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-red-500/50 to-transparent"></div>
                <p className="text-slate-400 text-lg mb-6 leading-relaxed text-center font-medium">
                    결제 과정 중 문제가 발생했습니다. <br /> 아래 오류 내용을 확인해 주세요.
                </p>
                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between p-4 bg-slate-950 rounded-2xl border border-white/5">
                        <span className="text-slate-500 text-sm font-bold uppercase tracking-wider">에러 코드</span>
                        <span className="text-red-400 font-mono font-bold">{errorCode || 'UNKNOWN_ERROR'}</span>
                    </div>
                    <div className="flex flex-col gap-2 p-4 bg-slate-950 rounded-2xl border border-white/5">
                        <span className="text-slate-500 text-sm font-bold uppercase tracking-wider">에러 메시지</span>
                        <span className="text-white font-medium leading-relaxed">{errorMessage || '알 수 없는 오류가 발생했습니다.'}</span>
                    </div>
                </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
                <Link
                    href="/"
                    className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate-950 rounded-2xl font-extrabold text-lg hover:bg-slate-200 transition-all shadow-xl hover:-translate-y-1 active:translate-y-0"
                >
                    <ArrowLeft size={20} /> 홈으로 돌아가기
                </Link>
                <button
                    onClick={() => window.location.href = '#pricing'}
                    className="flex-1 px-8 py-4 bg-slate-800 text-white rounded-2xl font-bold text-lg hover:bg-slate-700 transition-all text-center border border-white/5 shadow-lg underline-offset-4 hover:underline"
                >
                    다시 시도하기
                </button>
            </div>
        </div>
    );
}

export default function FailPage() {
    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6">
                <XCircle className="w-16 h-16 text-red-500 mb-6" />
                <h1 className="text-3xl font-bold mb-2 text-red-400">오류 확인 중...</h1>
            </div>
        }>
            <FailContent />
        </Suspense>
    );
}
