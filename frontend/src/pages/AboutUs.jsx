
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import VedaLogo from "../assets/Veda Logo.svg";
import Banner from "../assets/Banner.jpg"; // Import banner image

const team = [
  { name: "Varnit", role: "Backend Developer" },
  { name: "Gaurish", role: "Frontend Developer" },
  { name: "Samyak", role: "Project Manager" },
  { name: "Megha", role: "Researcher" },
  { name: "Parth", role: "UI/UX Designer" },
  { name: "Anshika", role: "Content" },
];

const AboutUs = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isHome = location.pathname === "/";
  const isAbout = location.pathname === "/about";

  const getDashboardRoute = () => {
    const userRole = "patient";
    const roleRoutes = {
      patient: "/patient",
      practitioner: "/practitioner",
      admin: "/admin",
      frontdesk: "/frontdesk",
    };
    return roleRoutes[userRole] || "/patient";
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) element.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#F6E9D9] relative overflow-hidden">
      {/* Background Floats */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div
          className="absolute opacity-8 blur-3xl"
          style={{
            top: "10%",
            left: "-10%",
            width: 500,
            height: 600,
            background: "linear-gradient(135deg, #C45A2A 0%, transparent 70%)",
            borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%",
            animation: "floatSlow 25s ease-in-out infinite",
          }}
        />
        <div
          className="absolute opacity-6 blur-2xl"
          style={{
            bottom: "5%",
            right: "-5%",
            width: 400,
            height: 500,
            background: "linear-gradient(-45deg, #434329 0%, transparent 60%)",
            borderRadius: "40% 60% 70% 30% / 40% 70% 30% 60%",
            animation: "floatReverse 30s ease-in-out infinite",
          }}
        />
      </div>

      {/* Navbar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl shadow-2xl py-3"
            : "bg-white/90 backdrop-blur-md py-4 shadow-lg"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative">
                <img
                  src={VedaLogo}
                  alt="Veda Logo"
                  className="w-12 h-12 sm:w-14 sm:h-14 object-contain transition-all duration-500 group-hover:scale-110 drop-shadow-lg"
                />
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#C45A2A] to-[#434329] opacity-0 group-hover:opacity-20 blur-md transition-all duration-500"></div>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl sm:text-2xl font-bold text-[#434329] group-hover:text-[#C45A2A] transition-colors duration-300">
                  Veda
                </h1>
                <p className="text-xs sm:text-sm font-medium text-[#C45A2A] -mt-1">
                  Panchkarma Management
                </p>
              </div>
            </Link>
            <nav className="hidden lg:flex items-center space-x-8">
              <Link
                to="/"
                className={`relative px-4 py-2 font-semibold transition-all duration-300 group ${
                  isHome
                    ? "text-[#C45A2A]"
                    : "text-[#434329] hover:text-[#C45A2A] transition-all duration-300 group"
                }`}
              >
                Home
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-gradient-to-r from-[#C45A2A] to-[#434329] transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link
                to="/about"
                className={`relative px-4 py-2 font-semibold transition-all duration-300 group ${
                  isAbout
                    ? "text-[#C45A2A]"
                    : "text-[#434329] hover:text-[#C45A2A]"
                }`}
              >
                About Us
              </Link>
              <Link
                to="/login"
                className="relative px-6 py-2.5 bg-gradient-to-r from-[#C45A2A] to-[#434329] text-white font-semibold rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 group overflow-hidden"
              >
                <span className="relative z-10">Login</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* About Us header with Banner image background */}
      <section
        className="pt-28 pb-16 text-center flex flex-col items-center justify-center relative"
        style={{
          backgroundImage: `url(${Banner})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="relative z-10 py-10 px-4">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#f7efdd] mb-5">
            About{" "}
            <span className="bg-gradient-to-r from-[#f7efdd] to-[#f7efdd] text-transparent bg-clip-text">
              Us
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-[#ffffff]/100 text-lg sm:text-xl font-bold">
            We are a passionate group of practitioners, technologists, and
            researchers dedicated to bringing the wisdom of Ayurveda and
            Panchkarma to the modern world, driven by research and innovation.
          </p>
        </div>
        <div
          className="absolute top-0 left-0 w-full h-full"
          style={{
            background: "rgba(245, 234, 217, 0.3)",
            borderRadius: "0",
          }}
        />
      </section>

      {/* Research Blog Section */}
      <section className="py-10 bg-white px-2">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-[#434329] text-center">
            Research-Based Blogs
          </h2>
          <article className="bg-[#f8f4ed] rounded-xl shadow p-6 mb-10">
            <h3 className="text-2xl font-bold mb-3 text-[#C45A2A]">
              Integrating Ayurveda in the Digital Age
            </h3>
            <p className="text-[#434329] text-lg leading-relaxed mb-3">
              Ayurveda, one of the world’s oldest healing systems, is now seeing
              a renaissance powered by modern tools. Our research delves into
              how Panchkarma protocols can be digitized to improve
              record-keeping, patient outcomes, and practitioner collaboration
              while staying true to authentic traditions.
            </p>
            <p className="text-[#434329] text-lg leading-relaxed">
              From patient onboarding to therapeutic outcome tracking,
              technology is enhancing the reach and impact of age-old healing
              wisdom. This platform is designed to bridge traditional Ayurvedic
              values with next-gen healthcare — making wellness accessible,
              efficient, and research-driven.
            </p>
            <a
              href="https://drive.google.com/file/d/1gvgNJDvy1gkJ4AbmCdkDDytNLv0Os67U/view?usp=drive_link"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-6 px-4 py-2 bg-[#C45A2A] text-white rounded shadow hover:bg-[#9f4a16] transition"
            >
              Learn More
            </a>
          </article>
        </div>
      </section>

      {/* PPT Section */}
      <section className="py-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[#434329]">
            Research Presentation
          </h2>
          <div className="relative pb-[56.25%] h-0 rounded-xl shadow overflow-hidden bg-white">
            <iframe
              src="https://docs.google.com/presentation/d/1Hymr46uyyAUAfOdc7gh6RYFJYhyrplET/embed?start=true&loop=true&delayms=3000"
              title="Ayurveda PPT"
              className="absolute top-0 left-0 w-full h-full border-0"
              allowFullScreen
            ></iframe>
          </div>
          <p className="mt-4 text-sm text-[#434329]/70">
            Use the controls above to view the slides from our latest research
            presentation.
          </p>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-[#F6E9D9]">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-[#434329] mb-8 text-center">
            Our Contributors
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {team.map((member) => (
              <div
                key={member.name}
                className="bg-white p-6 rounded-xl shadow-lg flex flex-col items-center group hover:shadow-2xl transition"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#C45A2A] to-[#434329] flex items-center justify-center text-2xl font-bold text-white shadow mb-4">
                  {member.name.charAt(0)}
                </div>
                <div className="text-xl font-semibold text-[#434329] mb-1">
                  {member.name}
                </div>
                <div className="text-[#C45A2A] font-medium">{member.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#2B2B2B] text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center md:justify-between">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <img
                src={VedaLogo}
                alt="Veda Logo"
                className="h-10 w-10 object-contain"
              />
              <div>
                <h3 className="text-xl font-bold">Veda</h3>
                <p className="text-white/60 text-sm">Panchkarma Management</p>
              </div>
            </div>
            <div className="flex gap-4">
              <a
                href="#"
                className="hover:text-[#C45A2A] transition-colors text-sm"
              >
                Privacy Policy
              </a>
              <a
                href="#"
                className="hover:text-[#C45A2A] transition-colors text-sm"
              >
                Contact
              </a>
            </div>
            <div className="text-white/70 text-xs mt-4 md:mt-0">
              © 2025 Veda. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes floatSlow {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(3deg);
          }
        }
        @keyframes floatReverse {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(15px) rotate(-2deg);
          }
        }
      `}</style>
    </div>
  );
};

export default AboutUs;
