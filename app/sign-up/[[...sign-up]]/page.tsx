import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return <main className="grid min-h-screen place-items-center bg-background p-6"><SignUp fallbackRedirectUrl="/dashboard" /></main>;
}
