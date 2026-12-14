import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return undefined; }
    const id = hash.slice(1);
    function scrollToAnchor() {
      const anchor = document.getElementById(id);
      if (!anchor) return false;
      anchor.scrollIntoView();
      return true;
    }
    if (scrollToAnchor()) return undefined;
    const observer = new MutationObserver(() => { if (scrollToAnchor()) observer.disconnect(); });
    observer.observe(document.getElementById("root"), { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, hash]);
  return null;
}
