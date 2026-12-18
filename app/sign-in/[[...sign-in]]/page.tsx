import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return <main className="grid min-h-screen place-items-center bg-background p-6"><SignIn fallbackRedirectUrl="/dashboard" /></main>;
}
