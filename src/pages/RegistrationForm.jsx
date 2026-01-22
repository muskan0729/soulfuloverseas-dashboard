import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../images/logo.png";
import paymentGatewayBg from "../images/login-background.jpg";
import { usePost } from "../hooks/usePost";
import { useToast } from "../contexts/ToastContext";

// Simple SVG icons
const Icons = {
  Lock: () => (
    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  ),
  CheckCircle: () => (
    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Clock: () => (
    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Mail: () => (
    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  Smartphone: () => (
    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  ),
  User: () => (
    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  ArrowRight: () => (
    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
  ),
  Shield: () => (
    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  Zap: () => (
    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  )
};

function OtpInput({ otpValue, setOtpValue, verifying, otpExpired, onVerify }) {
  const inputsRef = useRef([]);
  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setOtpValue(pasted);
      inputsRef.current[5]?.focus();
    }
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 w-full"
    >
      <div className="flex justify-center gap-1.5 sm:gap-2 md:gap-3 w-full sm:w-auto">
        {Array(6).fill("").map((_, idx) => (
          <motion.input
            key={idx}
            ref={(el) => (inputsRef.current[idx] = el)}
            type="text"
            maxLength={1}
            inputMode="numeric"
            value={otpValue[idx] || ""}
            onPaste={handlePaste}
            whileFocus={{ scale: 1.05, y: -2 }}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              const newOtp = otpValue.split("");
              newOtp[idx] = val;
              setOtpValue(newOtp.join(""));
              if (idx < 5 && val) inputsRef.current[idx + 1]?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !otpValue[idx] && idx > 0) {
                inputsRef.current[idx - 1]?.focus();
              }
            }}
            className="w-10 h-12 sm:w-11 sm:h-12 md:w-12 md:h-14 text-center text-lg sm:text-xl font-semibold border-2 rounded-lg bg-white/90 backdrop-blur-sm border-gray-300 focus:border-[#FFB347] focus:ring-2 focus:ring-[#FFB347]/20 disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-200 ease-out shadow-sm"
          />
        ))}
      </div>
      <motion.button
        type="button"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        disabled={verifying || otpValue.length < 6 || otpExpired}
        onClick={onVerify}
        className={`mt-2 sm:mt-0 px-4 py-2.5 sm:px-5 sm:py-3 rounded-lg text-sm font-semibold text-[#4a2f1b] transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap min-w-[100px] sm:min-w-[110px] ${verifying ? "bg-gray-400 cursor-wait" : "bg-gradient-to-r from-[#FFB347] to-[#FFCC33] hover:shadow-lg hover:shadow-amber-200"}`}
      >
        {verifying ? (
          <span className="flex items-center justify-center gap-2">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-[#4a2f1b]/30 border-t-[#4a2f1b] rounded-full"
            />
            Verifying...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-1.5 sm:gap-2">
            <Icons.CheckCircle />
            Verify
          </span>
        )}
      </motion.button>
    </motion.div>
  );
}

function FeatureItem({ icon, title, desc, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      whileHover={{ scale: 1.05, y: -5 }}
      className="flex items-center gap-3 p-4 bg-white/30 backdrop-blur-sm rounded-xl shadow-md hover:shadow-lg transition-shadow"
    >
      <div className="flex-shrink-0 p-2 bg-[#FFB347]/20 rounded-lg text-[#FF9500]">
        {icon}
      </div>
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-sm text-[#4a2f1b]/70">{desc}</p>
      </div>
    </motion.div>
  );
}

export default function RegistrationForm() {
  const navigate = useNavigate();
  const toast = useToast();
  const OTP_EXPIRY_SECONDS = 30;
  const [formData, setFormData] = useState({ fullName: "", email: "", mobile: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({ fullName: false, email: false, mobile: false });
  const [otpSent, setOtpSent] = useState({ email: false, mobile: false });
  const [otp, setOtp] = useState({ email: "", mobile: "" });
  const [otpVerified, setOtpVerified] = useState({ email: false, mobile: false });
  const [otpTimer, setOtpTimer] = useState({ email: 0, mobile: 0 });
  const [attemptedSendOtp, setAttemptedSendOtp] = useState({ email: false, mobile: false });
  const [attemptedRegister, setAttemptedRegister] = useState(false);
  const [sendingOtpEmail, setSendingOtpEmail] = useState(false);
  const [sendingOtpMobile, setSendingOtpMobile] = useState(false);
  const timerRefs = useRef({ email: null, mobile: null });
  const nameRegex = /^[A-Za-z ]+$/;
  const mobileRegex = /^[1-9]\d{9}$/;
  const otpRegex = /^\d{6}$/;
  const { execute: sendOtpApi } = usePost("/otp/send");
  const { execute: verifyOtpApi, loading: verifyingOtp } = usePost("/otp/verify");
  const { execute: registerUser, loading: registering } = usePost("/register");
  useEffect(() => () => Object.values(timerRefs.current).forEach(t => t && clearInterval(t)), []);
  const startOtpTimer = (type) => {
    if (timerRefs.current[type]) clearInterval(timerRefs.current[type]);
    setOtpTimer(prev => ({ ...prev, [type]: OTP_EXPIRY_SECONDS }));
    timerRefs.current[type] = setInterval(() => {
      setOtpTimer(prev => {
        if (prev[type] <= 1) {
          clearInterval(timerRefs.current[type]);
          timerRefs.current[type] = null;
          toast.error(`${type.toUpperCase()} OTP expired. Please resend.`);
          setOtp(prev => ({ ...prev, [type]: "" }));
          setOtpSent(prev => ({ ...prev, [type]: false }));
          return { ...prev, [type]: 0 };
        }
        return { ...prev, [type]: prev[type] - 1 };
      });
    }, 1000);
  };
  // Validation helpers
  const validateFullName = (val) => {
    const t = val.trim();
    if (!t) return "Full Name is required";
    if (t.length < 3) return "Full Name must be at least 3 characters";
    if (t.length > 255) return "Full Name cannot exceed 255 characters";
    if (!nameRegex.test(t)) return "Only alphabets and spaces allowed";
    return "";
  };
  const validateEmail = (val) => {
    const t = val.trim();
    if (!t) return "Email is required";
    if (t.length > 100) return "Email cannot exceed 100 characters";
    const atCount = (t.match(/@/g) || []).length;
    if (atCount !== 1) return "Email must contain exactly one '@'";
    const [local, domain] = t.split("@");
    if (!local) return "Email must have characters before '@'";
    if (!domain) return "Email must have domain after '@'";
    if (!domain.includes(".")) return "Domain must contain a '.'";
    return "";
  };
  const validateMobile = (val) => {
    const t = val.trim();
    if (!t) return "Mobile number is required";
    if (!mobileRegex.test(t)) return "Mobile must start with 1–9 and be 10 digits";
    return "";
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    let v = value;
    if (name === "fullName") v = value.replace(/[^A-Za-z ]/g, "").replace(/\s+/g, " ");
    if (name === "email") v = value.trim().toLowerCase();
    if (name === "mobile") v = value.replace(/\D/g, "").slice(0, 10);
    setFormData(prev => ({ ...prev, [name]: v }));
    if (name === "email" && touched.email) setErrors(prev => ({ ...prev, email: validateEmail(v) }));
    if (name === "mobile" && touched.mobile) setErrors(prev => ({ ...prev, mobile: validateMobile(v) }));
  };
  const sendOtp = async (type) => {
    const err = type === "email" ? validateEmail(formData.email) : validateMobile(formData.mobile);
    if (err) return toast.error(err) && setErrors(prev => ({ ...prev, [type]: err }));
    try {
      if (type === "email") setSendingOtpEmail(true);
      else setSendingOtpMobile(true);
      toast.info("Sending OTP...");
      const res = await sendOtpApi({ type, identifier: formData[type] });
      if (res?.otp) setOtp(prev => ({ ...prev, [type]: res.otp }));
      setOtpVerified(prev => ({ ...prev, [type]: false }));
      setOtpSent(prev => ({ ...prev, [type]: true }));
      startOtpTimer(type);
      toast.success("OTP sent successfully");
    } catch (err) {
      toast.error(err?.message || "Failed to send OTP");
    } finally {
      if (type === "email") setSendingOtpEmail(false);
      else setSendingOtpMobile(false);
    }
    setAttemptedSendOtp(prev => ({ ...prev, [type]: true }));
  };
  const verifyOtp = async (type) => {
    if (otpTimer[type] === 0) return toast.error("OTP expired. Please resend.");
    if (!otpRegex.test(otp[type])) return toast.error("OTP must be exactly 6 digits");
    try {
      toast.info("Verifying OTP...");
      await verifyOtpApi({ type, identifier: formData[type], otp: otp[type] });
      if (timerRefs.current[type]) clearInterval(timerRefs.current[type]);
      setOtpVerified(prev => ({ ...prev, [type]: true }));
      setOtpTimer(prev => ({ ...prev, [type]: 0 }));
      toast.success(`${type.toUpperCase()} verified successfully`);
    } catch {
      toast.error("Invalid or expired OTP");
    }
  };
  const isFormValid = !validateFullName(formData.fullName) && !validateEmail(formData.email) && !validateMobile(formData.mobile) && otpVerified.email && otpVerified.mobile;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setAttemptedRegister(true);
    const validationErrors = {
      fullName: validateFullName(formData.fullName),
      email: validateEmail(formData.email),
      mobile: validateMobile(formData.mobile),
    };
    setErrors(validationErrors);
    if (!otpVerified.email || !otpVerified.mobile) return toast.error("Please verify both Email and Mobile OTPs before registering");
    if (Object.values(validationErrors).some(err => err)) return;
    try {
      const res = await registerUser({ name: formData.fullName, email: formData.email, mobile_no: formData.mobile });
      if (res?.status === "success") {
        localStorage.setItem("merchantId", res.id);
        toast.success("Registration successful 🎉");
        navigate("/merchant-form", { state: { ...formData } });
      } else toast.error(res?.message || "Registration failed. Please try again.");
    } catch (err) {
      toast.error(err?.message || "An error occurred while registering.");
    }
  };
  return (
    <section className="h-screen w-full flex items-center justify-center px-3 xs:px-4 sm:px-6 py-4 sm:py-6 md:py-8 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-no-repeat bg-center bg-cover bg-fixed" style={{ backgroundImage: `url(${paymentGatewayBg})` }} />
        <div className="absolute inset-0 bg-gradient-to-br from-[#ffe3bf] to-[#ffd8a8] opacity-50" />
        <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 md:w-72 md:h-72 bg-[#FFB347]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 sm:w-64 sm:h-64 md:w-72 md:h-72 bg-[#FF9500]/10 rounded-full blur-3xl" />
      </div>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="relative w-full max-w-5xl lg:max-w-6xl bg-white/90 backdrop-blur-xl shadow-xl sm:shadow-2xl border-2 border-amber-400/60 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 min-h-[80vh] lg:min-h-[90vh]"
      >
        {/* LEFT PANEL - Brand & Features */}
        <div className="hidden lg:flex flex-col justify-start p-8 lg:p-10 xl:p-12 bg-gradient-to-br from-[#FFE3BF] via-[#FFD8A8] to-[#FFCC80] text-[#4a2f1b] relative">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold mb-2">Welcome!</h1>
            <p className="text-xl lg:text-2xl font-semibold text-[#FF6B00]">Start selling online</p>
            <div className="mt-8 space-y-6">
              <FeatureItem delay={0.2} icon={<Icons.Zap />} title="Fast Onboarding" desc="Get started in just 3 steps" />
              <FeatureItem delay={0.3} icon={<Icons.Shield />} title="Secure Payments" desc="Bank-level encryption for all transactions" />
              <FeatureItem delay={0.4} icon={<Icons.CheckCircle />} title="Real-time Analytics" desc="Track sales and growth instantly" />
            </div>
          </motion.div>
        </div>
        {/* RIGHT PANEL - Registration Form */}
        <div className="p-4 xs:p-5 sm:p-6 md:p-8 lg:p-10 xl:p-12 flex flex-col items-center border-l-2 border-amber-400/20 lg:border-l">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center mb-6"
          >
            <img src={logo} alt="Softful Logo" className="w-28 sm:w-32 mb-4" />
            <h1 className="text-xl sm:text-2xl font-bold text-[#4a2f1b] mb-2">Create your account</h1>
          </motion.div>
          <form onSubmit={handleSubmit} className="w-full space-y-6 sm:space-y-7 md:space-y-8">
            {/* Full Name */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="relative group"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                <Icons.User />
                <label className="text-xs sm:text-sm font-semibold text-gray-700">Full Name</label>
              </div>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                onBlur={() => {
                  setTouched(prev => ({ ...prev, fullName: true }));
                  setErrors(prev => ({ ...prev, fullName: validateFullName(formData.fullName) }));
                }}
                placeholder="Enter your full name"
                className={`w-full px-4 py-3 sm:px-5 sm:py-4 text-sm sm:text-base rounded-xl border-2 bg-white/50 backdrop-blur-sm ${errors.fullName ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200" : "border-gray-200 focus:border-[#FFB347] focus:ring-2 focus:ring-[#FFB347]/20"} transition-all duration-200`}
              />
              {errors.fullName && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1 text-xs sm:text-sm text-red-500 flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                  {errors.fullName}
                </motion.p>
              )}
            </motion.div>
            {/* Email Section */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-3 sm:space-y-4"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                <Icons.Mail />
                <label className="text-xs sm:text-sm font-semibold text-gray-700">Email Address</label>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={() => {
                      setTouched(prev => ({ ...prev, email: true }));
                      setErrors(prev => ({ ...prev, email: validateEmail(formData.email) }));
                    }}
                    placeholder="you@example.com"
                    disabled={sendingOtpEmail || otpSent.email || otpVerified.email}
                    className={`w-full px-4 py-3 sm:px-5 sm:py-4 text-sm sm:text-base rounded-xl border-2 bg-white/50 backdrop-blur-sm ${errors.email ? "border-red-300" : "border-gray-200 focus:border-[#FFB347] focus:ring-2 focus:ring-[#FFB347]/20"} transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs sm:text-sm text-red-500 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                      {errors.email}
                    </p>
                  )}
                </div>
                {!otpVerified.email ? (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => sendOtp("email")}
                    disabled={sendingOtpEmail || !!validateEmail(formData.email) || !formData.email.trim()}
                    className={`px-4 py-3 sm:px-5 sm:py-4 rounded-xl text-xs sm:text-sm font-semibold text-[#4a2f1b] transition-all min-w-[100px] sm:min-w-[110px] md:min-w-[120px] ${sendingOtpEmail ? "bg-gray-100 text-gray-400 cursor-wait" : "bg-gradient-to-r from-[#FFB347] to-[#FFCC33] hover:shadow-lg hover:shadow-amber-200"} disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {sendingOtpEmail ? (
                      <span className="flex items-center justify-center gap-1.5 sm:gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-[#4a2f1b]/30 border-t-[#4a2f1b] rounded-full"
                        />
                        Sending...
                      </span>
                    ) : otpSent.email ? (
                      <span className="flex items-center justify-center gap-1.5 sm:gap-2">
                        <Icons.Clock />
                        Resend OTP
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-1.5 sm:gap-2">
                        <Icons.Mail />
                        Send OTP
                      </span>
                    )}
                  </motion.button>
                ) : (
                  <div className="flex items-center justify-center px-3 py-3 sm:px-4 sm:py-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 min-w-[100px] sm:min-w-[110px] md:min-w-[120px]">
                    <span className="flex items-center gap-1.5 sm:gap-2 text-green-700 text-xs sm:text-sm font-semibold">
                      <Icons.CheckCircle />
                      Verified
                    </span>
                  </div>
                )}
              </div>
              <AnimatePresence>
                {otpSent.email && !otpVerified.email && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3 sm:space-y-4"
                  >
                    <OtpInput
                      otpValue={otp.email}
                      setOtpValue={(val) => setOtp(prev => ({ ...prev, email: val }))}
                      verifying={verifyingOtp}
                      otpExpired={otpTimer.email === 0}
                      onVerify={() => verifyOtp("email")}
                    />
                    {otpTimer.email > 0 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-600"
                      >
                        <Icons.Clock />
                        <span>OTP expires in </span>
                        <span className="font-mono font-bold text-[#FF9500]">
                          0:{otpTimer.email.toString().padStart(2, "0")}
                        </span>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            {/* Mobile Section */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-3 sm:space-y-4"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                <Icons.Smartphone />
                <label className="text-xs sm:text-sm font-semibold text-gray-700">Mobile Number</label>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <input
                    type="tel"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleChange}
                    onBlur={() => {
                      setTouched(prev => ({ ...prev, mobile: true }));
                      setErrors(prev => ({ ...prev, mobile: validateMobile(formData.mobile) }));
                    }}
                    placeholder="Enter 10-digit mobile number"
                    disabled={!otpVerified.email || sendingOtpMobile || otpSent.mobile || otpVerified.mobile}
                    className={`w-full px-4 py-3 sm:px-5 sm:py-4 text-sm sm:text-base rounded-xl border-2 bg-white/50 backdrop-blur-sm ${errors.mobile ? "border-red-300" : "border-gray-200 focus:border-[#FFB347] focus:ring-2 focus:ring-[#FFB347]/20"} transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed`}
                  />
                  {errors.mobile && (
                    <p className="mt-1 text-xs sm:text-sm text-red-500 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                      {errors.mobile}
                    </p>
                  )}
                </div>
                {!otpVerified.mobile ? (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => sendOtp("mobile")}
                    disabled={!otpVerified.email || sendingOtpMobile || formData.mobile.length !== 10 || !!validateMobile(formData.mobile)}
                    className={`px-4 py-3 sm:px-5 sm:py-4 rounded-xl text-xs sm:text-sm font-semibold text-[#4a2f1b] transition-all min-w-[100px] sm:min-w-[110px] md:min-w-[120px] ${formData.mobile.length === 10 && otpVerified.email ? "bg-gradient-to-r from-[#FFB347] to-[#FFCC33] hover:shadow-lg hover:shadow-amber-200" : "bg-gray-100 text-gray-400"} disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {sendingOtpMobile ? (
                      <span className="flex items-center justify-center gap-1.5 sm:gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-[#4a2f1b]/30 border-t-[#4a2f1b] rounded-full"
                        />
                        Sending...
                      </span>
                    ) : otpSent.mobile ? (
                      <span className="flex items-center justify-center gap-1.5 sm:gap-2">
                        <Icons.Clock />
                        Resend OTP
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-1.5 sm:gap-2">
                        <Icons.Smartphone />
                        Send OTP
                      </span>
                    )}
                  </motion.button>
                ) : (
                  <div className="flex items-center justify-center px-3 py-3 sm:px-4 sm:py-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 min-w-[100px] sm:min-w-[110px] md:min-w-[120px]">
                    <span className="flex items-center gap-1.5 sm:gap-2 text-green-700 text-xs sm:text-sm font-semibold">
                      <Icons.CheckCircle />
                      Verified
                    </span>
                  </div>
                )}
              </div>
              <AnimatePresence>
                {otpSent.mobile && !otpVerified.mobile && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3 sm:space-y-4"
                  >
                    <OtpInput
                      otpValue={otp.mobile}
                      setOtpValue={(val) => setOtp(prev => ({ ...prev, mobile: val }))}
                      verifying={verifyingOtp}
                      otpExpired={otpTimer.mobile === 0}
                      onVerify={() => verifyOtp("mobile")}
                    />
                    {otpTimer.mobile > 0 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-600"
                      >
                        <Icons.Clock />
                        <span>OTP expires in </span>
                        <span className="font-mono font-bold text-[#FF9500]">
                          0:{otpTimer.mobile.toString().padStart(2, "0")}
                        </span>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            {/* Register Button */}
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={registering || !isFormValid}
              className={`w-full px-6 py-4 sm:px-8 sm:py-5 rounded-xl font-bold text-base sm:text-lg text-[#4a2f1b] transition-all duration-300 ${registering ? "bg-gray-100 text-gray-400 cursor-wait" : "bg-gradient-to-r from-[#FFB347] via-[#FFCC33] to-[#FF9500] hover:shadow-xl hover:shadow-amber-300"} ${!isFormValid ? "opacity-50 cursor-not-allowed" : "shadow-lg"}`}
            >
              {registering ? (
                <span className="flex items-center justify-center gap-2 sm:gap-3">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 sm:w-6 sm:h-6 border-3 border-[#4a2f1b]/30 border-t-[#4a2f1b] rounded-full"
                  />
                  Registering...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2 sm:gap-3">
                  Create your account
                  <Icons.ArrowRight />
                </span>
              )}
            </motion.button>
            <p className="text-center text-xs sm:text-sm text-gray-600 mt-4 sm:mt-6">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/")}
                className="text-[#FF9500] font-bold hover:text-[#FF6B00] underline transition"
              >
                Sign in
              </button>
            </p>
          </form>
        </div>
      </motion.div>
    </section>
  );
}