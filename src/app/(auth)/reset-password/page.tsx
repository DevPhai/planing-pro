import { Suspense } from "react"
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm"
import { AuthLayout } from "@/components/auth/AuthLayout"

export const metadata = {
  title: "Reset Password",
  description: "Create a new password",
}

function ResetPasswordContent() {
  // Dynamic import to handle search params
  const { searchParams } = require("next/navigation")
  const token = searchParams.get("token")

  if (!token) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600" role="alert">
        <p className="font-medium">Invalid reset link</p>
        <p className="mt-1">
          This password reset link is invalid or has expired. Please request a new one.
        </p>
      </div>
    )
  }

  return <ResetPasswordForm token={token} />
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Create a new password for your account"
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="animate-pulse space-y-4">
              <div className="h-10 bg-gray-200 rounded" />
              <div className="h-10 bg-gray-200 rounded" />
              <div className="h-10 bg-gray-200 rounded" />
            </div>
          </div>
        }
      >
        <ResetPasswordContent />
      </Suspense>
    </AuthLayout>
  )
}