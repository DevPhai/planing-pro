import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import crypto from "crypto"

/**
 * Generates a secure random token for password reset
 */
function generateResetToken(): string {
  return crypto.randomBytes(32).toString("hex")
}

/**
 * POST /api/auth/forgot-password
 * Initiates password reset by creating a reset token
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = body

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      )
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (!user) {
      // Return success even if user not found to prevent email enumeration
      return NextResponse.json(
        { message: "If an account exists, a reset email has been sent" },
        { status: 200 }
      )
    }

    // Delete any existing reset tokens for this email
    await prisma.passwordResetToken.deleteMany({
      where: { email: user.email },
    })

    // Create new reset token
    const token = generateResetToken()
    const expires = new Date(Date.now() + 3600000) // 1 hour from now

    await prisma.passwordResetToken.create({
      data: {
        email: user.email,
        token,
        expires,
      },
    })

    // TODO: Send email with reset link
    // For development, log the reset URL
    const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`
    console.log(`Password reset URL for ${user.email}: ${resetUrl}`)

    return NextResponse.json(
      { message: "If an account exists, a reset email has been sent" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Forgot password error:", error)
    return NextResponse.json(
      { error: "An error occurred. Please try again." },
      { status: 500 }
    )
  }
}