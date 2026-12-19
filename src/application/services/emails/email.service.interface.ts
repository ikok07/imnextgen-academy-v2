import { z } from "zod";

export const emailServiceSendEmailOptionsSchema = z.object({
    to: z.object({
        name: z.string(),
        email: z.string().email()
    }),
    subject: z.string(),
    html: z.string(),
    scheduledAt: z.string().optional()
})

export type ISendEmailServiceOptions = z.infer<typeof emailServiceSendEmailOptionsSchema>

export interface IEmailService {
    sendEmail(opts: ISendEmailServiceOptions): Promise<void>;
}
