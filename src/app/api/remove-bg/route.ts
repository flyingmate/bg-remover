import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    const startTime = Date.now();

    const apiKey = process.env.REMOVE_BG_API_KEY;
    if (!apiKey) {
        console.error('[Remove-BG] API 키가 설정되지 않았습니다.');
        return NextResponse.json({ error: '서버 설정 오류: API 키 누락' }, { status: 500 });
    }

    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: '이미지 파일이 누락되었습니다.' }, { status: 400 });
        }

        // 10MB 크기 제한 확인
        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json({ error: '파일 크기가 10MB를 초과합니다.' }, { status: 400 });
        }

        const removeBgFormData = new FormData();
        removeBgFormData.append('image_file', file);
        removeBgFormData.append('size', 'auto');

        // remove.bg API 호출
        const response = await fetch('https://api.remove.bg/v1.0/removebg', {
            method: 'POST',
            headers: {
                'X-Api-Key': apiKey,
            },
            body: removeBgFormData,
            signal: AbortSignal.timeout(30000)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('[Remove-BG] API 오류 응답:', errorData);

            const errorMessage = errorData.errors?.[0]?.title || '배경 제거 중 오류가 발생했습니다.';
            return NextResponse.json({ error: errorMessage }, { status: response.status });
        }

        // 결과 데이터 읽기
        const arrayBuffer = await response.arrayBuffer();
        const endTime = Date.now();
        const duration = ((endTime - startTime) / 1000).toFixed(2);

        return new Response(arrayBuffer, {
            headers: {
                'Content-Type': 'image/png',
                'X-Processing-Time': `${duration}s`,
            },
        });

    } catch (error: unknown) {
        const err = error as Error;
        console.error('[Remove-BG] 예외 상황 발생 상세:', err);
        return NextResponse.json({
            error: '이미지를 처리하는 중 서버 오류가 발생했습니다.',
            details: err.message,
            code: (err as any).code
        }, { status: 500 });
    }
}
