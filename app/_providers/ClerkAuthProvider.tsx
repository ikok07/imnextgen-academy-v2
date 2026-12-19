"use client"

import {ReactNode} from "react";
import {bgBG, enUS} from "@clerk/localizations";
import {dark} from "@clerk/themes";
import {ClerkProvider} from "@clerk/nextjs";
import {useTheme} from "next-themes";

type ClerkAuthProviderProps = {
    locale: string,
    children: ReactNode
}

export default function ClerkAuthProvider({children, locale}: ClerkAuthProviderProps) {

    const {resolvedTheme} = useTheme();

    return <ClerkProvider
        localization={locale === "bg" ? bgBG : enUS}
        appearance={{
            baseTheme: resolvedTheme === "dark" ? dark : undefined,
            variables: {
                colorPrimary: "#f59e0b"
            },
            layout: {
                logoImageUrl: resolvedTheme === "dark" ? "/logo-white.svg" : "/logo.svg",
                privacyPageUrl: "/",
            },
            elements: {
                logoImage: "h-[3rem] mb-3",
                // Google sign-in is hidden until the OAuth client accepts the academy.mgenterprise.bg redirect
                socialButtonsRoot: {display: "none"},
                dividerRow: {display: "none"}
            }
        }}
    >
        {children}
    </ClerkProvider>
}