import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { consumeAppRateLimit, getClientIp } from '@/lib/server/appAccess';

// Validation
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
}

function sanitizeInput(input: string, maxLength: number): string {
  return input
    .trim()
    .slice(0, maxLength)
    .replace(/<[^>]*>/g, ''); // Strip HTML tags
}

const VALID_SUBJECTS = ['general', 'marketing', 'software', 'partnership', 'other'];

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const supabase = createServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const [minuteAllowed, dailyAllowed] = await Promise.all([
      consumeAppRateLimit(supabase, ip, 'contact_minute', 3, 60),
      consumeAppRateLimit(supabase, ip, 'contact_day', 10, 86_400),
    ]);
    if (!minuteAllowed || !dailyAllowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': minuteAllowed ? '86400' : '60' }
        }
      );
    }

    const body = await request.json();
    const { name, email, subject, message, website } = body;

    // Honeypot check - if 'website' field is filled, it's a bot
    if (website) {
      // Silently reject but return success to not alert bots
      return NextResponse.json({ success: true });
    }

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate email
    if (!validateEmail(email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    // Validate subject
    if (!VALID_SUBJECTS.includes(subject)) {
      return NextResponse.json(
        { error: 'Invalid subject' },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedName = sanitizeInput(name, 100);
    const sanitizedMessage = sanitizeInput(message, 5000);

    if (sanitizedName.length < 2) {
      return NextResponse.json(
        { error: 'Name must be at least 2 characters' },
        { status: 400 }
      );
    }

    if (sanitizedMessage.length < 10) {
      return NextResponse.json(
        { error: 'Message must be at least 10 characters' },
        { status: 400 }
      );
    }

    // Insert message
    const { error: insertError } = await supabase
      .from('contact_messages')
      .insert({
        name: sanitizedName,
        email: email.toLowerCase().trim(),
        subject,
        message: sanitizedMessage,
      });

    if (insertError) {
      console.error('Failed to insert contact message:', insertError);

      // Handle database-level rate limiting errors
      if (insertError.message?.includes('wait before submitting')) {
        return NextResponse.json(
          { error: 'Please wait a few minutes before sending another message.' },
          { status: 429 }
        );
      }

      if (insertError.message?.includes('Daily message limit')) {
        return NextResponse.json(
          { error: 'You have reached the daily message limit. Please try again tomorrow.' },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to send message' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
