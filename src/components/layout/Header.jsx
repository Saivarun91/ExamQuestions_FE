"use client";

import { useState, useEffect, useRef } from "react";
import { GraduationCap, User, LogOut, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSiteName } from "@/hooks/useSiteName";

const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  const siteName = useSiteName();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Function to update login state from localStorage
  const updateLoginState = () => {
    const token = localStorage.getItem("token");
    const name = localStorage.getItem("name");
    const email = localStorage.getItem("email");
    
    if (token) {
      setIsLoggedIn(true);
      setUserName(name || "User");
      setUserEmail(email || "");
    } else {
      setIsLoggedIn(false);
      setUserName("");
      setUserEmail("");
    }
  };

  useEffect(() => {
    // Check initial login state
    updateLoginState();

    // Listen for custom login/logout events
    const handleLoginEvent = () => {
      updateLoginState();
    };

    // Listen for storage changes (for cross-tab updates)
    const handleStorageChange = (e) => {
      if (e.key === "token" || e.key === "name" || e.key === "email") {
        updateLoginState();
      }
    };

    // Add event listeners
    window.addEventListener("userLoggedIn", handleLoginEvent);
    window.addEventListener("userLoggedOut", handleLoginEvent);
    window.addEventListener("storage", handleStorageChange);

    // Cleanup
    return () => {
      window.removeEventListener("userLoggedIn", handleLoginEvent);
      window.removeEventListener("userLoggedOut", handleLoginEvent);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAnchorClick = (e, anchorId) => {
    e.preventDefault();
    if (pathname === "/") {
      const element = document.getElementById(anchorId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      window.location.href = `/#${anchorId}`;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    localStorage.removeItem("email");
    localStorage.removeItem("role");
    setIsLoggedIn(false);
    setShowDropdown(false);
    
    // Dispatch logout event
    window.dispatchEvent(new CustomEvent("userLoggedOut"));
    
    router.push("/");
  };

  const getInitial = () => {
    return userName.charAt(0).toUpperCase() || "U";
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <GraduationCap className="w-8 h-8 text-[#1A73E8]" />
          <span className="text-xl font-bold text-[#0C1A35]">{siteName}</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-10">
          <Link 
            href="/" 
            className={`transition-colors font-semibold ${
              pathname === "/" 
                ? "text-[#1A73E8]" 
                : "text-[#0C1A35] hover:text-[#1A73E8]"
            }`}
          >
            Home
          </Link>

          <Link 
            href="/#featured-exams"
            onClick={(e) => handleAnchorClick(e, "featured-exams")}
            className="text-[#0C1A35] hover:text-[#1A73E8] transition-colors font-semibold"
          >
            Popular Exams
          </Link>

          <Link 
            href="/exams" 
            className={`transition-colors font-semibold ${
              pathname === "/exams" 
                ? "text-[#1A73E8]" 
                : "text-[#0C1A35] hover:text-[#1A73E8]"
            }`}
          >
            All Exams
          </Link>

          <Link 
            href="/#popular-providers"
            onClick={(e) => handleAnchorClick(e, "popular-providers")}
            className="text-[#0C1A35] hover:text-[#1A73E8] transition-colors font-semibold"
          >
            Providers
          </Link>

          <Link 
            href="/blog" 
            className={`transition-colors font-semibold ${
              pathname === "/blog" 
                ? "text-[#1A73E8]" 
                : "text-[#0C1A35] hover:text-[#1A73E8]"
            }`}
          >
            Blog
          </Link>

          <Link 
            href="/testimonials" 
            className={`transition-colors font-semibold ${
              pathname === "/testimonials" 
                ? "text-[#1A73E8]" 
                : "text-[#0C1A35] hover:text-[#1A73E8]"
            }`}
          >
            Testimonials
          </Link>
        </nav>

        {/* Auth Buttons or Profile Dropdown */}
        <div className="flex items-center gap-4">
          {!isLoggedIn ? (
            <>
              <Button 
                variant="ghost" 
                className="text-[#0C1A35] hover:text-[#1A73E8] font-semibold"
                asChild
              >
                <Link href="/login">Login</Link>
              </Button>

              <Button 
                className="bg-[#1A73E8] text-white hover:bg-[#1557B0] shadow-[0_4px_14px_rgba(26,115,232,0.4)] font-semibold"
                asChild
              >
                <Link href="/signup">Sign Up</Link>
              </Button>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              {/* Profile Avatar Button */}
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1A73E8] to-[#4A90E2] flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {getInitial()}
                </div>
                <ChevronDown className={`w-4 h-4 text-[#0C1A35] transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                  {/* User Info */}
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-[#0C1A35]">{userName}</p>
                    <p className="text-xs text-[#0C1A35]/60 truncate">{userEmail}</p>
                  </div>

                  {/* Menu Items */}
                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#0C1A35] hover:bg-[#1A73E8]/5 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span className="font-medium">Dashboard</span>
                    </Link>

                    <Link
                      href="/profile"
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#0C1A35] hover:bg-[#1A73E8]/5 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span className="font-medium">View Profile</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="font-medium">Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
