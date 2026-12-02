import type { ReactNode, Ref } from "react";

/** Shared look for the login and signup pages: brand panel on the left, form card on the right. */
export default function AuthShell({
  children,
  cardRef,
  mode,
}: {
  children: ReactNode;
  cardRef?: Ref<HTMLDivElement>;
  mode: "login" | "join";
}) {
  return (
    <div className="auth-page">
      <div className="auth-page-inner">
        <aside className="auth-side">
          <span className="auth-side-eyebrow">{mode === "join" ? "Join the Brotherhood" : "Welcome back, Knight"}</span>
          <h2>
            Ride till the <span>last mile.</span>
          </h2>
          <p>An exclusive riding club for Honda CB350 owners in Chennai. Group rides, weekend getaways and a community that rides together.</p>
          <ul className="auth-perks">
            <li><b>Rides</b> Weekend and long-distance group rides</li>
            <li><b>Brotherhood</b> Riders who look out for each other</li>
            <li><b>Badges</b> Earn a badge tier with every ride</li>
          </ul>
        </aside>
        <div className="auth-wrap">
          <div className="auth-card" ref={cardRef}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
