"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SMARTSUPP_KEY = "a00ef1103359347c4d5dc5806dba49021896fae7";

/**
 * Smartsupp live chat widget.
 *
 * Loaded once from the root layout so it is available on the public site and the
 * user dashboard. Body classes let globals.css hide it on admin routes and lift
 * the launcher above the sticky mobile navbar inside /app.
 */
export function SmartsuppChat() {
  const pathname = usePathname() || "";
  const isDashboard = pathname.startsWith("/app");
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    document.body.classList.toggle("smartsupp-above-mobile-nav", isDashboard);
    document.body.classList.toggle("smartsupp-hidden", isAdmin);
    return () => {
      document.body.classList.remove("smartsupp-above-mobile-nav", "smartsupp-hidden");
    };
  }, [isDashboard, isAdmin]);

  return (
    <Script id="smartsupp-live-chat" strategy="afterInteractive">
      {`
        var _smartsupp = _smartsupp || {};
        _smartsupp.key = '${SMARTSUPP_KEY}';
        window.smartsupp||(function(d) {
          var s,c,o=smartsupp=function(){ o._.push(arguments)};o._=[];
          s=d.getElementsByTagName('script')[0];c=d.createElement('script');
          c.type='text/javascript';c.charset='utf-8';c.async=true;
          c.src='https://www.smartsuppchat.com/loader.js?';s.parentNode.insertBefore(c,s);
        })(document);
      `}
    </Script>
  );
}
