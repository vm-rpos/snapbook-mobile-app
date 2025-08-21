import { useEffect } from "react";

const useLogoutOnClose = () => {
  useEffect(() => {
    // Update the open tab count in localStorage
    const updateTabCount = () => {
      const tabs = parseInt(localStorage.getItem("openTabs") || "0", 10);
      localStorage.setItem("openTabs", (tabs + 1).toString());
    };

    // Logout only when the last tab is closed
    const handleLogout = () => {
      const tabs = parseInt(localStorage.getItem("openTabs") || "0", 10);
      if (tabs > 1) {
        localStorage.setItem("openTabs", (tabs - 1).toString());
      } else {
        localStorage.removeItem("openTabs"); // Last tab closing
        navigator.sendBeacon("https://snapbook-client-vite-production.up.railway.app/api/auth/logout");
      }
    };

    // Detect tab closing (beforeunload & pagehide for better support)
    const handleBeforeUnload = (event) => {
      handleLogout();
      event.returnValue = "Are you sure you want to leave?";
    };

    // Handle tab visibility changes (useful for tracking activity)
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        console.log("User switched away from the page.");
      } else {
        console.log("User returned to the page.");
      }
    };

    // Add event listeners
    updateTabCount();
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handleLogout); // Works better on mobile
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      // Cleanup event listeners
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handleLogout);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);
};

export default useLogoutOnClose;