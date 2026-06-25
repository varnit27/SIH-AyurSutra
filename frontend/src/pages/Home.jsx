import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import MeditationSvg from "../assets/Meditation.svg";
import VedaLogo from "../assets/Veda Logo.svg";

const Home = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#F6E9D9] relative overflow-hidden">
      {/* Floating Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Large organic shape - top left */}
        <div
          className="absolute opacity-8 blur-3xl"
          style={{
            top: "10%",
            left: "-10%",
            width: "500px",
            height: "600px",
            background: "linear-gradient(135deg, #C45A2A 0%, transparent 70%)",
            borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%",
            animation: "floatSlow 25s ease-in-out infinite",
          }}
        />

        {/* Large organic shape - bottom right */}
        <div
          className="absolute opacity-6 blur-2xl"
          style={{
            bottom: "5%",
            right: "-5%",
            width: "400px",
            height: "500px",
            background: "linear-gradient(-45deg, #434329 0%, transparent 60%)",
            borderRadius: "40% 60% 70% 30% / 40% 70% 30% 60%",
            animation: "floatReverse 30s ease-in-out infinite",
          }}
        />

        {/* Decorative floating dots */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 8 + 4}px`,
              height: `${Math.random() * 8 + 4}px`,
              backgroundColor:
                i % 3 === 0 ? "#C45A2A" : i % 3 === 1 ? "#434329" : "#8B4513",
              animation: `floatDot ${
                8 + Math.random() * 12
              }s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Enhanced Navbar with Veda Logo */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl shadow-2xl py-3"
            : "bg-white/90 backdrop-blur-md py-4 shadow-lg"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo with Veda Logo.svg */}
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

            {/* Enhanced Navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              <button
                onClick={() => scrollToSection("hero")}
                className="relative px-4 py-2 text-[#C45A2A] font-semibold "
              >
                Home
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-[#C45A2A] to-[#434329] group-hover:w-full transition-all duration-300"></span>
                <span className="absolute inset-0 rounded-lg bg-[#C45A2A]/10 opacity-0 group-hover:opacity-100 transition-all duration-300 -z-10"></span>
              </button>

              <Link
                to="/about"
                className="relative px-4 py-2 text-[#434329] hover:text-[#C45A2A] font-semibold transition-all duration-300 group"
              >
                About Us
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-[#C45A2A] to-[#434329] group-hover:w-full transition-all duration-300"></span>
                <span className="absolute inset-0 rounded-lg bg-[#C45A2A]/10 opacity-0 group-hover:opacity-100 transition-all duration-300 -z-10"></span>
              </Link>

              <Link
                to={getDashboardRoute()}
                className="relative px-4 py-2 text-[#434329] hover:text-[#C45A2A] font-semibold transition-all duration-300 group"
              >
                Dashboard
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-[#C45A2A] to-[#434329] group-hover:w-full transition-all duration-300"></span>
                <span className="absolute inset-0 rounded-lg bg-[#C45A2A]/10 opacity-0 group-hover:opacity-100 transition-all duration-300 -z-10"></span>
              </Link>

              {/* Enhanced Login Button */}
              <Link
                to="/login"
                className="relative px-6 py-2.5 bg-gradient-to-r from-[#C45A2A] to-[#434329] text-white font-semibold rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 group overflow-hidden"
              >
                <span className="relative z-10">Login</span>
                <span className="absolute inset-0 bg-gradient-to-r from-[#D4742F] to-[#4A4A32] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
              </Link>
            </nav>

            {/* Enhanced Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-3 text-[#434329] hover:text-[#C45A2A] hover:bg-[#C45A2A]/10 rounded-lg transition-all duration-300"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>

          {/* Enhanced Mobile Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden absolute top-full left-0 right-0 bg-white/95 backdrop-blur-xl shadow-2xl border-t border-[#C45A2A]/20">
              <div className="px-4 py-6 space-y-4">
                <button
                  onClick={() => {
                    scrollToSection("hero");
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-3 text-[#434329] hover:text-[#C45A2A] hover:bg-gradient-to-r hover:from-[#C45A2A]/10 hover:to-[#434329]/10 rounded-lg font-semibold transition-all duration-300"
                >
                  Home
                </button>
                <button
                  onClick={() => {
                    scrollToSection("services");
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-3 text-[#434329] hover:text-[#C45A2A] hover:bg-gradient-to-r hover:from-[#C45A2A]/10 hover:to-[#434329]/10 rounded-lg font-semibold transition-all duration-300"
                >
                  About Us
                </button>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center px-4 py-3 bg-gradient-to-r from-[#C45A2A] to-[#434329] text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  Login
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section - Fixed Text Cutting Issues */}
      <section
        id="hero"
        className="relative min-h-screen flex items-center pt-20 pb-10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center min-h-[70vh]">
            {/* Left Content - Better Responsive Text */}
            <div className="space-y-6 lg:space-y-8 lg:pr-8 order-2 lg:order-1">
              {/* Main Heading - Fixed Breaking */}
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-[#434329]">
                  <span className="block leading-tight pb-0">Learning</span>
                  <span className="block bg-gradient-to-r from-[#C45A2A] to-[#434329] bg-clip-text text-transparent leading-tight py-0">
                    Panchkarma
                  </span>
                  <span className="block leading-tight pt-0">the easy way</span>
                </h1>
              </div>

              {/* Description - Better Responsive */}
              <div className="max-w-lg">
                <p className="text-base sm:text-lg lg:text-xl text-[#434329]/80 leading-relaxed">
                  Digital management for practitioners who want to preserve
                  ancient Ayurvedic wisdom in a modern and efficient way
                </p>
              </div>
            </div>

            {/* Right Content - Meditation Illustration with Rotating Chakra */}
            <div className="relative flex justify-center items-center lg:justify-end order-1 lg:order-2">
              <div className="relative w-full max-w-lg lg:max-w-2xl">
                {/* Large Rotating Chakra Background */}
                <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
                  <div
                    className="w-[400px] h-[400px] lg:w-[500px] lg:h-[500px] opacity-20 rounded-full"
                    style={{
                      background: `conic-gradient(from 0deg, 
                        #C45A2A 0deg, 
                        #D2691E 60deg, 
                        #434329 120deg, 
                        #8B4513 180deg, 
                        #C45A2A 240deg, 
                        #D2691E 300deg, 
                        #C45A2A 360deg)`,
                      animation: "spin 20s linear infinite",
                    }}
                  />

                  {/* Inner rotating ring */}
                  <div
                    className="absolute w-[280px] h-[280px] lg:w-[350px] lg:h-[350px] opacity-30 rounded-full border-4 border-dashed border-[#C45A2A]"
                    style={{
                      animation: "spin 15s linear infinite reverse",
                    }}
                  />

                  {/* Chakra dots */}
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-3 h-3 lg:w-4 lg:h-4 bg-[#C45A2A] rounded-full opacity-40"
                      style={{
                        top: `${50 + 35 * Math.cos((i * Math.PI) / 4)}%`,
                        left: `${50 + 35 * Math.sin((i * Math.PI) / 4)}%`,
                        animation: `pulse ${2 + i * 0.2}s ease-in-out infinite`,
                      }}
                    />
                  ))}
                </div>

                {/* Main Illustration Container */}
                <div className="relative p-4 sm:p-8 lg:p-16 flex justify-center items-center z-10">
                  {/* Meditation SVG with Fallback */}
                  <div className="relative max-w-full">
                    <img
                      src={MeditationSvg}
                      alt="Ayurvedic Meditation Illustration"
                      className="w-full h-auto drop-shadow-2xl"
                      style={{
                        maxWidth: "400px",
                        height: "auto",
                        filter:
                          "drop-shadow(0 25px 50px rgba(196, 90, 42, 0.15))",
                      }}
                      onError={(e) => {
                        console.log("SVG failed to load");
                        e.target.style.display = "none";
                        e.target.nextElementSibling.style.display = "flex";
                      }}
                    />

                    {/* Fallback illustration if SVG fails */}
                    <div className="hidden w-[350px] h-[350px] bg-gradient-to-br from-[#F6E9D9] to-[#E6D4C1] rounded-3xl shadow-2xl flex items-center justify-center text-[#434329] text-lg font-semibold text-center">
                      <div>
                        <div className="text-6xl mb-4">🧘‍♀️</div>
                        <div>
                          Meditation
                          <br />
                          Illustration
                        </div>
                      </div>
                    </div>

                    {/* Glow effect */}
                    <div
                      className="absolute inset-0 -z-10 rounded-full opacity-10"
                      style={{
                        background:
                          "radial-gradient(circle at center, #C45A2A 0%, transparent 70%)",
                        filter: "blur(30px)",
                        animation: "pulse 4s ease-in-out infinite",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - FIXED TEXT CUTTING */}
      <section id="services" className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16 lg:mb-20">
            <span className="inline-block px-6 py-2 bg-gradient-to-r from-[#C45A2A] to-[#434329] text-white rounded-full text-sm font-bold mb-8">
              Core Features
            </span>

            {/* FIXED HEADING - No More Text Cutting */}
            <div className="max-w-6xl mx-auto px-4 mb-8">
              <h2 className="font-bold text-[#434329] break-words overflow-visible">
                <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight pb-0">
                  Five Pillars of
                </span>
                <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl bg-gradient-to-r from-[#C45A2A] to-[#434329] bg-clip-text text-transparent leading-tight pt-0 pb-8">
                  Digital Healing
                </span>
              </h2>
            </div>

            <div className="max-w-4xl mx-auto px-4">
              <p className="text-base sm:text-lg lg:text-xl text-[#434329] leading-relaxed">
                Just like ancient Vamana's five actions purify the body, our
                core features purify your practice management
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                title: "Smart Scheduling",
                description:
                  "Intelligent appointment management with automated reminders and conflict resolution.",
                icon: "📅",
              },
              {
                title: "Patient Records",
                description:
                  "Comprehensive digital health records with treatment history and progress tracking.",
                icon: "📋",
              },
              {
                title: "Treatment Tracking",
                description:
                  "Monitor therapy progress with detailed notes and outcome measurements.",
                icon: "🌿",
              },
              {
                title: "Smart Notifications",
                description:
                  "Automated alerts for appointments, treatments, and follow-up care.",
                icon: "🔔",
              },
              {
                title: "Analytics Dashboard",
                description:
                  "Comprehensive insights into practice performance and patient outcomes.",
                icon: "📊",
              },
              {
                title: "Secure & Compliant",
                description:
                  "HIPAA-compliant security with encrypted data and audit trails.",
                icon: "🔒",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-[#F6E9D9] hover:bg-white p-6 sm:p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2 border border-transparent hover:border-[#C45A2A]/30 group"
              >
                <div className="text-3xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#434329] mb-4">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-[#434329]/80 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section - FIXED TEXT CUTTING */}
      <section
        id="testimonials"
        className="py-16 sm:py-20 lg:py-24 bg-[#F6E9D9]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16 lg:mb-20">
            {/* FIXED HEADING - No More Text Cutting */}
            <div className="max-w-6xl mx-auto px-4 mb-8">
              <h2 className="font-bold text-[#434329] break-words overflow-visible">
                <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight pb-0">
                  What Practitioners
                </span>
                <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl bg-gradient-to-r from-[#C45A2A] to-[#434329] bg-clip-text text-transparent leading-tight pt-0 pb-8">
                  Say About Us
                </span>
              </h2>
            </div>

            <div className="max-w-4xl mx-auto px-4">
              <p className="text-base sm:text-lg lg:text-xl text-[#434329]">
                Real stories from real practitioners transforming their
                practices
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                name: "Dr. Priya Sharma",
                role: "Senior Vamana Specialist",
                clinic: "Vedic Wellness Center, Kerala",
                quote:
                  "Veda has revolutionized our clinic operations. The way it respects traditional protocols while adding modern efficiency is remarkable.",
                rating: 5,
              },
              {
                name: "Vaidya Rajesh Kumar",
                role: "Ayurvedic Practitioner",
                clinic: "Himalayan Healing, Rishikesh",
                quote:
                  "Our patient satisfaction increased by 40% within months. The digital tracking of Vamana stages is incredibly detailed.",
                rating: 5,
              },
              {
                name: "Dr. Anjali Patel",
                role: "Clinic Director",
                clinic: "Organic Ayurveda, Mumbai",
                quote:
                  "Integration was seamless. Now we focus more on healing rather than administrative tasks. Highly recommended!",
                rating: 5,
              },
            ].map((testimonial, index) => (
              <div
                key={index}
                className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1"
              >
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-[#C45A2A] to-[#434329] rounded-full flex items-center justify-center text-white text-sm sm:text-xl font-bold mr-4">
                    {testimonial.name.split(" ")[0][0]}
                    {testimonial.name.split(" ")[1][0]}
                  </div>
                  <div>
                    <h4 className="font-bold text-[#434329] text-sm sm:text-base">
                      {testimonial.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#434329]/70">
                      {testimonial.role}
                    </p>
                    <p className="text-xs text-[#C45A2A] font-medium">
                      {testimonial.clinic}
                    </p>
                  </div>
                </div>

                <div className="flex mb-4">
                  {Array.from({ length: testimonial.rating }, (_, i) => (
                    <svg
                      key={i}
                      className="w-5 h-5 text-[#C45A2A] fill-current"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                  ))}
                </div>

                <blockquote className="text-[#434329] italic text-sm sm:text-base leading-relaxed">
                  "{testimonial.quote}"
                </blockquote>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - FIXED TEXT CUTTING */}
      <section className="py-16 sm:py-20 lg:py-24 bg-gradient-to-br from-[#434329] to-[#2B2B2B] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* FIXED CTA HEADING - No More Text Cutting */}
          <div className="max-w-5xl mx-auto px-4 mb-8">
            <h2 className="font-bold text-white break-words overflow-visible">
              <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight pb-0">
                Ready to Transform Your
              </span>
              <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl bg-gradient-to-r from-[#C45A2A] to-[#F6E9D9] bg-clip-text text-transparent leading-tight pt-0 pb-8">
                Ayurvedic Practice?
              </span>
            </h2>
          </div>

          <div className="max-w-4xl mx-auto px-4 mb-8 sm:mb-12">
            <p className="text-base sm:text-lg lg:text-2xl text-white/80 leading-relaxed">
              Join thousands of practitioners who have digitized their practice
              while maintaining the sacred traditions of Ayurveda.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#2B2B2B] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 sm:mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <img
                  src={VedaLogo}
                  alt="Veda Logo"
                  className="h-20 w-20 object-contain"
                />
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold">Veda</h3>
                  <p className="text-white/60 text-sm">Vamana Management</p>
                </div>
              </div>
              <p className="text-white/70 mb-6 max-w-md leading-relaxed text-sm sm:text-base">
                Bridging ancient Ayurvedic wisdom with modern healthcare
                technology to empower authentic healing practices worldwide.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-6 text-sm sm:text-base">
                Quick Links
              </h4>
              <ul className="space-y-3 text-white/70 text-sm sm:text-base">
                <li>
                  <button
                    onClick={() => scrollToSection("services")}
                    className="hover:text-[#C45A2A] transition-colors"
                  >
                    Features
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToSection("testimonials")}
                    className="hover:text-[#C45A2A] transition-colors"
                  >
                    Testimonials
                  </button>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="hover:text-[#C45A2A] transition-colors"
                  >
                    Get Started
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-6 text-sm sm:text-base">
                Support
              </h4>
              <ul className="space-y-3 text-white/70 text-sm sm:text-base">
                <li>
                  <a
                    href="#"
                    className="hover:text-[#C45A2A] transition-colors"
                  >
                    Help Center
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-[#C45A2A] transition-colors"
                  >
                    Contact Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-[#C45A2A] transition-colors"
                  >
                    Training
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
              <p className="text-white/60 text-xs sm:text-sm">
                © 2025 Veda. All rights reserved. Built with reverence for
                Ayurvedic traditions.
              </p>
              <div className="flex gap-4 sm:gap-6 text-xs sm:text-sm text-white/60">
                <a href="#" className="hover:text-[#C45A2A] transition-colors">
                  Privacy Policy
                </a>
                <a href="#" className="hover:text-[#C45A2A] transition-colors">
                  Terms of Service
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* CSS Animations */}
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

        @keyframes floatDot {
          0%,
          100% {
            transform: translateY(0px) translateX(0px);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-15px) translateX(8px);
            opacity: 0.6;
          }
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.4;
          }
          50% {
            transform: scale(1.2);
            opacity: 0.8;
          }
        }

        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
        }

        ::-webkit-scrollbar-track {
          background: #f6e9d9;
        }

        ::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #c45a2a, #434329);
          border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #d4742f, #4a4a32);
        }
      `}</style>
    </div>
  );
};

export default Home;