import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: Request) {
    try {
        const { paymentKey, orderId, amount } = await request.json();

        // 1. 토스 페이먼츠 결제 승인 요청
        const secretKey = process.env.TOSS_SECRET_KEY;
        if (!secretKey) throw new Error("Toss Secret Key is missing");

        const basicToken = Buffer.from(`${secretKey}:`).toString('base64');

        const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${basicToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                paymentKey,
                orderId,
                amount,
            }),
        });

        const result = await response.json();

        if (!response.ok) {
            console.error('Toss Payments confirmation failed:', result);
            return NextResponse.json(
                { message: result.message || '결제 승인 중 오류가 발생했습니다.' },
                { status: response.status }
            );
        }

        // 2. 수파베이스 사용자 프로필 업데이트 (plan -> pro)
        const supabase = await createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.json({ message: '사용자 인증에 실패했습니다.' }, { status: 401 });
        }

        const { error: updateError } = await supabase
            .from('user_profiles')
            .update({ is_pro: true })
            .eq('id', user.id);

        if (updateError) {
            console.error('Failed to update user profile:', updateError);
            return NextResponse.json({ message: '프로필 업데이트 중 오류가 발생했습니다.' }, { status: 500 });
        }

        return NextResponse.json({ success: true, result });

    } catch (error) {
        console.error('Payment confirmation error:', error);
        return NextResponse.json({ message: '서버 내부 오류가 발생했습니다.' }, { status: 500 });
    }
}
