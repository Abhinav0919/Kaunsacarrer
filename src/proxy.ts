import { createServerClient, type CookieOptions } from "@supabase/ssr";

type CookieList = { name: string; value: string; options: CookieOptions }[];
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/dashboard", "/admin"];

/** Only scripts carrying this request's one-time code (and what they load) may run. Razorpay is needed for checkout. */
function contentPolicy(nonce: string) {
  const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).host;
  const dev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.razorpay.com",
    "font-src 'self' data:",
    `connect-src 'self' https://${supabase} wss://${supabase} https://*.razorpay.com${dev ? " ws:" : ""}`,
    "frame-src https://*.razorpay.com",
    "form-action 'self' https://*.razorpay.com",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export async function proxy(request: NextRequest) {
  const policy = contentPolicy(btoa(crypto.randomUUID()));
  // Next.js reads the code from this request header and puts it on its own scripts.
  request.headers.set("Content-Security-Policy", policy);
  const pass = () => {
    const res = NextResponse.next({ request });
    res.headers.set("Content-Security-Policy", policy);
    return res;
  };
  let response = pass();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(list: CookieList) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = pass();
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  // Refreshes the session cookie if needed.
  const { data } = await supabase.auth.getUser();

  if (!data.user && PROTECTED.some((p) => request.nextUrl.pathname.startsWith(p))) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/payments/webhook|api/predict|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
