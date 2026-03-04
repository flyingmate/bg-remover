'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Upload,
  Zap,
  ShoppingBag,
  UserSquare,
  Palette,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  Plus,
  LogOut,
  ShieldAlert
} from 'lucide-react';
import { loadTossPayments, type TossPaymentsWidgets } from '@tosspayments/tosspayments-sdk';
import { nanoid } from 'nanoid';
import DemoSlider from '@/components/DemoSlider';
import { createClient } from '@/utils/supabase/client';
import AuthModal from '@/components/auth/AuthModal';
import { X } from 'lucide-react';

export default function Home() {
  const supabase = createClient();
  const [user, setUser] = useState<unknown>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showPaymentWidget, setShowPaymentWidget] = useState(false);
  const [widgets, setWidgets] = useState<TossPaymentsWidgets | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleUpgrade = async () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setShowPaymentWidget(true);
  };

  useEffect(() => {
    if (showPaymentWidget && user && !widgets) {
      const initWidget = async () => {
        try {
          const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || "";
          if (!clientKey) throw new Error("Toss Client Key is missing");
          const tossPayments = await loadTossPayments(clientKey);

          const widgetsInstance = tossPayments.widgets({
            customerKey: (user as any).id,
          });

          await widgetsInstance.setAmount({
            currency: "KRW",
            value: 9900,
          });

          await Promise.all([
            widgetsInstance.renderPaymentMethods({
              selector: "#payment-method",
              variantKey: "DEFAULT",
            }),
            widgetsInstance.renderAgreement({
              selector: "#agreement",
              variantKey: "AGREEMENT",
            }),
          ]);

          setWidgets(widgetsInstance);
        } catch (error) {
          console.error('[Toss Widget Error]', error);
          alert('결제 위젯을 불러오는 중 오류가 발생했습니다.');
        }
      };
      initWidget();
    }
  }, [showPaymentWidget, user, widgets]);

  const requestWidgetPayment = async () => {
    if (!widgets) return;
    try {
      await widgets.requestPayment({
        orderId: nanoid(),
        orderName: "BG Magic Pro 플랜 업그레이드",
        successUrl: window.location.origin + "/payment/success",
        failUrl: window.location.origin + "/payment/fail",
        customerEmail: (user as any).email,
        customerName: (user as any).user_metadata?.full_name || '김토스',
      });
    } catch (error) {
      console.error('[Toss Payment Error]', error);
    }
  };

  return (
    <main className="min-h-screen">
      {/* Header/Nav */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/50 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Zap className="text-white fill-white" size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight">BG Magic</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">기능</a>
            <a href="#pricing" className="hover:text-white transition-colors">가격</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>

            {user ? (
              <div className="flex items-center gap-4">
                {(user as any)?.email === 'test@example.com' && (
                  <Link href="/admin" className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-purple-400 border border-purple-500/20 rounded-full font-bold hover:bg-slate-700 transition-all">
                    <ShieldAlert size={16} />
                    관리자
                  </Link>
                )}
                <Link href="/remove" className="px-5 py-2.5 bg-white text-slate-950 rounded-full font-bold hover:bg-slate-200 transition-all">
                  도구로 이동
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-5 py-2.5 bg-white text-slate-950 rounded-full font-bold hover:bg-slate-200 transition-all"
              >
                로그인 / 시작하기
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[#0f172a]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-30">
          <Image
            src="/hero-bg.png"
            alt="Hero Background"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 hero-gradient-overlay" />
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-semibold mb-8 animate-float">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
            </span>
            새로운 AI 엔진 업데이트 v2.0
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight">
            AI로 이미지 배경을 <br />
            <span className="text-gradient">1초만에 제거하세요</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mb-10 leading-relaxed">
            복잡한 편집 프로그램 없이 클릭 한 번으로 완벽한 누끼 따기.
            머리카락 한 올까지 섬세하게 분리하는 가장 강력한 AI 엔진을 경험해보세요.
          </p>

          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            {user ? (
              <Link href="/remove" className="relative flex items-center gap-3 px-10 py-5 bg-white text-slate-950 rounded-2xl font-bold text-xl hover:scale-[1.02] active:scale-95 transition-all shadow-2xl">
                <Upload size={24} />
                이미지 업로드하여 시작하기
              </Link>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="relative flex items-center gap-3 px-10 py-5 bg-white text-slate-950 rounded-2xl font-bold text-xl hover:scale-[1.02] active:scale-95 transition-all shadow-2xl"
              >
                <Upload size={24} />
                로그인하여 시작하기 (무료 5회)
              </button>
            )}
          </div>
          <p className="mt-6 text-sm text-slate-500">
            {user ? '로그인 됨 | 무료 횟수 제공' : '회원가입 후 무료 5회 제공'}
          </p>
        </div>
      </section>

      {/* Demo Section */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">비교할 수 없는 정교함</h2>
            <p className="text-slate-400">슬라이더를 움직여 AI 배경 제거 성능을 직접 확인해보세요.</p>
          </div>
          <div className="flex justify-center">
            <DemoSlider />
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-16">언제 어디서나 무궁무진하게</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            {[
              {
                icon: <ShoppingBag className="text-purple-500" />,
                title: "쇼핑몰 상품 사진",
                desc: "흰색 배경으로 즉각 전환하여 오픈마켓 가이드라인을 바로 통과하세요."
              },
              {
                icon: <UserSquare className="text-pink-500" />,
                title: "SNS 프로필",
                desc: "다양한 배경 템플릿과 결합하여 눈에 띄는 나만의 프로필을 만드세요."
              },
              {
                icon: <Palette className="text-blue-500" />,
                title: "디자인 작업",
                desc: "복잡한 누끼 작업 시간을 90% 단축하고 창의적인 작업에 집중하세요."
              }
            ].map((useCase, i) => (
              <div key={i} className="p-8 bg-glass rounded-3xl group hover:bg-white/15 transition-all">
                <div className="w-14 h-14 bg-slate-950 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                  {useCase.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4">{useCase.title}</h3>
                <p className="text-slate-400 leading-relaxed">{useCase.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">합리적인 요금제</h2>
            <p className="text-slate-400">필요한 만큼만 결제하고 바로 시작하세요.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <div className="p-10 rounded-3xl bg-glass border-white/5 flex flex-col items-center">
              <span className="text-slate-400 font-medium mb-4">무료 플랜</span>
              <div className="text-5xl font-extrabold mb-8 flex items-baseline">
                ₩0 <span className="text-lg text-slate-500 font-normal ml-2">/평생</span>
              </div>
              <ul className="space-y-4 mb-10 w-full">
                {[
                  "일일 5회 배경 제거",
                  "표준 화질 다운로드",
                  "클라우드 저장 미지원"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-300">
                    <CheckCircle2 size={18} className="text-slate-500" /> {item}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => !user && setIsAuthModalOpen(true)}
                className="w-full py-4 rounded-2xl bg-slate-800 text-white font-bold hover:bg-slate-700 transition-all focus:ring-2 focus:ring-slate-500"
              >
                {user ? '이미 이용 중' : '무료로 시작하기'}
              </button>
            </div>

            {/* Pro Plan */}
            <div className="relative gradient-border">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-1 rounded-full text-xs font-bold text-white uppercase tracking-wider">
                가장 인기있는 선택
              </div>
              <div className="p-10 rounded-3xl bg-slate-950 h-full flex flex-col items-center relative z-10">
                <span className="text-purple-400 font-medium mb-4">Pro 플랜</span>
                <div className="text-5xl font-extrabold mb-8 flex items-baseline">
                  ₩9,900 <span className="text-lg text-slate-500 font-normal ml-2">/월</span>
                </div>
                <ul className="space-y-4 mb-10 w-full">
                  {[
                    "무제한 배경 제거",
                    "HD 고화질 다운로드",
                    "배경 직접 업로드 및 합성",
                    "우선적인 고객 지원"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-slate-300 font-medium">
                      <CheckCircle2 size={18} className="text-purple-500" /> {item}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={handleUpgrade}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all transform hover:-translate-y-1"
                >
                  Pro로 업그레이드
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">자주 묻는 질문</h2>
            <p className="text-slate-400 flex items-center justify-center gap-2">
              궁금한 점이 있으신가요? <HelpCircle size={18} />
            </p>
          </div>
          <div className="space-y-4">
            {[
              { q: "이미지 용량 제한이 있나요?", a: "최대 10MB 크기의 이미지까지 처리가 가능합니다. Pro 사용자는 대용량 업로드도 속도 저하 없이 이용하실 수 있습니다." },
              { q: "배경 제거 성능이 마음에 들지 않으면 어떡하죠?", a: "AI 모델은 지속적으로 학습되고 있습니다. 결과물에서 일부 오차가 있는 경우 '수동 편집' 툴(출시 예정)을 통해 직접 수정이 가능할 예정입니다." },
              { q: "저작권 문제는 없나요?", a: "배경이 제거된 이미지의 결과물에 대한 모든 권리는 사용자에게 귀속됩니다. 상업적인 용도로도 자유롭게 활용하세요." },
              { q: "어떤 파일 형식을 지원하나요?", a: "현재 PNG, JPG, JPEG, WEBP 형식을 공식 지원하며, 투명 배경 결과물은 항상 PNG 형식으로 다운로드됩니다." }
            ].map((item, i) => (
              <div key={i} className="bg-slate-950/50 border border-white/5 rounded-2xl overflow-hidden group">
                <button className="w-full p-6 flex items-center justify-between text-left transition-colors hover:bg-white/5 text-white">
                  <span className="font-bold text-lg">{item.q}</span>
                  <Plus size={20} className="text-slate-500 group-focus:rotate-45 transition-transform" />
                </button>
                <div className="px-6 pb-6 text-slate-400 leading-relaxed">
                  {item.a}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto text-center p-16 rounded-[3rem] bg-gradient-to-br from-purple-600/20 via-pink-600/20 to-transparent border border-white/10 relative overflow-hidden">
          <div className="relative z-10 text-white">
            <h2 className="text-4xl md:text-5xl font-bold mb-8">이미지 배경 제거의 <br />강력함을 직접 느껴보세요</h2>
            {user ? (
              <Link href="/remove" className="px-10 py-5 bg-white text-slate-950 rounded-2xl font-bold text-xl hover:bg-slate-200 transition-all flex items-center gap-2 mx-auto shadow-xl w-fit">
                지금 도구 사용하기 <ArrowRight size={22} />
              </Link>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-10 py-5 bg-white text-slate-950 rounded-2xl font-bold text-xl hover:bg-slate-200 transition-all flex items-center gap-2 mx-auto shadow-xl w-fit"
              >
                무료로 시작하기 <ArrowRight size={22} />
              </button>
            )}
            <p className="mt-8 text-slate-400">신용카드 정보가 필요 없습니다.</p>
          </div>
          {/* Background shapes */}
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-purple-600/30 blur-[100px] animate-pulse"></div>
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-pink-600/30 blur-[100px] animate-pulse delay-700"></div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 text-white">
            <Zap className="text-purple-500" size={20} />
            <span className="font-bold tracking-tight">BG Magic</span>
          </div>
          <p className="text-slate-500 text-sm">© 2026 BG Magic. All rights reserved.</p>
          <div className="flex gap-6 text-slate-400 text-sm">
            <a href="#" className="hover:text-white transition-colors">이용약관</a>
            <a href="#" className="hover:text-white transition-colors">개인정보처리방침</a>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Payment Widget Modal Overlay */}
      {showPaymentWidget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowPaymentWidget(false)} />
          <div className="relative bg-white w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h2 className="text-xl font-bold text-slate-900">Pro 플랜 결제하기</h2>
              <button
                onClick={() => setShowPaymentWidget(false)}
                className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-4 bg-white">
              <div id="payment-method" />
              <div id="agreement" />
            </div>

            <div className="p-8 bg-slate-50 border-t border-slate-100">
              <button
                onClick={requestWidgetPayment}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95"
              >
                9,900원 결제하기
              </button>
              <p className="text-center text-slate-400 text-sm mt-4 font-medium">
                결제 시 BG Magic 서비스 약관에 동의하게 됩니다.
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
