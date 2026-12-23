import { Link } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";
import { LOGO_URL } from "@/components/site/SiteChrome";

export function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 py-12">
      <Link to="/" className="mb-6 flex items-center gap-3">
        <img src={LOGO_URL} alt="Radhe Decoration" className="h-12 w-12 rounded-full object-cover ring-2 ring-amber-400" />
        <span className="font-serif text-2xl font-bold text-stone-900">Radhe Decoration</span>
      </Link>
      <SignIn routing="path" path="/login" signUpUrl="/signup" />
      <Link to="/" className="mt-6 text-sm font-medium text-amber-700 hover:underline">
        Continue without login →
      </Link>
    </div>
  );
}

export function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 py-12">
      <Link to="/" className="mb-6 flex items-center gap-3">
        <img src={LOGO_URL} alt="Radhe Decoration" className="h-12 w-12 rounded-full object-cover ring-2 ring-amber-400" />
        <span className="font-serif text-2xl font-bold text-stone-900">Radhe Decoration</span>
      </Link>
      <SignUp routing="path" path="/signup" signInUrl="/login" />
      <Link to="/" className="mt-6 text-sm font-medium text-amber-700 hover:underline">
        Continue without login →
      </Link>
    </div>
  );
}
