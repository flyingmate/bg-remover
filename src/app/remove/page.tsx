'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    Upload,
    ArrowLeft,
    Download,
    Loader2,
    X,
    AlertCircle,
    Zap,
    Check,
    Crown,
    LogOut
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import AuthModal from '@/components/auth/AuthModal';

interface Profile {
    id: string;
    is_pro: boolean;
    credits: number;
}

export default function RemoveBackgroundPage() {
    const router = useRouter();
    const supabase = createClient();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    const [originalPreview, setOriginalPreview] = useState<string | null>(null);
    const [resultPreview, setResultPreview] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Auth check & Profile fetch
    useEffect(() => {
        const getAuth = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setProfile(null);
                setIsAuthModalOpen(true);
                return;
            }

            const { data: profileData, error: profileError } = await supabase
                .from('user_profiles')
                .select('*')
                .eq('id', user.id)
                .maybeSingle();

            if (profileError) {
                console.error('[Remove-BG] 프로필 조회 에러:', profileError);
                // 406 에러가 계속된다면, 여기서 직접 프로필을 재생성해 보거나 대체 로직을 태울 수 있습니다.
            }

            setProfile(profileData);
        };

        getAuth();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
                getAuth();
            } else {
                setProfile(null);
                setIsAuthModalOpen(true);
            }
        });

        return () => subscription.unsubscribe();
    }, [supabase]);

    const processImage = useCallback(async (selectedFile: File) => {
        if (!profile) return;

        // Credit check
        if (!profile.is_pro && profile.credits <= 0) {
            setError('무료 횟수를 모두 사용했습니다. Pro로 업그레이드 하세요.');
            return;
        }

        // Validation
        if (selectedFile.size > 10 * 1024 * 1024) {
            setError('파일 크기가 10MB를 초과합니다.');
            return;
        }

        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(selectedFile.type)) {
            setError('지원하지 않는 파일 형식입니다. (JPG, PNG, WebP 지원)');
            return;
        }

        setError(null);
        const objectUrl = URL.createObjectURL(selectedFile);
        setOriginalPreview(objectUrl);
        setResultPreview(null);
        setIsProcessing(true);

        try {
            const formData = new FormData();
            formData.append('file', selectedFile);

            const res = await fetch('/api/remove-bg', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || '배경 제거 처리 중 오류가 발생했습니다.');
            }

            const blob = await res.blob();
            if (resultPreview) URL.revokeObjectURL(resultPreview);
            const resultUrl = URL.createObjectURL(blob);
            setResultPreview(resultUrl);

            // Update credits in DB
            if (!profile.is_pro) {
                const newCredits = Math.max(0, profile.credits - 1);
                const { error: updateError } = await supabase
                    .from('user_profiles')
                    .update({ credits: newCredits })
                    .eq('id', profile.id);

                if (!updateError) {
                    setProfile({ ...profile, credits: newCredits });
                }
            }

            // Save history
            await supabase.from('removal_history').insert({
                user_id: profile.id,
                original_url: 'uploaded',
                result_url: resultUrl
            });

        } catch (err: unknown) {
            const errorObj = err as Error;
            console.error('[Remove-BG] 오류:', errorObj);
            setError(errorObj.message || '처리 중 오류가 발생했습니다.');
            setResultPreview(null);
        } finally {
            setIsProcessing(false);
        }
    }, [profile, resultPreview, supabase]);

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) processImage(droppedFile);
    };

    const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) processImage(selectedFile);
    };

    const reset = () => {
        setOriginalPreview(null);
        setResultPreview(null);
        setError(null);
    };

    const handleDownload = () => {
        if (!resultPreview) return;
        const link = document.createElement('a');
        link.href = resultPreview;
        link.download = `bg-magic-result-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/');
    };

    const isOutOfCredits = profile && !profile.is_pro && profile.credits <= 0;

    return (
        <main className="min-h-screen bg-[#0f172a] text-slate-100 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <header className="flex items-center justify-between mb-12">
                    <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                        <ArrowLeft size={20} />
                        <span>홈으로</span>
                    </Link>

                    <div className="flex items-center gap-4">
                        {profile && (
                            <div className="px-4 py-2 bg-slate-800 rounded-full border border-white/5 flex items-center gap-3">
                                {profile.is_pro ? (
                                    <div className="flex items-center gap-2 text-yellow-500 font-bold text-sm">
                                        <Crown size={16} className="fill-yellow-500" />
                                        <span>Pro 유저 (무제한)</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Zap size={16} className="text-purple-400 fill-purple-400" />
                                        <span className="text-sm font-medium">남은 횟수: <span className="text-purple-400">{profile.credits}/5</span></span>
                                    </div>
                                )}
                            </div>
                        )}

                        <button
                            onClick={handleLogout}
                            className="p-2.5 bg-slate-800 text-slate-400 rounded-full hover:text-white transition-colors"
                            title="로그아웃"
                        >
                            <LogOut size={20} />
                        </button>

                        <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                            <Zap className="text-white fill-white" size={20} />
                        </div>
                    </div>
                </header>

                <div className="text-center mb-10">
                    <h1 className="text-3xl md:text-4xl font-bold mb-4">배경 제거하기</h1>
                    <p className="text-slate-400">이미지를 업로드하면 AI가 즉시 배경을 제거합니다.</p>
                </div>

                {/* Main Content Area */}
                <div className="bg-slate-900/50 border border-white/5 rounded-[2.5rem] p-8 md:p-12 min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden">
                    {isOutOfCredits ? (
                        /* Out of Credits State */
                        <div className="text-center max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="w-24 h-24 bg-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-8 relative">
                                <Zap size={48} className="text-pink-500" />
                                <div className="absolute inset-0 bg-pink-500 blur-2xl opacity-20 animate-pulse"></div>
                            </div>
                            <h2 className="text-3xl font-bold mb-4">무료 횟수를 모두 사용했습니다</h2>
                            <p className="text-slate-400 mb-10 leading-relaxed">
                                Pro로 업그레이드하고 무제한 배경 제거와 <br />
                                HD 고화질 다운로드 혜택을 누리세요!
                            </p>
                            <Link
                                href="/#pricing"
                                className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold text-xl hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-purple-500/20 group"
                            >
                                <Crown size={24} className="group-hover:rotate-12 transition-transform" />
                                Pro로 업그레이드 하세요
                            </Link>
                        </div>
                    ) : !originalPreview ? (
                        /* Upload Zone */
                        <div
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={onDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full max-w-2xl border-2 border-dashed border-white/10 rounded-3xl p-16 flex flex-col items-center justify-center cursor-pointer hover:border-purple-500/50 hover:bg-purple-500/5 transition-all group"
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={onFileSelect}
                                className="hidden"
                                accept="image/png,image/jpeg,image/webp"
                            />
                            <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform group-hover:bg-purple-500 shadow-xl group-hover:shadow-purple-500/20">
                                <Upload size={32} className="text-slate-400 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">이미지를 드래그하거나 클릭하여 업로드</h3>
                            <p className="text-slate-500 mb-6">지원 형식: JPG, PNG, WebP (최대 10MB)</p>

                            {error && (
                                <div className="flex items-center gap-2 text-pink-500 bg-pink-500/10 px-4 py-2 rounded-lg text-sm border border-pink-500/20">
                                    <AlertCircle size={16} />
                                    {error}
                                </div>
                            )}
                        </div>
                    ) : (
                        /* Results View */
                        <div className="w-full h-full flex flex-col">
                            <div className="flex justify-end mb-6">
                                <button
                                    onClick={reset}
                                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
                                >
                                    <X size={18} /> 다른 이미지 업로드
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full items-center">
                                {/* Original */}
                                <div className="space-y-4">
                                    <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border-2 border-white/5 bg-slate-950">
                                        <Image src={originalPreview} alt="Original" fill className="object-contain" />
                                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold">
                                            Original
                                        </div>
                                    </div>
                                </div>

                                {/* Result */}
                                <div className="space-y-4">
                                    <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border-2 border-white/5 bg-[url('/vercel.svg')] bg-[length:20px_20px] bg-slate-800">
                                        <div className="absolute inset-0 bg-[#1e293b] opacity-50"></div>

                                        {isProcessing ? (
                                            <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-slate-900/40 backdrop-blur-sm">
                                                <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
                                                <p className="text-lg font-bold animate-pulse">배경 제거 중...</p>
                                                <p className="text-sm text-slate-400 mt-2">머리카락 끝까지 섬세하게 따내는 중</p>
                                            </div>
                                        ) : (
                                            resultPreview && (
                                                <>
                                                    <Image
                                                        src={resultPreview}
                                                        alt="Result"
                                                        fill
                                                        className="object-contain"
                                                    />
                                                    <div className="absolute top-4 left-4 bg-purple-600/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                                                        <Check size={12} /> AI 제거 완료
                                                    </div>
                                                </>
                                            )
                                        )}
                                    </div>

                                    <div className="pt-4 flex flex-col gap-4">
                                        <button
                                            onClick={handleDownload}
                                            disabled={isProcessing || !resultPreview}
                                            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-purple-500/10"
                                        >
                                            <Download size={22} />
                                            결과 이미지 다운로드 (PNG)
                                        </button>
                                        {error && (
                                            <div className="flex items-center justify-center gap-2 text-pink-500 text-sm">
                                                <AlertCircle size={16} />
                                                {error}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Decorative elements */}
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-purple-600/10 blur-[100px] pointer-events-none"></div>
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-pink-600/10 blur-[100px] pointer-events-none"></div>
                </div>

                {/* Quick Tips */}
                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                        <h4 className="font-bold mb-2 flex items-center gap-2">
                            <Zap size={16} className="text-yellow-500" /> 조명 확인
                        </h4>
                        <p className="text-sm text-slate-400">인물과 배경의 대조가 뚜렷할수록 더 완벽한 결과가 나옵니다.</p>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                        <h4 className="font-bold mb-2 flex items-center gap-2">
                            <Upload size={16} className="text-blue-500" /> 고화질 권장
                        </h4>
                        <p className="text-sm text-slate-400">가능한 높은 해상도의 이미지를 업로드하여 디테일을 살리세요.</p>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                        <h4 className="font-bold mb-2 flex items-center gap-2">
                            <Download size={16} className="text-green-500" /> 투명 배경
                        </h4>
                        <p className="text-sm text-slate-400">배경이 없는 투명 PNG 상태로 저장되어 즉시 합성이 가능합니다.</p>
                    </div>
                </div>
            </div>

            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => {
                    setIsAuthModalOpen(false);
                }}
            />
        </main>
    );
}
