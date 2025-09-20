import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  image?: string;
}

export async function withAuth(
  request: NextRequest,
  handler: (request: NextRequest, user: AuthUser) => Promise<NextResponse>
) {
  const token = await getToken({ req: request });

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user: AuthUser = {
    id: token.id as string,
    email: token.email as string,
    name: token.name as string,
    role: token.role as string,
    image: token.picture as string,
  };

  return handler(request, user);
}

export async function withRole(
  request: NextRequest,
  allowedRoles: string[],
  handler: (request: NextRequest, user: AuthUser) => Promise<NextResponse>
) {
  return withAuth(request, async (req, user) => {
    if (!allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    return handler(req, user);
  });
}

export async function requireAuth(
  request: NextRequest
): Promise<AuthUser | null> {
  const token = await getToken({ req: request });

  if (!token) {
    return null;
  }

  return {
    id: token.id as string,
    email: token.email as string,
    name: token.name as string,
    role: token.role as string,
    image: token.picture as string,
  };
}

export function createAuthResponse(user: AuthUser | null) {
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user });
}
