"use server"

import { prisma } from "@/lib/prisma"
import { hashPassword } from "@/lib/auth"
import { registerSchema } from "@/lib/validations/auth"
import { signIn, signOut } from "next-auth/react"

export async function registerUser(data: {
  name: string
  email: string
  password: string
  confirmPassword: string
}) {
  try {
    const validatedData = registerSchema.parse(data)

    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    })

    if (existingUser) {
      return { error: "User with this email already exists" }
    }

    const hashedPassword = await hashPassword(validatedData.password)

    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
      },
    })

    return { success: true, user: { id: user.id, email: user.email, name: user.name } }
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message }
    }
    return { error: "An error occurred during registration" }
  }
}

export async function loginUser(email: string, password: string) {
  try {
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      return { error: result.error }
    }

    return { success: true }
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message }
    }
    return { error: "An error occurred during login" }
  }
}

export async function logoutUser() {
  await signOut({ callbackUrl: "/login" })
}
