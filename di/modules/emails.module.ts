import {createModule} from "@evyweb/ioctopus";
import {DI_SYMBOLS} from "@/di/types/types";
import {ResendEmailService} from "@/src/infrastructure/services/emails/resend-email.service";
import {sendEmailUseCase} from "@/src/application/use-cases/email/send-confirm-email.use-case";

export function createEmailsModule() {
    const emailsModule = createModule();

    emailsModule
        .bind(DI_SYMBOLS.EmailService)
        .toClass(ResendEmailService);

    emailsModule
        .bind(DI_SYMBOLS.ISendEmailUseCase)
        .toHigherOrderFunction(sendEmailUseCase, [DI_SYMBOLS.EmailService]);

    return emailsModule;
}
