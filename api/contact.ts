/** Vercel Function: POST /api/contact. Logic: src/server/contactHandler.ts. */
import { handleContact } from '../src/server/contactHandler.js';

export function POST(request: Request): Promise<Response> {
  return handleContact(request, {
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.CONTACT_FROM_EMAIL,
  });
}
