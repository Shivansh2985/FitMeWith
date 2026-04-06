import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute inset-0 mesh-bg opacity-30" />
      <Link
        href="/"
        className="mb-8 font-display text-lg font-bold text-gradient"
      >
        ← FitWithMe
      </Link>
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "bg-card/90 border border-border shadow-2xl backdrop-blur-xl rounded-2xl",
          },
        }}
      />
    </div>
  );
}
