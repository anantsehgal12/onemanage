import { AuthenticateWithRedirectCallback } from "@clerk/nextjs"

export default function SSOCallbackPage() {
  const redirectUrl = process.env.DASH ?? "/dashboard"

  return (
    <>
      <AuthenticateWithRedirectCallback
        signInUrl="/auth/sign-in"
        signUpUrl="/auth/sign-up"
        continueSignUpUrl="/auth/sign-up"
        signInFallbackRedirectUrl={redirectUrl}
        signUpFallbackRedirectUrl={redirectUrl}
      />
      {/* Needed when a new OAuth user is turned into a sign-up */}
      <div id="clerk-captcha" />
    </>
  )
}
