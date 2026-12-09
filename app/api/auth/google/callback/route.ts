import { NextRequest, NextResponse } from 'next/server';
import {
    completeOAuthConnection,
    GOOGLE_PHOTOS_STORAGE_ERROR,
    verifyOAuthState,
} from '@/lib/google-photos';

function getRedirectUri(request: NextRequest): string {
    const proto =
        request.headers.get('x-forwarded-proto') ||
        request.nextUrl.protocol.slice(0, -1);
    const host =
        request.headers.get('x-forwarded-host') ||
        request.headers.get('host') ||
        new URL(request.url).host;
    return `${proto}://${host}/api/auth/google/callback`;
}

// GET /api/auth/google/callback?code=xxx&state=xxx
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    const uploadUrl = '/sketchbook/upload';

    if (error) {
        return NextResponse.redirect(
            new URL(
                `${uploadUrl}?google_error=${encodeURIComponent(error)}`,
                request.url,
            ),
        );
    }

    if (!code || !state) {
        return NextResponse.redirect(
            new URL(
                `${uploadUrl}?google_error=missing_code_or_state`,
                request.url,
            ),
        );
    }

    try {
        const valid = await verifyOAuthState(state).catch(() => {
            throw new Error(GOOGLE_PHOTOS_STORAGE_ERROR);
        });
        if (!valid) throw new Error('Invalid or expired OAuth state');
        await completeOAuthConnection(code, getRedirectUri(request));
        return NextResponse.redirect(
            new URL(`${uploadUrl}?google_connected=1`, request.url),
        );
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return NextResponse.redirect(
            new URL(
                `${uploadUrl}?google_error=${encodeURIComponent(message)}`,
                request.url,
            ),
        );
    }
}
