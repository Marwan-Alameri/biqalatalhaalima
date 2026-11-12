import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/public/whatsapp/webhook')({
  server: { handlers: { POST: async ({ request }) => {
    const { receiveWhatsApp } = await import('@/lib/whatsapp.server');
    return receiveWhatsApp(request);
  } } },
});