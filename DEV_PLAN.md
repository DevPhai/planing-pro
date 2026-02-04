# Development Plan: User Authentication

**Issue**: #1 - Add user authentication  
**Branch**: `feature/1-add-user-authentication`  
**Status**: Ready for Implementation

---

## 1. Overview

Implement a complete user authentication system for the planing-pro application including:

- User registration (signup)
- User login/logout
- Password reset
- Session management
- Protected routes

---

## 2. Technical Requirements

### Dependencies to Add

```bash
# Authentication
npm install next-auth bcryptjs

# Validation
npm install zod

# Types
npm install -D @types/bcryptjs
```

### Tech Stack Integration

- **NextAuth.js v5 (Auth.js)** - For authentication flow
- **Prisma** - For user data persistence
- **bcryptjs** - For password hashing
- **Zod** - For input validation
- **Tailwind CSS** - For UI styling

---

## 3. Database Schema

### Prisma Schema Updates

```prisma
// prisma/schema.prisma

model Account {
  id                String  @id @default(cuid())
  userId            String  @map("user_id")
  type              String
  provider          String
  providerAccountId String  @map("provider_account_id")
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique @map("session_token")
  userId       String   @map("user_id")
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime? @map("email_verified")
  image         String?
  password      String?   // Hashed password for credentials provider
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  accounts Account[]
  sessions Session[]

  @@map("users")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verificationtokens")
}
```

### Migration Commands

```bash
npx prisma migrate dev --name add_auth_tables
npx prisma generate
```

---

## 4. Implementation Steps

### Phase 1: Setup & Configuration

1. **Initialize NextAuth.js**
   - Create `src/lib/auth.ts` - Auth configuration
   - Create `src/app/api/auth/[...nextauth]/route.ts` - API route
   - Setup environment variables

2. **Environment Variables** (`.env.local`)

   ```env
   # Database
   DATABASE_URL="file:./dev.db"

   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"
   ```

### Phase 2: Core Components

1. **Auth Configuration** (`src/lib/auth.ts`)
   - Configure NextAuth with Prisma adapter
   - Setup Credentials provider
   - Add session callback
   - Configure JWT strategy

2. **Validation Schemas** (`src/lib/validations/auth.ts`)
   - Login schema
   - Registration schema
   - Password reset schema

3. **Auth Actions** (`src/lib/actions/auth.ts`)
   - Login action
   - Register action
   - Logout action
   - Password reset action

### Phase 3: UI Components

1. **Form Components**
   - `src/components/auth/LoginForm.tsx`
   - `src/components/auth/RegisterForm.tsx`
   - `src/components/auth/PasswordResetForm.tsx`

2. **Shared Components**
   - `src/components/ui/Button.tsx`
   - `src/components/ui/Input.tsx`
   - `src/components/ui/Label.tsx`
   - `src/components/ui/ErrorMessage.tsx`

3. **Layout Components**
   - `src/components/auth/AuthLayout.tsx`

### Phase 4: Pages

1. **Auth Pages**
   - `src/app/(auth)/login/page.tsx`
   - `src/app/(auth)/register/page.tsx`
   - `src/app/(auth)/forgot-password/page.tsx`
   - `src/app/(auth)/reset-password/page.tsx`

2. **Protected Dashboard**
   - `src/app/(dashboard)/page.tsx`
   - `src/app/(dashboard)/layout.tsx` - With auth check

### Phase 5: Middleware & Protection

1. **Middleware** (`src/middleware.ts`)
   - Route protection logic
   - Redirect unauthenticated users
   - Redirect authenticated users from auth pages

---

## 5. Component Specifications

### LoginForm Component

```typescript
interface LoginFormProps {
  callbackUrl?: string;
}

// Features:
// - Email/password inputs
// - Form validation with Zod
// - Error handling display
// - Loading state
// - "Remember me" option
// - Link to register/forgot password
```

### RegisterForm Component

```typescript
interface RegisterFormProps {
  callbackUrl?: string;
}

// Features:
// - Name, email, password inputs
// - Password confirmation
// - Password strength indicator
// - Terms acceptance checkbox
// - Form validation with Zod
// - Error handling display
```

### Protected Route Wrapper

```typescript
// src/components/auth/RequireAuth.tsx
interface RequireAuthProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}
```

---

## 6. API Endpoints

| Endpoint                    | Method | Description                  |
| --------------------------- | ------ | ---------------------------- |
| `/api/auth/[...nextauth]`   | ALL    | NextAuth.js handlers         |
| `/api/auth/signup`          | POST   | Custom registration endpoint |
| `/api/auth/forgot-password` | POST   | Password reset request       |
| `/api/auth/reset-password`  | POST   | Password reset confirmation  |

---

## 7. File Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   ├── reset-password/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── page.tsx
│   │   └── layout.tsx
│   └── api/
│       └── auth/
│           ├── [...nextauth]/
│           │   └── route.ts
│           ├── signup/
│           │   └── route.ts
│           ├── forgot-password/
│           │   └── route.ts
│           └── reset-password/
│               └── route.ts
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   ├── PasswordResetForm.tsx
│   │   ├── AuthLayout.tsx
│   │   └── RequireAuth.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Label.tsx
│       └── ErrorMessage.tsx
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   ├── actions/
│   │   └── auth.ts
│   └── validations/
│       └── auth.ts
├── middleware.ts
└── types/
    └── next-auth.d.ts
```

---

## 8. Testing Strategy

### Unit Tests

- Form validation logic
- Password hashing
- JWT token generation

### Integration Tests

- Registration flow
- Login flow
- Logout flow
- Password reset flow
- Protected route access

### E2E Tests

- Complete user journey: register → login → access dashboard → logout

---

## 9. Security Considerations

- [ ] Password hashing with bcrypt (min 10 rounds)
- [ ] CSRF protection via NextAuth.js
- [ ] Secure session handling
- [ ] Input validation with Zod
- [ ] Rate limiting on auth endpoints
- [ ] Password strength requirements
- [ ] Secure password reset tokens
- [ ] HTTPS enforcement in production
- [ ] HttpOnly cookies for session

---

## 10. Implementation Checklist

### Phase 1: Setup

- [ ] Install dependencies
- [ ] Update Prisma schema
- [ ] Run migrations
- [ ] Configure NextAuth.js
- [ ] Setup environment variables

### Phase 2: Backend

- [ ] Create auth configuration
- [ ] Setup API routes
- [ ] Implement validation schemas
- [ ] Create server actions

### Phase 3: Frontend

- [ ] Create UI components
- [ ] Build auth forms
- [ ] Create auth pages
- [ ] Implement protected routes
- [ ] Setup middleware

### Phase 4: Polish

- [ ] Add error handling
- [ ] Add loading states
- [ ] Style all components
- [ ] Add form validation feedback
- [ ] Test all flows

### Phase 5: Testing

- [ ] Write unit tests
- [ ] Write integration tests
- [ ] Manual testing
- [ ] Security review

---

## 11. References

- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Auth.js v5 Beta](https://authjs.dev/)
- [Prisma with NextAuth](https://authjs.dev/reference/adapter/prisma)
- [Next.js App Router](https://nextjs.org/docs/app)

---

**Next Action**: Run `/dev-start` to begin implementation
