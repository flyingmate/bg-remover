import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import {
    Users,
    Crown,
    Zap,
    TrendingUp,
    Clock,
    ArrowLeft,
    ChevronRight,
    UserCheck,
    MousePointerClick
} from 'lucide-react';
import Link from 'next/link';
import UsageChart from '@/components/admin/UsageChart';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const supabase = await createClient();

    // 1. 관리자 권한 체크 (test@example.com)
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user || user.email !== 'test@example.com') {
        redirect('/');
    }

    // 2. 데이터 가져오기 (Promise.all로 병렬 처리)
    const [
        { count: totalUsers },
        { count: proUsers },
        { data: recentUsers },
        { data: activeHistory },
        { count: monthlyUsage }
    ] = await Promise.all([
        supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('user_profiles').select('*', { count: 'exact', head: true }).eq('is_pro', true),
        supabase.from('user_profiles').select('*').order('updated_at', { ascending: false }).limit(6),
        supabase.from('removal_history').select('created_at').order('created_at', { ascending: true }),
        supabase.from('removal_history').select('*', { count: 'exact', head: true })
            .gte('created_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString())
    ]);

    const mrr = (proUsers || 0) * 9900;

    // 일별 사용량 데이터 가공
    const dailyUsageMap: Record<string, number> = {};
    activeHistory?.forEach(item => {
        const date = new Date(item.created_at).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' });
        dailyUsageMap[date] = (dailyUsageMap[date] || 0) + 1;
    });

    const chartData = Object.entries(dailyUsageMap).map(([name, usage]) => ({
        name,
        usage
    })).slice(-14); // 최근 14일치만

    return (
        <div className="min-h-screen bg-[#020617] text-slate-100 pb-20">
            {/* Top Header */}
            <header className="sticky top-0 z-50 bg-[#020617]/80 backdrop-blur-xl border-b border-white/5 px-8 h-20 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/" className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-400">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold flex items-center gap-2">
                            관리자 대시보드
                            <span className="bg-purple-500/10 text-purple-400 text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full border border-purple-500/20">
                                Staff Only
                            </span>
                        </h1>
                    </div>
                </div>
                <div className="flex items-center gap-3 bg-slate-900/50 border border-white/5 px-4 py-2 rounded-xl">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-slate-300">{user.email}</span>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-8 pt-10">
                {/* Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <StatCard
                        title="총 가입자"
                        value={totalUsers?.toLocaleString() || '0'}
                        unit="명"
                        icon={<Users className="text-blue-400" />}
                        color="blue"
                    />
                    <StatCard
                        title="Pro 구독자"
                        value={proUsers?.toLocaleString() || '0'}
                        unit="명"
                        icon={<Crown className="text-yellow-400" />}
                        color="yellow"
                    />
                    <StatCard
                        title="이번달 처리수"
                        value={monthlyUsage?.toLocaleString() || '0'}
                        unit="건"
                        icon={<Zap className="text-purple-400" />}
                        color="purple"
                    />
                    <StatCard
                        title="예상 MRR"
                        value={mrr.toLocaleString()}
                        unit="원"
                        icon={<TrendingUp className="text-emerald-400" />}
                        color="emerald"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Chart Section */}
                    <div className="lg:col-span-2 bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <MousePointerClick size={18} className="text-purple-400" />
                                일별 사용량 추이
                            </h3>
                            <span className="text-xs text-slate-500">최근 14일 기준</span>
                        </div>
                        <div className="h-[350px] w-full">
                            <UsageChart data={chartData} />
                        </div>
                    </div>

                    {/* Recent Users */}
                    <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <Clock size={18} className="text-blue-400" />
                            최근 활동 유저
                        </h3>
                        <div className="space-y-4">
                            {recentUsers?.map((u) => (
                                <div key={u.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border border-white/10">
                                            <UserCheck size={18} className="text-slate-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold truncate max-w-[120px]">{u.email}</p>
                                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">
                                                {u.is_pro ? 'PRO MEMBER' : 'FREE PLAN'}
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight size={16} className="text-slate-600" />
                                </div>
                            ))}
                            {(!recentUsers || recentUsers.length === 0) && (
                                <p className="text-center text-slate-500 py-10">데이터가 없습니다.</p>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

function StatCard({ title, value, unit, icon, color }: {
    title: string;
    value: string;
    unit: string;
    icon: React.ReactNode;
    color: 'blue' | 'yellow' | 'purple' | 'emerald'
}) {
    const colors = {
        blue: 'from-blue-500/20 to-transparent border-blue-500/20 shadow-blue-500/5',
        yellow: 'from-yellow-500/20 to-transparent border-yellow-500/20 shadow-yellow-500/5',
        purple: 'from-purple-500/20 to-transparent border-purple-500/20 shadow-purple-500/5',
        emerald: 'from-emerald-500/20 to-transparent border-emerald-500/20 shadow-emerald-500/5',
    };

    return (
        <div className={`p-8 rounded-[2.5rem] bg-gradient-to-br ${colors[color]} border shadow-2xl backdrop-blur-sm group hover:scale-[1.02] transition-all`}>
            <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-white/5 rounded-2xl group-hover:scale-110 transition-transform">
                    {icon}
                </div>
                <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">{title}</span>
            </div>
            <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight">{value}</span>
                <span className="text-slate-500 font-bold">{unit}</span>
            </div>
        </div>
    );
}
