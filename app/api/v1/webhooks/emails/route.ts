import {NextResponse} from "next/server";
import {z} from "zod";
import {getInjection} from "@/di/container";
import {clerkWebhookProtect} from "@/app/api/v1/webhooks/protect";
import {clerkClient} from "@clerk/nextjs/server";
import {User} from "@clerk/backend";

const sendEmailBodySchema = z.object({
    data: z.object({
        data: z.object({}).passthrough(),
        slug: z.string(),
        to_email_address: z.string().email(),
        user_id: z.string().nullable()
    }),
    type: z.literal("email.created"),
})

const sendOtpEmailDataSchema = z.object({
    otp_code: z.string(),
})

export async function POST(req: Request) {
    try {
        const rawBody = await req.text();
        const protectResponse = clerkWebhookProtect(process.env.CLERK_EMAILS_WEBHOOK_SECRET!, rawBody, req.headers);
        if (protectResponse) return protectResponse;

        const {data: parsedBody, error: emailBodyError} = sendEmailBodySchema.safeParse(JSON.parse(rawBody));
        if (emailBodyError) {
            console.error(emailBodyError)
            return NextResponse.json({status: "fail", error: "Invalid body!"}, {status: 400});
        }

        const client = await clerkClient();
        let user: User | undefined;
        if (parsedBody.data.user_id) {
            user = await client.users.getUser(parsedBody.data.user_id);
        } else {
            user = (await client.users.getUserList({
                emailAddress: [parsedBody.data.to_email_address]
            })).data[0];
        }

        const locale = user.unsafeMetadata.locale as string | undefined ?? "en";
        const isBg = locale === "bg";

        switch (parsedBody.data.slug) {
            case "verification_code": {
                const {data: parsedData, error: emailDataError} = sendOtpEmailDataSchema.safeParse(parsedBody.data.data);
                if (emailDataError) {
                    console.error(emailDataError)
                    return NextResponse.json({status: "fail", error: "Invalid email data!"}, {status: 400});
                }
                await getInjection("ISendEmailUseCase")({
                    to: {name: "user", email: parsedBody.data.to_email_address},
                    subject: isBg ? "Вашият код за потвърждение" : "Your verification code",
                    html: isBg
                        ? `<h2>Вашият код за потвърждение</h2><p>Вашият код е: <strong>${parsedData.otp_code}</strong></p><p>Кодът е валиден за ограничено време.</p>`
                        : `<h2>Your verification code</h2><p>Your code is: <strong>${parsedData.otp_code}</strong></p><p>This code is valid for a limited time.</p>`
                });
                break;
            }
            case "reset_password_code": {
                const {data: parsedData, error: emailDataError} = sendOtpEmailDataSchema.safeParse(parsedBody.data.data);
                if (emailDataError) {
                    console.error(emailDataError)
                    return NextResponse.json({status: "fail", error: "Invalid email data!"}, {status: 400});
                }
                await getInjection("ISendEmailUseCase")({
                    to: {name: "user", email: parsedBody.data.to_email_address},
                    subject: isBg ? "Код за нулиране на парола" : "Password reset code",
                    html: isBg
                        ? `<h2>Код за нулиране на парола</h2><p>Вашият код е: <strong>${parsedData.otp_code}</strong></p><p>Ако не сте заявили нулиране на парола, игнорирайте този имейл.</p>`
                        : `<h2>Password reset code</h2><p>Your code is: <strong>${parsedData.otp_code}</strong></p><p>If you did not request a password reset, please ignore this email.</p>`
                });
                break;
            }
            case "password_changed":
                await getInjection("ISendEmailUseCase")({
                    to: {name: "user", email: parsedBody.data.to_email_address},
                    subject: isBg ? "Паролата ви беше променена" : "Your password was changed",
                    html: isBg
                        ? `<h2>Паролата ви беше променена</h2><p>Паролата за вашия акаунт беше успешно променена.</p><p>Ако не сте извършили тази промяна, моля свържете се с нас незабавно.</p>`
                        : `<h2>Your password was changed</h2><p>The password for your account has been successfully changed.</p><p>If you did not make this change, please contact us immediately.</p>`
                });
                break;
        }

        return NextResponse.json({status: "success"});
    } catch(e) {
        console.error(e);
        return NextResponse.json({status: "fail", error: "Something went wrong!"}, {status: 500})
    }
}
