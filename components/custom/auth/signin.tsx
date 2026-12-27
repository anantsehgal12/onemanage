"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@clerk/nextjs"
import { useSignIn } from "@clerk/nextjs/legacy"
import type { OAuthStrategy } from "./social"
import { ArrowLeft, Check, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"

import { cn } from "@/lib/utils"
import { SocialButtons } from "./social"

type Step = "credentials" | "verify_second_factor" | "forgot_email" | "forgot_reset"
type SignInResource = NonNullable<ReturnType<typeof useSignIn>["signIn"]>

const inputCls =
  "h-11 w-full rounded-xl border border-foreground/15 bg-foreground/[0.04] px-3.5 text-sm text-foreground " +
  "placeholder:text-muted-foreground/70 outline-none transition-all " +
  "focus:border-[#c6f135] focus:ring-2 focus:ring-[#c6f135]/30"

const limeBtn =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#c6f135] px-4 " +
  "font-[family-name:var(--font-manrope)] text-sm font-bold tracking-tight text-black " +
  "transition-all hover:bg-[#b8e32a] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"

export function CustomSignIn({
  redirectUrl = "/dashboard",
}: {
  redirectUrl?: string
}) {
  const router = useRouter()
  const { isLoaded, signIn, setActive } = useSignIn()
  const { isSignedIn } = useAuth()

  const [step, setStep] = useState<Step>("credentials")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [code, setCode] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [factor, setFactor] = useState<"email_code" | "phone_code" | "totp" | "backup_code">("email_code")

  function clerkErrorMessage(err: unknown): string {
    const e = err as { errors?: { longMessage?: string; message?: string }[] }
    return e?.errors?.[0]?.longMessage ?? e?.errors?.[0]?.message ?? "Something went wrong. Please try again."
  }

  useEffect(() => {
    if (isSignedIn) router.replace(redirectUrl)
  }, [isSignedIn, redirectUrl, router])

  // OAuth users with 2FA come back here from /sso-callback
  useEffect(() => {
    if (isLoaded && signIn?.status === "needs_second_factor") {
      startSecondFactor(signIn).catch((err) => setError(clerkErrorMessage(err)))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded])

  async function startSecondFactor(res: SignInResource) {
    const available = (res.supportedSecondFactors ?? []).map((f) => f.strategy as string)
    const next =
      (["totp", "phone_code", "email_code", "backup_code"] as const).find((f) => available.includes(f)) ??
      "email_code"
    if (next === "email_code" || next === "phone_code") {
      await res.prepareSecondFactor({ strategy: next })
    }
    setFactor(next)
    setCode("")
    setNotice(
      next === "totp"
        ? "Enter the code from your authenticator app."
        : next === "backup_code"
          ? "Enter one of your backup codes."
          : `We sent a verification code to your ${next === "phone_code" ? "phone" : "email"}.`
    )
    setStep("verify_second_factor")
  }

  async function finish(res: SignInResource) {
    const status = res.status as string
    if (status === "complete" && res.createdSessionId) {
      await setActive?.({ session: res.createdSessionId })
      router.push(redirectUrl)
    } else if (status === "needs_second_factor" || status === "needs_client_trust") {
      await startSecondFactor(res)
    } else {
      setError("This account can't finish with a password. Use a social button or reset your password.")
    }
  }

  async function redirectSignIn(strategy: OAuthStrategy) {
    if (!isLoaded || !signIn) return
    setError(null)
    setBusy(strategy)
    try {
      await signIn.authenticateWithRedirect({
        strategy,
        redirectUrl: "/sso-callback",
        redirectUrlComplete: redirectUrl,
      })
    } catch (err) {
      setError(clerkErrorMessage(err))
      setBusy(null)
    }
  }

  async function handlePasswordSignIn(e: FormEvent) {
    e.preventDefault()
    if (!isLoaded || !signIn) return
    setError(null)
    setNotice(null)
    setBusy("submit")

    try {
      const res = await signIn.create({
        identifier: email.trim(),
        password,
      })

      await finish(res)
    } catch (err) {
      setError(clerkErrorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  async function handleVerifySecondFactor(e: FormEvent) {
    e.preventDefault()
    if (!isLoaded || !signIn) return
    setError(null)
    setBusy("submit")

    try {
      const res = await signIn.attemptSecondFactor({
        strategy: factor,
        code: code.trim(),
      })
      await finish(res)
    } catch (err) {
      setError(clerkErrorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  async function handleRequestReset(e: FormEvent) {
    e.preventDefault()
    if (!isLoaded || !signIn) return
    setError(null)
    setNotice(null)
    setBusy("submit")

    try {
      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: email.trim(),
      })
      setCode("")
      setNotice("Reset code sent. Check your inbox.")
      setStep("forgot_reset")
    } catch (err) {
      setError(clerkErrorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault()
    if (!isLoaded || !signIn) return
    setError(null)
    setBusy("submit")

    try {
      const res = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code: code.trim(),
        password: newPassword,
      })
      await finish(res)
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
            {step === "credentials" && "Sign in"}
            {step === "verify_second_factor" && "Two-step check"}
            {(step === "forgot_email" || step === "forgot_reset") && "Reset password"}
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-manrope)] text-2xl font-bold tracking-tight">
            {step === "credentials" && "Welcome back"}
            {step === "verify_second_factor" && "Enter verification code"}
            {step === "forgot_email" && "Forgot password?"}
            {step === "forgot_reset" && "Set a new password"}
          </h2>
        </div>

        {step !== "credentials" && (
          <button
            type="button"
            onClick={() => {
              setError(null)
              setNotice(null)
              setStep("credentials")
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

      {step === "credentials" && (
        <div className="mt-6 space-y-5">
          <SocialButtons disabled={!isLoaded || busy !== null} busy={busy} onSelect={redirectSignIn} />

          <div className="relative flex items-center">
            <span className="w-full border-t border-foreground/12" />
            <span className="px-3 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              or
            </span>
            <span className="w-full border-t border-foreground/12" />
          </div>

          <form onSubmit={handlePasswordSignIn} className="space-y-4">
            <div>
              <label htmlFor="signin-email" className="mb-1.5 block text-xs font-semibold text-foreground/90">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="signin-email"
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
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="signin-password" className="text-xs font-semibold text-foreground/90">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setNotice(null)
                    setStep("forgot_email")
                  }}
                  className="text-xs font-semibold text-muted-foreground underline decoration-[#556d05] underline-offset-4 hover:text-[#c6f135]"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="signin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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

            <button type="submit" disabled={!isLoaded || busy !== null} className={limeBtn}>
              {busy === "submit" && <Loader2 className="size-4 animate-spin" />}
              Sign in
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Don't have an account?{" "}
            <Link
              href="/auth/sign-up"
              className="font-bold text-foreground underline decoration-[#c6f135] decoration-2 underline-offset-4"
            >
              Start free
            </Link>
          </p>
        </div>
      )}

      {step === "verify_second_factor" && (
        <form onSubmit={handleVerifySecondFactor} className="mt-6 space-y-4">
          <div>
            <label htmlFor="otp-code" className="mb-1.5 block text-xs font-semibold">
              Verification code
            </label>
            <input
              id="otp-code"
              inputMode={factor === "backup_code" ? "text" : "numeric"}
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
            Verify &amp; sign in
          </button>
        </form>
      )}

      {step === "forgot_email" && (
        <form onSubmit={handleRequestReset} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="mb-1.5 block text-xs font-semibold">
              Account email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className={inputCls}
            />
          </div>
          <button type="submit" disabled={!isLoaded || busy !== null} className={limeBtn}>
            {busy === "submit" && <Loader2 className="size-4 animate-spin" />}
            Send reset code
          </button>
        </form>
      )}

      {step === "forgot_reset" && (
        <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-code" className="mb-1.5 block text-xs font-semibold">
              Reset code
            </label>
            <input
              id="reset-code"
              inputMode="numeric"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-xs font-semibold">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className={inputCls}
            />
          </div>
          <button type="submit" disabled={!isLoaded || busy !== null} className={limeBtn}>
            {busy === "submit" && <Loader2 className="size-4 animate-spin" />}
            Update password &amp; sign in
          </button>
        </form>
      )}
    </div>
  )
}