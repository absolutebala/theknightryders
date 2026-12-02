"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { thumb } from "@/lib/img";

type HeaderUser = {
  name: string;
  avatarUrl: string | null;
  profileHref: string;
  isAdmin: boolean;
  pendingRequestCount: number;
} | null;

const HEADER_HEIGHT = 80;

export default function Header({
  authUser,
  initialEditMode = false,
}: {
  authUser: HeaderUser;
  initialEditMode?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [editMode, setEditMode] = useState(initialEditMode);
  const userMenuRef = useRef<HTMLDivElement>(null);

  function toggleEditMode() {
    const next = !editMode;
    document.cookie = `edit_mode=${next}; path=/; max-age=${60 * 60 * 24 * 30}`;
    setEditMode(next);
    router.refresh();
  }

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 40);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  const solid = !isHome || scrolled;
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: solid ? "var(--headerbg)" : "transparent",
          boxShadow: solid ? "0 2px 14px rgba(0,0,0,.25)" : "none",
          transition: "background-color .25s ease, box-shadow .25s ease",
        }}
      >
        <div className="nav-wrap">
          <a href="/" className="brand">
            <img
              src={thumb("https://hnetzvknrnvscvlnqoct.supabase.co/storage/v1/object/public/homepage/site-assets/tkr-logo-white.png", 256)}
              alt="The Knight Ryders logo"
              style={{ height: 48 }}
            />
          </a>
          <nav>
            <ul>
              <li className={"has-dropdown " + (isActive("/rides") ? "current" : "")}>
                <a href="/rides/upcoming">Rides</a>
                <div className="dropdown">
                  <a href="/rides/upcoming">Upcoming Rides</a>
                  <a href="/rides/past">Past Rides</a>
                </div>
              </li>
              <li className={"has-dropdown " + (isActive("/about") || isActive("/members-directory") || isActive("/festivals") ? "current" : "")}>
                <a href="/about">The Club</a>
                <div className="dropdown">
                  <a href="/about">About Us</a>
                  <a href="/members-directory">Members</a>
                  <a href="/festivals">Festival Cards</a>
                </div>
              </li>
              <li>
                <a href="https://www.youtube.com/@TheKnightRyders1" target="_blank" rel="noopener">Video</a>
              </li>
              <li className={isActive("/media") ? "current" : ""}>
                <a href="/media">Media</a>
              </li>
              <li className={isActive("/contact") ? "current" : ""}>
                <a href="/contact">Contact Us</a>
              </li>
            </ul>
          </nav>

          {authUser?.isAdmin && (
            <button
              type="button"
              className="header-editmode-toggle"
              onClick={toggleEditMode}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "none",
                border: "1px solid rgba(255,255,255,.3)",
                borderRadius: 20,
                padding: "5px 12px 5px 6px",
                cursor: "pointer",
                marginRight: 14,
              }}
              aria-pressed={editMode}
              aria-label="Toggle edit mode"
            >
              <span
                style={{
                  display: "inline-block",
                  width: 30,
                  height: 16,
                  borderRadius: 10,
                  background: editMode ? "var(--amber)" : "rgba(255,255,255,.25)",
                  position: "relative",
                  transition: "background-color .15s ease",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: 2,
                    left: editMode ? 16 : 2,
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    background: "var(--white)",
                    transition: "left .15s ease",
                  }}
                />
              </span>
              <span
                className="header-editmode-label"
                style={{ fontSize: 11.5, fontWeight: 700, color: "var(--white)", textTransform: "uppercase", letterSpacing: ".03em" }}
              >
                Edit Mode
              </span>
            </button>
          )}

          <div className="nav-cta" ref={userMenuRef} style={{ position: "relative" }}>
            {authUser ? (
              <button
                type="button"
                onClick={() => setUserMenuOpen((o) => !o)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--white)",
                }}
              >
                <div style={{ position: "relative", flexShrink: 0 }}>
                  {authUser.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={authUser.avatarUrl}
                      alt={authUser.name}
                      style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: "50%",
                        background: "var(--amber)",
                        color: "var(--navy)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 800,
                      }}
                    >
                      {authUser.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {authUser.isAdmin && authUser.pendingRequestCount > 0 && (
                    <span
                      aria-label={`${authUser.pendingRequestCount} pending requests`}
                      style={{
                        position: "absolute",
                        top: -4,
                        right: -4,
                        minWidth: 16,
                        height: 16,
                        padding: "0 3px",
                        borderRadius: 8,
                        background: "var(--red)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1.5px solid var(--headerbg)",
                      }}
                    >
                      {authUser.pendingRequestCount > 9 ? "9+" : authUser.pendingRequestCount}
                    </span>
                  )}
                </div>
                <span className="header-username" style={{ fontSize: 13, fontWeight: 700 }}>{authUser.name}</span>
                <span style={{ fontSize: 10, color: "var(--red)" }}>&#9662;</span>
              </button>
            ) : (
              <a href="/signup">Join the Club</a>
            )}

            {authUser && userMenuOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "130%",
                  right: 0,
                  background: "var(--headerbg)",
                  border: "1px solid rgba(255,255,255,.12)",
                  borderTop: "2px solid var(--amber)",
                  borderRadius: 8,
                  minWidth: 170,
                  padding: "8px 0",
                  boxShadow: "0 10px 24px rgba(0,0,0,.35)",
                }}
              >
                <a
                  href={authUser.profileHref}
                  style={{
                    display: "block",
                    padding: "9px 18px",
                    color: "var(--white)",
                    fontSize: 13,
                    fontWeight: 600,
                    textTransform: "none",
                  }}
                >
                  View Profile
                </a>
                <a
                  href="/members/edit"
                  style={{
                    display: "block",
                    padding: "9px 18px",
                    color: "var(--white)",
                    fontSize: 13,
                    fontWeight: 600,
                    textTransform: "none",
                  }}
                >
                  Edit Profile
                </a>
                {authUser.isAdmin && (
                  <a
                    href="/admin"
                    style={{
                      display: "block",
                      padding: "9px 18px",
                      color: "var(--amber)",
                      fontSize: 13,
                      fontWeight: 600,
                      textTransform: "none",
                      borderTop: "1px solid rgba(255,255,255,.1)",
                    }}
                  >
                    Member Requests
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "9px 18px",
                    color: "var(--white)",
                    fontSize: 13,
                    fontWeight: 600,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          <button
            className="menu-toggle"
            aria-label="Menu"
            onClick={() => setMobileOpen((o) => !o)}
          >
            &#9776;
          </button>
        </div>

        {mobileOpen && (
          <nav className="mobile-nav">
            <div className="mn-group">Rides</div>
            <a className="mn-sub" href="/rides/upcoming">Upcoming Rides</a>
            <a className="mn-sub" href="/rides/past">Past Rides</a>
            <div className="mn-group">The Club</div>
            <a className="mn-sub" href="/about">About Us</a>
            <a className="mn-sub" href="/members-directory">Members</a>
            <a className="mn-sub" href="/festivals">Festival Cards</a>
            <a href="https://www.youtube.com/@TheKnightRyders1" target="_blank" rel="noopener">Video</a>
            <a href="/media">Media</a>
            <a href="/contact">Contact Us</a>
            {!authUser && <a href="/signup">Join the Club</a>}
          </nav>
        )}
      </header>
      {!isHome && <div style={{ height: HEADER_HEIGHT }} />}
    </>
  );
}
