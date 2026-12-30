import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getAllTestimonials, createTestimonial } from '@/lib/repositories/cms';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const authCheck = await requireAuth(req);
    if (authCheck) return authCheck;

    try {
        const testimonials = getAllTestimonials();
        return NextResponse.json(testimonials);
    } catch (error) {
        console.error('Error fetching testimonials:', error);
        return NextResponse.json({ error: 'Failed to fetch testimonials' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const authCheck = await requireAuth(request);
    if (authCheck) return authCheck;

    try {
        const body = await request.json();
        const { quote, author_name, author_title, is_active } = body;

        createTestimonial({ quote, author_name, author_title, is_active });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error creating testimonial:', error);
        return NextResponse.json({ error: 'Failed to create testimonial' }, { status: 500 });
    }
}
