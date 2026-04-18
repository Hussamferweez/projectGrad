import { NextResponse, type NextRequest } from "next/server";
import { resolveUserRole } from "@/lib/auth-role";
import { updateSession } from "@/supabase/middleware";

const doctorRoutes = ["/doctor"];
const patientRoutes = ["/patient"];
const authRoutes = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { supabase, response } = await updateSession(request);
  const path = request.nextUrl.pathname;
  if (!supabase) {
    return response;
  }
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  const isDoctorRoute = doctorRoutes.some((route) => path.startsWith(route));
  const isPatientRoute = patientRoutes.some((route) => path.startsWith(route));
  const isAuthRoute = authRoutes.some((route) => path.startsWith(route));

  if (!user && (isDoctorRoute || isPatientRoute)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    return NextResponse.redirect(redirectUrl);
  }

  if (!user) {
    return response;
  }

  const profileResult = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const role = resolveUserRole(profileResult.data?.role, user.user_metadata?.role);

  if (isDoctorRoute && role !== "doctor") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/patient/dashboard";
    return NextResponse.redirect(redirectUrl);
  }

  if (isPatientRoute && role !== "patient") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/doctor/dashboard";
    return NextResponse.redirect(redirectUrl);
  }

  if (isAuthRoute) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = role === "doctor" ? "/doctor/dashboard" : "/patient/dashboard";
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: ["/doctor/:path*", "/patient/:path*", "/login", "/register"]
};
