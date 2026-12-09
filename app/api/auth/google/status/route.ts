import { NextRequest, NextResponse } from 'next/server';
import {
    getStoredTokens,
    GOOGLE_PHOTOS_STORAGE_ERROR,
} from '@/lib/google-photos';

function checkAuth(request: NextRequest) {
    const secret = process.env.SKETCHBOOK_UPLOAD_SECRET;
    return (
        secret && request.headers.get('authorization') === `Bearer ${secret}`
    );
}

// GET /api/auth/google/status — check if Google Photos is connected
export async function GET(request: NextRequest) {
    if (!checkAuth(request))
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const tokens = await getStoredTokens();
        return NextResponse.json({ connected: tokens !== null });
    } catch {
        return NextResponse.json(
            { error: GOOGLE_PHOTOS_STORAGE_ERROR },
            { status: 503 },
        );
    }
}
