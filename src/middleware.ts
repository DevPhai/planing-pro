import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    // Redirect authenticated users away from auth pages
    if (
      req.nextUrl.pathname.startsWith("/login") ||
      req.nextUrl.pathname.startsWith("/register") ||
      req.nextUrl.pathname.startsWith("/forgot-password")
    ) {
      if (req.nextauth.token) {
        return NextResponse.redirect(new URL("/dashboard", req.url))
      }
    }
  },
  {
    callbacks: {
      authorized({ req, token }) {
        // Allow access to auth pages without token
        if (
          req.nextUrl.pathname.startsWith("/login") ||
          req.nextUrl.pathname.startsWith("/register") ||
          req.nextUrl.pathname.startsWith("/forgot-password")
        ) {
          return true
        }
        // Require token for protected routes
        return token !== null
      },
    },
  }
)

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register", "/forgot-password"],
}