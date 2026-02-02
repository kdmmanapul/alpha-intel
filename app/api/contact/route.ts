import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 3; // 3 requests per minute per IP
const DAILY_LIMIT = 10; // 10 requests per day per IP

const dailyLimitMap = new Map<string, { count: number; resetTime: number }>();

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');

  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  if (realIP) {
    return realIP;
  }

  return 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();

  // Check per-minute rate limit
  const minuteData = rateLimitMap.get(ip);
  if (minuteData) {
    if (now < minuteData.resetTime) {
      if (minuteData.count >= MAX_REQUESTS_PER_WINDOW) {
        return {
          allowed: false,
          retryAfter: Math.ceil((minuteData.resetTime - now) / 1000)
        };
      }
      minuteData.count++;
    } else {
      rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    }
  } else {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
  }

  // Check daily limit
  const dayMs = 24 * 60 * 60 * 1000;
  const dailyData = dailyLimitMap.get(ip);
  if (dailyData) {
    if (now < dailyData.resetTime) {
      if (dailyData.count >= DAILY_LIMIT) {
        return {
          allowed: false,
          retryAfter: Math.ceil((dailyData.resetTime - now) / 1000)
        };
      }
      dailyData.count++;
    } else {
      dailyLimitMap.set(ip, { count: 1, resetTime: now + dayMs });
    }
  } else {
    dailyLimitMap.set(ip, { count: 1, resetTime: now + dayMs });
  }

  return { allowed: true };
}

// Clean up old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of rateLimitMap.entries()) {
    if (now > data.resetTime) {
      rateLimitMap.delete(ip);
    }
  }
  for (const [ip, data] of dailyLimitMap.entries()) {
    if (now > data.resetTime) {
      dailyLimitMap.delete(ip);
    }
  }
}, 60 * 1000); // Clean up every minute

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
    const ip = getClientIP(request);

    // Rate limiting
    const rateCheck = checkRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateCheck.retryAfter || 60),
          }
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

    // Create Supabase client with service role for server-side operations
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing Supabase environment variables');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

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
