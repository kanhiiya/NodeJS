import { z } from 'zod';

export const invitationValidator = z.object({
  email: z.string().email(),
  role: z.enum(['MANAGER', 'USER']).default('USER'),
});
