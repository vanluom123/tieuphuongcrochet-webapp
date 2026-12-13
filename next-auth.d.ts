
import type { DefaultSession, DefaultUser } from "next-auth"
import type { DefaultJWT } from "next-auth/jwt"

declare module "next-auth" {
    interface Session {
        error?: string | null,
        user: {
            id?: string,
            name?: string | null,
            role?: string | null,
            email?: string | null,
            accessToken?: string | null,
            imageUrl?: string | null,
            phone?: string | null,
            birthDate?: string | null,
            gender?: string | null,
            backgroundImageUrl?: string | null
        } & DefaultSession
    }

    interface User extends DefaultUser {
        role?: string | null,
        accessToken?: string | null,
        refreshToken?: string | null,
        imageUrl?: string | null,
        backgroundImageUrl?: string | null
    }
}

declare module "next-auth/jwt" {
    interface JWT extends DefaultJWT {
        error?: string | null,
        userId?: string,
        role?: string | null,
        accessToken?: string | null,
        refreshToken?: string | null,
        backgroundImageUrl?: string | null,
        rememberMe?: boolean,
        sessionExpiresAt?: number
    }
}
