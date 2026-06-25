import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import VedaLogo from "../assets/Veda Logo.svg";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const Register = () => {
  const [userType, setUserType] = useState("patient"); // "patient" | "practitioner"
  const [step, setStep] = useState(1); // 1 | 2
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    phone_no: "",
    password: "",
    dob: "",
    gender: "",
    // patient
    blood_group: "",
    emergency_contact_phone: "",
    medical_history: "",
    // practitioner
    specialization: "",
    license_no: "",
    qualification: "",
    clinic_name: "", // will map to clinic_address server-side
    experience_years: "",
    consultation_fee: "",
  });

  const navigate = useNavigate();

  // Age derived from dob
  const age = useMemo(() => {
    if (!formData.dob) return "";
    const birthDate = new Date(formData.dob);
    if (Number.isNaN(birthDate.getTime())) return "";
    const today = new Date();
    let yrs = today.getFullYear() - birthDate.getFullYear();
    const mdiff = today.getMonth() - birthDate.getMonth();
    if (mdiff < 0 || (mdiff === 0 && today.getDate() < birthDate.getDate())) yrs--;
    return yrs >= 0 ? String(yrs) : "";
  }, [formData.dob]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  // Step gating
  const canGoNext =
    formData.fullname &&
    formData.email &&
    formData.phone_no &&
    formData.password;

  const canSubmit =
    formData.dob &&
    formData.gender &&
    (userType === "patient"
      ? formData.blood_group && formData.emergency_contact_phone
      : formData.specialization &&
        formData.license_no &&
        formData.qualification &&
        formData.clinic_name);

  const nextStep = () => {
    if (step === 1 && !canGoNext) return;
    setStep(2);
  };

  const prevStep = () => setStep(1);

  // Build payload exactly as backend expects
  const buildPayload = () => {
    const base = {
      username: formData.fullname,       // backend expects username
      email: formData.email,
      password: formData.password,
      phoneno: formData.phone_no,        // backend expects phoneno
      dob: formData.dob,                 // YYYY-MM-DD
      gender: formData.gender,
      role: userType === "practitioner" ? "practitioner" : "patient",
    };

    if (userType === "patient") {
      return {
        ...base,
        blood_group: formData.blood_group,
        emergency_contact_phone: formData.emergency_contact_phone,
        medical_history: formData.medical_history || "",
      };
    }

    // practitioner
    return {
      ...base,
      specialization: formData.specialization,
      experience_years: formData.experience_years
        ? Number(formData.experience_years)
        : null,
      license_no: formData.license_no,
      qualification: formData.qualification,
      clinic_address: formData.clinic_name, // mapping UI -> backend
      consultation_fee: formData.consultation_fee
        ? Number(formData.consultation_fee)
        : null,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) {
      setServerError("Please fill all required fields.");
      return;
    }
    setServerError("");
    setIsLoading(true);

    const payload = buildPayload();

    try {
      const res = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // credentials: "include", // enable if using cookies/session
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);

      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      console.error("Register error:", err);
      setServerError(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F6E9D9] flex items-center justify-center py-6 overflow-hidden">
      {/* Background visuals (same aesthetic) */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute opacity-20"
          style={{
            top: "5%", left: "-30%", width: "160%", height: "400px",
            background: "linear-gradient(45deg, #C45A2A 0%, transparent 70%)",
            borderRadius: "50%", animation: "floatWave1 18s ease-in-out infinite",
            transform: "rotate(-15deg)",
          }}
        />
        <div
          className="absolute opacity-15"
          style={{
            top: "20%", right: "-40%", width: "180%", height: "350px",
            background: "linear-gradient(-45deg, #434329 0%, transparent 60%)",
            borderRadius: "50%", animation: "floatWave2 22s ease-in-out infinite",
            transform: "rotate(20deg)",
          }}
        />
        <div
          className="absolute opacity-12"
          style={{
            bottom: "15%", left: "-25%", width: "140%", height: "300px",
            background: "linear-gradient(60deg, #8B4513 0%, transparent 80%)",
            borderRadius: "50%", animation: "floatWave3 25s ease-in-out infinite",
            transform: "rotate(-25deg)",
          }}
        />
        <div
          className="absolute opacity-18"
          style={{
            bottom: "30%", right: "-35%", width: "200%", height: "280px",
            background: "linear-gradient(-30deg, #228B22 0%, transparent 50%)",
            borderRadius: "50%", animation: "floatWave4 20s ease-in-out infinite",
            transform: "rotate(35deg)",
          }}
        />
        {/* Decorative icons etc. can be copied as in your original */}
      </div>

      {/* Form Card */}
      <div
        className="relative w-1/2 min-w-[600px] bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden z-10"
        style={{ minHeight: "700px" }}
      >
        <div className="p-8 flex flex-col justify-between" style={{ minHeight: "700px" }}>
          {/* Header */}
          <div className="flex-shrink-0">
            <div className="mb-6 flex justify-center">
              <img src={VedaLogo} alt="Veda Logo" className="w-32 h-32 object-contain" />
            </div>

            <h1 className="mb-4 text-center text-5xl font-bold text-[#434329]">
              Join Our Platform!
            </h1>
            <p className="mb-6 text-center text-lg text-gray-600">
              {userType === "patient" ? "Start your wellness journey with us" : "Become a certified practitioner"}
            </p>

            {/* Toggle */}
            <div className="mb-6 flex mx-auto max-w-sm rounded-2xl bg-gray-100 p-1">
              <button
                onClick={() => { setUserType("patient"); setStep(1); }}
                className={`flex-1 py-3 px-4 rounded-xl font-semibold text-base transition-all duration-200 ${
                  userType === "patient" ? "bg-[#C45A2A] text-white shadow-md" : "text-gray-500 hover:text-[#C45A2A]"
                }`}
              >
                Patient
              </button>
              <button
                onClick={() => { setUserType("practitioner"); setStep(1); }}
                className={`flex-1 py-3 px-4 rounded-xl font-semibold text-base transition-all duration-200 ${
                  userType === "practitioner" ? "bg-[#434329] text-white shadow-md" : "text-gray-500 hover:text-[#434329]"
                }`}
              >
                Practitioner
              </button>
            </div>

            {/* Progress */}
            <div className="mb-6 flex items-center justify-center">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step >= 1 ? "bg-[#434329] text-white shadow-md" : "bg-gray-200 text-gray-500"}`}>
                  1
                </div>
                <div className={`w-20 h-1 rounded-full transition-all ${step >= 2 ? "bg-[#434329]" : "bg-gray-200"}`} />
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step >= 2 ? "bg-[#434329] text-white shadow-md" : "bg-gray-200 text-gray-500"}`}>
                  2
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="flex-grow">
            <form onSubmit={handleSubmit}>
              <div className="min-h-[280px]">
                {step === 1 && (
                  <div className="space-y-4">
                    <input
                      type="text"
                      name="fullname"
                      placeholder="Full Name *"
                      value={formData.fullname}
                      onChange={handleInputChange}
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                      required
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="Email Address *"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                      required
                    />
                    <input
                      type="tel"
                      name="phone_no"
                      placeholder="Phone Number *"
                      value={formData.phone_no}
                      onChange={handleInputChange}
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                      required
                    />
                    <input
                      type="password"
                      name="password"
                      placeholder="Create Password *"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                      required
                    />
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col">
                        <label htmlFor="dob" className="text-sm font-semibold text-[#434329] mb-2">
                          Date of Birth *
                        </label>
                        <input
                          id="dob"
                          type="date"
                          name="dob"
                          value={formData.dob}
                          onChange={handleInputChange}
                          className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                          required
                        />
                      </div>
                      <div className="flex flex-col">
                        <label htmlFor="age" className="text-sm font-semibold text-[#434329] mb-2">
                          Age
                        </label>
                        <input
                          id="age"
                          type="text"
                          value={age}
                          readOnly
                          className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 bg-gray-50 text-base"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="gender" className="text-sm font-semibold text-[#434329] mb-2">
                        Gender *
                      </label>
                      <select
                        id="gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                        required
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    {userType === "patient" ? (
                      <>
                        <div className="flex flex-col">
                          <label htmlFor="blood_group" className="text-sm font-semibold text-[#434329] mb-2">
                            Blood Group *
                          </label>
                          <select
                            id="blood_group"
                            name="blood_group"
                            value={formData.blood_group}
                            onChange={handleInputChange}
                            className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                            required
                          >
                            <option value="">Select Blood Group</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                          </select>
                        </div>

                        <input
                          type="tel"
                          name="emergency_contact_phone"
                          placeholder="Emergency Contact Phone *"
                          value={formData.emergency_contact_phone}
                          onChange={handleInputChange}
                          className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                          required
                        />

                        {/* Optional patient extras */}
                        

                        <textarea
                          name="medical_history"
                          placeholder="Medical History (optional)"
                          value={formData.medical_history}
                          onChange={handleInputChange}
                          rows={3}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                        />
                      </>
                    ) : (
                      <>
                        <input
                          type="text"
                          name="specialization"
                          placeholder="Specialization *"
                          value={formData.specialization}
                          onChange={handleInputChange}
                          className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                          required
                        />
                        <input
                          type="text"
                          name="license_no"
                          placeholder="Medical License Number *"
                          value={formData.license_no}
                          onChange={handleInputChange}
                          className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                          required
                        />
                        <input
                          type="text"
                          name="qualification"
                          placeholder="Qualification *"
                          value={formData.qualification}
                          onChange={handleInputChange}
                          className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                          required
                        />
                        <input
                          type="text"
                          name="clinic_name"
                          placeholder="Clinic Name *"
                          value={formData.clinic_name}
                          onChange={handleInputChange}
                          className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                          required
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <input
                            type="number"
                            name="experience_years"
                            placeholder="Experience (years) - optional"
                            value={formData.experience_years}
                            onChange={handleInputChange}
                            className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                            min="0"
                          />
                          <input
                            type="number"
                            name="consultation_fee"
                            placeholder="Consultation Fee - optional"
                            value={formData.consultation_fee}
                            onChange={handleInputChange}
                            className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
                            min="0"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Errors */}
              {serverError && (
                <div className="mt-4 text-red-600 font-medium">{serverError}</div>
              )}

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                {step === 1 ? (
                  <div />
                ) : (
                  <button
                    type="button"
                    onClick={prevStep}
                    className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-200"
                  >
                    ← Back
                  </button>
                )}

                {step === 1 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    disabled={!canGoNext}
                    className="bg-[#C45A2A] hover:bg-[#a54e25] disabled:bg-[#c45a2a7a] text-white font-semibold py-3 px-8 rounded-xl transition-all duration-200 hover:scale-105 disabled:cursor-not-allowed"
                  >
                    Next Step →
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isLoading || !canSubmit}
                    className={`font-semibold py-3 px-8 rounded-xl transition-all duration-200 hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg ${
                      userType === "patient"
                        ? "bg-[#C45A2A] hover:bg-[#a54e25] text-white"
                        : "bg-[#434329] hover:bg-[#35331f] text-white"
                    }`}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Creating Account...
                      </span>
                    ) : (
                      "Create Account"
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 text-center mt-6">
            <p className="text-gray-600">
              Already have an account?{" "}
              <Link to="/login" className="text-[#C45A2A] hover:text-[#a54e25] font-semibold hover:underline transition-colors">
                Sign In Here
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Animations – reuse your keyframes */}
      <style jsx>{`
        @keyframes floatWave1 { 0%,100%{transform:translateY(0) rotate(-15deg) scale(1)} 50%{transform:translateY(-50px) rotate(-10deg) scale(1.05)} }
        @keyframes floatWave2 { 0%,100%{transform:translateY(0) rotate(20deg) scale(1)} 50%{transform:translateY(40px) rotate(25deg) scale(1.08)} }
        @keyframes floatWave3 { 0%,100%{transform:translateY(0) rotate(-25deg) scale(1)} 50%{transform:translateY(-30px) rotate(-20deg) scale(1.03)} }
        @keyframes floatWave4 { 0%,100%{transform:translateY(0) rotate(35deg) scale(1)} 50%{transform:translateY(45px) rotate(40deg) scale(1.06)} }
      `}</style>
    </div>
  );
};

export default Register;
