import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Google redirects here after the user approves sign-in.
// We exchange the auth code for a Supabase session, then send them to
// their own public profile (by handle if set, else /members/[id]) --
// or to /members if they're not a recognized member yet, which handles
// the pending-approval flow.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next");
  const nextPath = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") && rawNext !== "/members" ? rawNext : null;

  if (code) {
    const supabase = await createClient();
    const { error, data } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      // Link this Google account to a members row with the same email,
      // the first time they ever log in.
      await supabase.rpc("link_member_account");

      // Why the person wants to join: from the Google signup form (query) or email-signup metadata
      const joinReason = searchParams.get("reason") || data.user.user_metadata?.join_reason;
      if (typeof joinReason === "string" && joinReason.trim()) {
        await supabase.rpc("save_join_reason", { p_reason: joinReason });
      }

      const phoneParam = searchParams.get("phone") || data.user.user_metadata?.phone;
      if (typeof phoneParam === "string" && phoneParam.trim()) {
        const gearParam = searchParams.get("gear");
        const gearList = gearParam ? gearParam.split("|").filter(Boolean) : Array.isArray(data.user.user_metadata?.gear) ? data.user.user_metadata.gear : [];
        await supabase.rpc("save_signup_info", {
          p_phone: phoneParam,
          p_reason: typeof joinReason === "string" ? joinReason : "",
          p_gear: gearList,
          p_bike: searchParams.get("bike") || data.user.user_metadata?.bike_model || null,
        });
      }

      const { data: member } = await supabase
        .from("members")
        .select("id, handle, is_hidden")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (member) {
        const { data: suspended } = await supabase
          .from("suspended_members")
          .select("member_id")
          .eq("member_id", member.id)
          .maybeSingle();
        if (suspended) {
          await supabase.auth.signOut();
          return NextResponse.redirect(`${origin}/login?error=suspended`);
        }
      }

      if (member && !member.is_hidden && nextPath) {
        return NextResponse.redirect(`${origin}${nextPath}`);
      }

      if (member && !member.is_hidden) {
        const dest = member.handle ? `/@${member.handle}` : `/members/${member.id}`;
        return NextResponse.redirect(`${origin}${dest}`);
      }

      // Not a recognized member yet, or their profile is hidden pending
      // reactivation -- /members handles both of those states.
      return NextResponse.redirect(`${origin}/members`);
    }
  }

  // Something went wrong (denied access, expired code, etc.)
  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
