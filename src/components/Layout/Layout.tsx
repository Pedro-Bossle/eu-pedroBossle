import { useEffect, type ReactNode } from "react";
import { ReactLenis } from "lenis/react";
import Nav from "../Nav";
import Footer from "../Footer";
import ScrollToTop from "../ScrollToTop";
import Seo from "../Seo";
import WhatsAppFab from "../sales/WhatsAppFab";
import CookieConsent from "../CookieConsent";
import { loadAnalytics } from "../../lib/track";


function Layout({ children }: { children: ReactNode }) {
  useEffect(() => {
    loadAnalytics();
  }, []);
  return (
    <ReactLenis root options={{ autoRaf: true }}>
      <div>
        <Seo />
        <Nav />
        <main>{children}</main>
        <Footer />
        <WhatsAppFab />
        <CookieConsent />
        <ScrollToTop />
      </div>
    </ReactLenis>
  );
}

export default Layout;
