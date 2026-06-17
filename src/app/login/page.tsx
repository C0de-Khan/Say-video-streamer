"use client";

import { useActionState } from "react";
import { loginWithCredentials, loginAsGuest } from "@/app/actions/auth";
import type { AuthState } from "@/app/actions/auth";
import { Eye, EyeOff, Mail, Lock, Play } from "lucide-react";
import { useState, useTransition } from "react";

export default function LoginPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    loginWithCredentials,
    undefined
  );
  const [showPw, setShowPw] = useState(false);
  const [guestPending, startGuest] = useTransition();

  function handleGuest() {
    startGuest(async () => {
      await loginAsGuest();
    });
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0f0f0f]">
      {/* Ambient gradient blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-red-700/20 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-20 h-[400px] w-[400px] rounded-full bg-rose-600/15 blur-[100px]"
      />

      {/* Card */}
      <div className="relative z-10 w-full max-w-md px-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          {/* Logo */}
          <div className="mb-8 flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600 shadow-lg shadow-red-600/40">
              <Play className="h-7 w-7 fill-white text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Say Stream
              </h1>
              <p className="mt-1 text-sm text-white/50">
                Đăng nhập để tiếp tục
              </p>
            </div>
          </div>

          {/* Error message */}
          {state && "error" in state && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
              <p className="text-sm text-red-300">{state.error}</p>
            </div>
          )}

          {/* Credential form */}
          <form action={action} className="space-y-4">
            {/* Email */}
            <div className="group">
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-white/60"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30 transition group-focus-within:text-red-400" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="example@gmail.com"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-white/25 outline-none transition focus:border-red-500/60 focus:bg-white/8 focus:ring-2 focus:ring-red-500/20"
                />
              </div>
            </div>

            {/* Password */}
            <div className="group">
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-white/60"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30 transition group-focus-within:text-red-400" />
                <input
                  id="login-password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-12 text-sm text-white placeholder-white/25 outline-none transition focus:border-red-500/60 focus:bg-white/8 focus:ring-2 focus:ring-red-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 transition hover:text-white/60"
                >
                  {showPw ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Login button */}
            <button
              id="btn-login-credentials"
              type="submit"
              disabled={pending}
              className="mt-2 w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/30 transition hover:bg-red-500 active:scale-[0.98] disabled:opacity-60"
            >
              {pending ? "Đang đăng nhập…" : "Đăng nhập"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-white/30">hoặc</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Google OAuth (placeholder) */}
          <button
            id="btn-login-google"
            type="button"
            disabled
            title="Sẽ ra mắt sớm"
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-medium text-white/50 transition hover:border-white/20 hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {/* Google icon */}
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
              <path
                fill="#EA4335"
                d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z"
              />
              <path
                fill="#34A853"
                d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z"
              />
              <path
                fill="#4A90E2"
                d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z"
              />
              <path
                fill="#FBBC05"
                d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z"
              />
            </svg>
            Đăng nhập bằng Gmail
            <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/40">
              Sắp ra mắt
            </span>
          </button>

          {/* Guest login */}
          <button
            id="btn-login-guest"
            type="button"
            onClick={handleGuest}
            disabled={guestPending}
            className="mt-3 w-full rounded-xl border border-white/10 bg-transparent py-3 text-sm font-medium text-white/70 transition hover:border-white/25 hover:bg-white/5 hover:text-white active:scale-[0.98] disabled:opacity-60"
          >
            {guestPending ? "Đang vào…" : "Đăng nhập với tư cách khách"}
          </button>

          {/* Footer note */}
          <p className="mt-6 text-center text-xs text-white/25">
            Dự án nội bộ · Say Stream &copy; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
