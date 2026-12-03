import { GraduationCap, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function SignInScreen() {
  const { signInWithGoogle, signingIn, authError } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-slate-900">
              ScholarsDesk
            </h1>
            <p className="text-xs text-slate-500">Student Management System</p>
          </div>
        </div>

        <div className="mt-7">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Administrator Sign In
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Sign in with your verified Google account to manage student enrollments, department
            records, and academic profiles.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
          >
            {authError}
          </div>
        )}

        <button
          type="button"
          disabled={signingIn}
          onClick={() => void signInWithGoogle()}
          className="mt-6 flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
        >
          {signingIn ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Continue with Google</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>

        <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
          <span>Protected workspace scoped to your administrator account.</span>
        </div>
      </div>
    </div>
  );
}
