
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!supabaseUrl || !supabasePublishableKey || !adminEmail) {
    if (request.nextUrl.pathname === "/login") {
      return response;
    }

    return NextResponse.redirect(
      new URL("/login?error=configuration", request.url)
    );
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  const protectedPaths = [
    "/dashboard",
    "/enquiries",
    "/customers",
    "/products",
    "/leads",
    "/follow-ups",
    "/analytics",
    "/responses",
    "/email-activity",
    "/settings",
  ];

  const isProtectedPath = protectedPaths.some(
    (path) =>
      pathname === path || pathname.startsWith(`${path}/`)
  );

  const userEmail = user?.email?.toLowerCase();

  const isAdmin =
    Boolean(userEmail) &&
    Boolean(adminEmail) &&
    userEmail === adminEmail;

  if (isProtectedPath && !isAdmin) {
    const loginUrl = new URL("/login", request.url);

    if (user) {
      loginUrl.searchParams.set("error", "unauthorized");
    }

    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/login" && isAdmin) {
    return NextResponse.redirect(
      new URL("/dashboard", request.url)
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/enquiries/:path*",
    "/customers/:path*",
    "/products/:path*",
    "/leads/:path*",
    "/follow-ups/:path*",
    "/analytics/:path*",
    "/responses/:path*",
    "/email-activity/:path*",
    "/settings/:path*",
    "/login",
  ],
};
