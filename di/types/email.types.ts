import {ResendEmailService} from "@/src/infrastructure/services/emails/resend-email.service";
import {ISendEmailUseCase} from "@/src/application/use-cases/email/send-confirm-email.use-case";

export const EMAIL_SYMBOLS = {
    EmailService: Symbol.for("EmailService"),

    ISendEmailUseCase: Symbol.for("ISendEmailUseCase"),
}

export interface EMAIL_RETURN_TYPES {
    EmailService: ResendEmailService,

    ISendEmailUseCase: ISendEmailUseCase
}
