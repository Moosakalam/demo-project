import { createClient } from 'jsr:@supabase/supabase-js@2';

type BookingPayload = {
  slotId: string;
  name: string;
  email: string;
  phone: string;
  issue?: string;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
      ...(init?.headers ?? {}),
    },
  });
}

type NotificationPayload = {
  name: string;
  email: string;
  phone: string;
  issue: string;
  startTime: string;
  endTime?: string;
  serviceLabel: string;
};

function getResendConfig() {
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') || 'bookings@resend.dev';

  if (!resendKey) {
    return null;
  }

  return { resendKey, fromEmail };
}

function formatSlotWindow(startTime: string, endTime?: string) {
  const start = new Date(startTime);
  const end = endTime ? new Date(endTime) : null;
  const date = start.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const startLabel = start.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const endLabel = end
    ? end.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
      })
    : null;

  return `${date}${endLabel ? `, ${startLabel} - ${endLabel}` : `, ${startLabel}`}`;
}

async function sendAdminNotification(payload: NotificationPayload) {
  const config = getResendConfig();
  const adminEmail = Deno.env.get('ADMIN_NOTIFICATION_EMAIL');

  if (!config || !adminEmail) {
    return { status: 'skipped' as const };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.fromEmail,
      to: adminEmail,
      subject: `New repair booking: ${payload.name}`,
      html: `
        <h2>New repair booking</h2>
        <p><strong>Name:</strong> ${payload.name}</p>
        <p><strong>Email:</strong> ${payload.email}</p>
        <p><strong>Phone:</strong> ${payload.phone}</p>
        <p><strong>Service:</strong> ${payload.serviceLabel}</p>
        <p><strong>Slot:</strong> ${formatSlotWindow(payload.startTime, payload.endTime)}</p>
        <p><strong>Issue:</strong> ${payload.issue || 'Not provided'}</p>
      `,
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Notification failed: ${message}`);
  }

  return { status: 'sent' as const };
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: 'Missing Supabase server credentials' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  try {
    const body = (await request.json()) as BookingPayload;
    const { slotId, name, email, phone, issue = '' } = body;

    if (!slotId || !name?.trim() || !email?.trim() || !phone?.trim()) {
      return json({ error: 'slotId, name, email, and phone are required' }, { status: 400 });
    }

    const { data: bookingResult, error: bookingError } = await supabase.rpc('claim_booking_slot', {
      input_slot_id: slotId,
      input_name: name.trim(),
      input_email: email.trim(),
      input_phone: phone.trim(),
      input_issue: issue.trim(),
    });

    if (bookingError) {
      const status = bookingError.message.includes('Slot already taken') ? 409 : 500;
      return json({ error: bookingError.message }, { status });
    }

    const claimed = bookingResult?.[0];

    if (!claimed) {
      return json({ error: 'Booking failed unexpectedly' }, { status: 500 });
    }

    const notificationPayload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      issue: issue.trim(),
      startTime: claimed.start_time,
      endTime: claimed.end_time,
      serviceLabel: claimed.service_label,
    };

    try {
      const notification = await sendAdminNotification(notificationPayload);

      await supabase
        .from('bookings')
        .update({ notification_status: notification.status })
        .eq('id', claimed.booking_id);
    } catch {
      await supabase
        .from('bookings')
        .update({ notification_status: 'failed' })
        .eq('id', claimed.booking_id);
    }

    return json({
      bookingId: claimed.booking_id,
      slot: {
        id: claimed.slot_id,
        start_time: claimed.start_time,
        end_time: claimed.end_time,
        is_booked: claimed.is_booked,
        service_label: claimed.service_label,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return json({ error: message }, { status: 500 });
  }
});
