import { RegisterForm } from "@/components/auth/RegisterForm"
import { AuthLayout } from "@/components/auth/AuthLayout"

export const metadata = {
  title: "Sign Up",
  description: "Create a new account",
}

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create an account"
      subtitle="Get started with your free account"
    >
      <RegisterForm />
    </AuthLayout>
  )
}
