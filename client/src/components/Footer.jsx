import { Link } from "react-router-dom";
import {
  Mail,
  MapPin,
  Sparkles,
  Code2,
  Building2,
  ExternalLink,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
      <div className="glass-panel-3d rounded-3xl p-7 sm:p-10 border border-white/80">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#0f172a]/10">
          {/* Brand & Institutional Vision */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-2xl bg-white/90 shadow-sm border border-white shrink-0">
                <img
                  src="/bbd-logo.png"
                  alt="BBDNIIT"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-9 w-auto object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-0.5">
                  <span className="text-xl font-black tracking-tight text-[#1d63ff]">
                    Campus
                  </span>
                  <span className="text-xl font-black tracking-tight text-[#f41f4e]">
                    OS
                  </span>
                </div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0f172a]/70">
                  BBDNIIT • Everything United
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              The official unified digital campus ecosystem for{" "}
              <strong className="text-[#0f172a]">
                Babu Banarasi Das Northern India Institute of Technology
                (BBDNIIT)
              </strong>
              —bringing maps, clubs, QR events, notices, academics, and faculty
              together in one smart portal.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/80 border border-[#1d63ff]/20 text-[11px] font-bold text-[#0f172a]">
              <Building2 className="w-3.5 h-3.5 text-[#1d63ff] shrink-0" />
              <span>
                BBD City, Faizabad / Ayodhya Road, Lucknow (AKTU Affiliated)
              </span>
            </div>
          </div>

          {/* Quick Platform Links */}
          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-black uppercase tracking-wider text-[#0f172a]">
              Campus Modules
            </p>
            <ul className="space-y-2 text-xs font-bold text-[#475569]">
              <li>
                <Link to="/map" className="hover:text-[#1d63ff] transition">
                  3D BBD Campus Map
                </Link>
              </li>
              <li>
                <Link to="/clubs" className="hover:text-[#f41f4e] transition">
                  Clubs & Societies
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-[#1d63ff] transition">
                  Event Registration & QR Passes
                </Link>
              </li>
              <li>
                <Link to="/notices" className="hover:text-[#f41f4e] transition">
                  Notices & Circulars
                </Link>
              </li>
              <li>
                <Link
                  to="/academics"
                  className="hover:text-[#1d63ff] transition"
                >
                  Academic Hub (Notes & Results)
                </Link>
              </li>
              <li>
                <Link to="/faculty" className="hover:text-[#f41f4e] transition">
                  Faculty Hub
                </Link>
              </li>
            </ul>
          </div>

          {/* Developer & Support Contact */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-[#0f172a]">
              Developer & Portal Info
            </p>

            <div className="p-4 rounded-2xl bg-white/80 border border-[#0f172a]/10 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#0f172a]">
                <Code2 className="w-4 h-4 text-[#f41f4e] shrink-0" />
                <span>Developed by Yogesh Maurya</span>
              </div>
              <p className="text-[11px] text-[#475569] leading-relaxed">
                B.Tech Computer Science & Engineering • BBDNIIT Lucknow
              </p>
              <a
                href="mailto:yogeshmorya1205@gmail.com?subject=CampusOS%20BBDNIIT%20Portal%20Inquiry"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1d63ff]/10 hover:bg-[#1d63ff] text-[#1d63ff] hover:text-white text-xs font-extrabold transition break-all"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>yogeshmaurya1205@gmail.com</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-bold text-[#475569]">
          <p>
            © {currentYear}{" "}
            <span className="font-extrabold text-[#0f172a]">
              CampusOS — BBDNIIT Everything United
            </span>
            . All rights reserved.
          </p>

          <p className="inline-flex items-center gap-1.5 text-[#0f172a]">
            <Sparkles className="w-3.5 h-3.5 text-[#f41f4e]" />
            <span>
              Crafted & Maintained by{" "}
              <strong className="text-[#1d63ff]">Yogesh Maurya</strong>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;