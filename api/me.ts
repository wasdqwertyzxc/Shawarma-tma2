import { authenticate } from '../server/auth.js';
import { handler } from '../server/http.js';

export const GET = handler(async (req) => {
  const user = authenticate(req);
  return Response.json({ user });
});
