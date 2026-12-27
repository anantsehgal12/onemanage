"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@clerk/nextjs"
import { useSignUp } from "@clerk/nextjs/legacy"
import type { OAuthStrategy } from "./social"
import { ArrowLeft, Check, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react"

import { cn } from "@/lib/utils"
import { SocialButtons } from "./social"

type Step = "details" | "verify_email" | "complete_profile"

const inputCls =
  "h-11 w-full rounded-xl border border-foreground/15 bg-foreground/[0.04] px-3.5 text-sm text-foreground " +
  "placeholder:text-muted-foreground/70 outline-none transition-all " +
  "focus:border-[#c6f135] focus:ring-2 focus:ring-[#c6f135]/30"

const limeBtn =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#c6f135] px-4 " +
  "font-[family-name:var(--font-manrope)] text-sm font-bold tracking-tight text-black " +
  "transition-all hover:bg-[#b8e32a] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"

export function CustomSignUp({
  redirectUrl = "/dashboard",
}: {
  redirectUrl?: string
}) {
  const router = useRouter()
  const { isLoaded, signUp, setActive } = useSignUp()

  const [step, setStep] = useState<Step>("details")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [username, setUsername] = useState("")
  const { isSignedIn } = useAuth()

  function clerkErrorMessage(err: unknown): string {
    const e = err as { errors?: { longMessage?: string; message?: string }[] }
    return e?.errors?.[0]?.longMessage ?? e?.errors?.[0]?.message ?? "Something went wrong. Please try again."
  }

  useEffect(() => {
    if (isSignedIn) router.replace(redirectUrl)
  }, [isSignedIn, redirectUrl, router])

  // Provider didn't return everything Clerk requires
  useEffect(() => {
    if (
      isLoaded &&
      signUp?.status === "missing_requirements" &&
      signUp.missingFields.length > 0 &&
      signUp.verifications.externalAccount?.status === "verified"
    ) {
      setStep("complete_profile")
    }
  }, [isLoaded, signUp])

  async function handleOAuth(strategy: OAuthStrategy) {
    if (!isLoaded || !signUp) return
    setError(null)
    setBusy(strategy)
    try {
      await signUp.authenticateWithRedirect({
        strategy,
        redirectUrl: "/sso-callback",
        redirectUrlComplete: redirectUrl,
      })
    } catch (err) {
      setError(clerkErrorMessage(err))
      setBusy(null)
    }
  }

  async function handleCompleteProfile(e: FormEvent) {
    e.preventDefault()
    if (!isLoaded || !signUp) return
    setError(null)
    setBusy("submit")
    try {
      const missing = signUp.missingFields as string[]
      const res = await signUp.update({
        ...(missing.includes("first_name") ? { firstName: firstName.trim() } : {}),
        ...(missing.includes("last_name") ? { lastName: lastName.trim() } : {}),
        ...(missing.includes("username") ? { username: username.trim() } : {}),
        ...(missing.includes("legal_accepted") ? { legalAccepted: true } : {}),
      })
      if (res.status === "complete" && res.createdSessionId) {
        await setActive({ session: res.createdSessionId })
        router.push(redirectUrl)
        return
      }
      setError(`Still required: ${res.missingFields.join(", ")}`)
    } catch (err) {
      setError(clerkErrorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  async function handleCreateAccount(e: FormEvent) {
    e.preventDefault()
    if (!isLoaded || !signUp) return
    setError(null)
    setNotice(null)
    setBusy("submit")

    try {
      const res = await signUp.create({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        emailAddress: email.trim(),
        password,
      })

      if (res.status === "complete" && res.createdSessionId) {
        await setActive({ session: res.createdSessionId })
        router.push(redirectUrl)
        return
      }

      await signUp.prepareEmailAddressVerification({ strategy: "email_code" })
      setNotice(`We sent a 6-digit verification code to ${email.trim()}.`)
      setStep("verify_email")
    } catch (err) {
      setError(clerkErrorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  async function handleVerifyEmail(e: FormEvent) {
    e.preventDefault()
    if (!isLoaded || !signUp) return
    setError(null)
    setBusy("submit")

    try {
      const res = await signUp.attemptEmailAddressVerification({
        code: code.trim(),
      })

      if (res.status === "complete" && res.createdSessionId) {
        await setActive({ session: res.createdSessionId })
        router.push(redirectUrl)
        return
      }

      setError("Verification is still pending. Please check your code and try again.")
    } catch (err) {
      setError(clerkErrorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  async function handleResendCode() {
    if (!isLoaded || !signUp) return
    setError(null)
    setNotice(null)
    setBusy("resend")
    try {
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" })
      setNotice("A new verification code has been sent.")
    } catch (err) {
      setError(clerkErrorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="w-full max-w-[440px] rounded-3xl border border-foreground/10 bg-card/90 p-6 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-8 dark:bg-neutral-900/75">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-[family-name:var(--font-dm-mono)] text-[11px] tracking-wider text-muted-foreground uppercase">
            {step === "details" ? "Create account" : step === "verify_email" ? "Verify email" : "Almost done"}
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-manrope)] text-2xl font-bold tracking-tight">
            {step === "details" ? "Start free today" : step === "verify_email" ? "Check your inbox" : "Finish your profile"}
          </h2>
        </div>

        {step === "verify_email" && (
          <button
            type="button"
            onClick={() => {
              setError(null)
              setNotice(null)
              setStep("details")
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back
          </button>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl border border-[#c6f135]/40 bg-[#c6f135]/15 px-3.5 py-2.5 text-xs font-medium text-foreground"
        >
          <Check className="size-4 shrink-0 text-[#5f7d0a] dark:text-[#c6f135]" />
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {step === "details" && (
        <div className="mt-6 space-y-5">
          <SocialButtons disabled={!isLoaded || busy !== null} busy={busy} onSelect={handleOAuth} />

          <div className="relative flex items-center">
            <span className="w-full border-t border-foreground/12" />
            <span className="px-3 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              or
            </span>
            <span className="w-full border-t border-foreground/12" />
          </div>

          <form onSubmit={handleCreateAccount} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="signup-first" className="mb-1.5 block text-xs font-semibold text-foreground/90">
                  First name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="signup-first"
                    type="text"
                    autoComplete="given-name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Alex"
                    className={cn(inputCls, "pl-10")}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-last" className="mb-1.5 block text-xs font-semibold text-foreground/90">
                  Last name
                </label>
                <input
                  id="signup-last"
                  type="text"
                  autoComplete="family-name"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Sharma"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-email" className="mb-1.5 block text-xs font-semibold text-foreground/90">
                Work email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className={cn(inputCls, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-password" className="mb-1.5 block text-xs font-semibold text-foreground/90">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className={cn(inputCls, "pr-10 pl-10")}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {/* Required by Clerk for bot protection when using custom sign-up flows */}
            <div id="clerk-captcha" />

            <button type="submit" disabled={!isLoaded || busy !== null} className={limeBtn}>
              {busy === "submit" && <Loader2 className="size-4 animate-spin" />}
              Create account
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/auth/sign-in"
              className="font-bold text-foreground underline decoration-[#c6f135] decoration-2 underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </div>
      )}

      {step === "complete_profile" && signUp && (
        <form onSubmit={handleCompleteProfile} className="mt-6 space-y-4">
          {(
            [
              ["first_name", "First name", firstName, setFirstName],
              ["last_name", "Last name", lastName, setLastName],
              ["username", "Username", username, setUsername],
            ] as const
          )
            .filter(([field]) => (signUp.missingFields as string[]).includes(field))
            .map(([field, label, value, set]) => (
              <input
                key={field}
                aria-label={label}
                placeholder={label}
                required
                value={value}
                onChange={(e) => set(e.target.value)}
                className={inputCls}
              />
            ))}
          {(signUp.missingFields as string[]).includes("legal_accepted") && (
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" required />I accept the terms and privacy policy
            </label>
          )}
          <button type="submit" disabled={!isLoaded || busy !== null} className={limeBtn}>
            {busy === "submit" && <Loader2 className="size-4 animate-spin" />}
            Continue
          </button>
        </form>
      )}

      {step === "verify_email" && (
        <form onSubmit={handleVerifyEmail} className="mt-6 space-y-4">
          <div>
            <label htmlFor="verify-code" className="mb-1.5 block text-xs font-semibold">
              Verification code
            </label>
            <input
              id="verify-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className={cn(inputCls, "text-center font-[family-name:var(--font-dm-mono)] text-base tracking-[0.35em]")}
            />
          </div>

          <button type="submit" disabled={!isLoaded || busy !== null} className={limeBtn}>
            {busy === "submit" && <Loader2 className="size-4 animate-spin" />}
            Verify &amp; continue
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={handleResendCode}
            className="w-full text-center text-xs font-semibold text-muted-foreground underline decoration-[#c6f135] underline-offset-4 hover:text-foreground disabled:opacity-60"
          >
            {busy === "resend" ? "Sending new code..." : "Resend verification code"}
          </button>
        </form>
      )}
    </div>
  )
}