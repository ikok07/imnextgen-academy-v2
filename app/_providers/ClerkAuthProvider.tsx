"use client"

import {ReactNode} from "react";
import {bgBG, enUS} from "@clerk/localizations";
import {dark} from "@clerk/themes";
import {ClerkProvider} from "@clerk/nextjs";
import {useTheme} from "next-themes";

// The application name stored in Clerk is still the old brand, so the texts get the name from here.
function withAppName<T>(value: T): T {
    if (typeof value === "string") return value.replaceAll("{{applicationName}}", "MG Academy") as T;
    if (value && typeof value === "object") {
        return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, withAppName(inner)])) as T;
    }
    return value;
}

const localizations = {bg: withAppName(bgBG), en: withAppName(enUS)};

type ClerkAuthProviderProps = {
    locale: string,
    children: ReactNode
}

export default function ClerkAuthProvider({children, locale}: ClerkAuthProviderProps) {

    const {resolvedTheme} = useTheme();

    return <ClerkProvider
        localization={locale === "bg" ? localizations.bg : localizations.en}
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