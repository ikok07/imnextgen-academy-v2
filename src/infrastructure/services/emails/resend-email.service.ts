import {IEmailService, ISendEmailServiceOptions} from "@/src/application/services/emails/email.service.interface";
import {EmailError} from "@/src/entities/errors/email/email";
import {Resend} from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export class ResendEmailService implements IEmailService {
    async sendEmail({to, subject, html, scheduledAt}: ISendEmailServiceOptions): Promise<void> {
        const {error} = await resend.emails.send({
            from: `${process.env.RESEND_SENDER_NAME} <${process.env.RESEND_SENDER_EMAIL}>`,
            to: [to.email],
            subject,
            html,
            ...(scheduledAt ? {scheduledAt} : {})
        });

        if (error) {
            throw new EmailError(`Failed to send email: ${error.message}`);
        }
    }
}
