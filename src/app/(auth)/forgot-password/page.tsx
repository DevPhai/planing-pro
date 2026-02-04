import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm"
import { AuthLayout } from "@/components/auth/AuthLayout"

export const metadata = {
  title: "Forgot Password",
  description: "Reset your password",
}

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a reset link"
    >
      <ForgotPasswordForm />
    </AuthLayout>
  )
}