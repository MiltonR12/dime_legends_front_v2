import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {

  const { pathname } = useLocation();

  useEffect(() => {
    // Las paginas publicas suben solas cuando el telon las tapa (ver PublicLayout)
    if (document.querySelector("[data-transicion]")) return;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
