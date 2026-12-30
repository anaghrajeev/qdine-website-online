import { NextResponse } from 'next/server';
import { QDINE_APP_BASE_URL } from '@/lib/config';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const response = await fetch(`${QDINE_APP_BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Forgot password proxy error:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to send password reset code. Please try again.' },
      { status: 500 }
    );
  }
}
