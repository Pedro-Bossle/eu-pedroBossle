import { useEffect, type ReactNode } from "react";
import { ReactLenis } from "lenis/react";
import Nav from "../Nav";
import Footer from "../Footer";
import ScrollToTop from "../ScrollToTop";
import Seo from "../Seo";
import WhatsAppFab from "../sales/WhatsAppFab";
import CookieConsent from "../CookieConsent";
import SeasonBar from "../seasonal/SeasonBar";
import SeasonFx from "../seasonal/SeasonFx";
import { loadAnalytics } from "../../lib/track";


function Layout({ children }: { children: ReactNode }) {
  useEffect(() => {
    loadAnalytics();
  }, []);
  return (
    <ReactLenis root options={{ autoRaf: true }}>
      <div>
        <Seo />
        <SeasonBar />
        <Nav />
        <main>{children}</main>
        <Footer />
        <WhatsAppFab />
        <CookieConsent />
        <ScrollToTop />
        <SeasonFx />
      </div>
    </ReactLenis>
  );
}

export default Layout;
