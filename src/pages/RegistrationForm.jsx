import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../images/logo.png";
import paymentGatewayBg from "../images/login-background.jpg";
import { usePost } from "../hooks/usePost";
import { useToast } from "../contexts/ToastContext";

// Reusable OTP Input component
function OtpInput({ otpValue, setOtpValue, verifying, otpExpired, onVerify }) {
  return (
    <div className="flex justify-center gap-2 mb-5">
      {Array(6)
        .fill("")
        .map((_, idx) => (
          <input
            key={idx}
            type="text"
            maxLength={1}
            inputMode="numeric"
            className="w-11 h-11 sm:w-12 sm:h-12 text-center text-lg border rounded-md focus:border-[#615141] focus:ring-1 focus:ring-[#615141]"
            value={otpValue[idx] || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              const newOtp = otpValue.split("");
              newOtp[idx] = val;
              setOtpValue(newOtp.join(""));
              if (idx < 5 && val) e.target.nextSibling?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace") {
                if (!otpValue[idx] && idx > 0) e.target.previousSibling?.focus();
                const newOtp = otpValue.split("");
                if (newOtp[idx]) newOtp[idx] = "";
                setOtpValue(newOtp.join(""));
              }
            }}
          />
        ))}

      <button
        type="button"
        disabled={verifying || otpValue.length < 6 || otpExpired}
        onClick={onVerify}
        className={`ml-2 px-3 py-1 rounded text-white transition disabled:opacity-70 disabled:cursor-not-allowed ${verifying ? "bg-gray-400 cursor-wait" : "bg-[#615141] hover:bg-[#ac7069]"
          }`}
      >
        {verifying ? "Verifying..." : "Verify"}
      </button>
    </div>
  );
}

export default function RegistrationForm() {
  const navigate = useNavigate();
  const toast = useToast();

  const OTP_EXPIRY_SECONDS = 300; // 5 minutes

  const [otpTimer, setOtpTimer] = useState({
    email: 0,
    mobile: 0,
  });

  const timerRefs = useRef({
    email: null,
    mobile: null,
  });


  const [formData, setFormData] = useState({ fullName: "", email: "", mobile: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({ fullName: false, email: false, mobile: false });
  const [otpSent, setOtpSent] = useState({ email: false, mobile: false });
  const [otp, setOtp] = useState({ email: "", mobile: "" });
  const [otpVerified, setOtpVerified] = useState({ email: false, mobile: false });
  const [attemptedSendOtp, setAttemptedSendOtp] = useState({ email: false, mobile: false });
  const [attemptedRegister, setAttemptedRegister] = useState(false);

  // Regex patterns
  const nameRegex = /^[A-Za-z ]+$/;
  const mobileRegex = /^[1-9]\d{9}$/;
  const otpRegex = /^\d{6}$/;

  const { execute: sendOtpApi, loading: sendingOtp } = usePost("/otp/send");
  const { execute: verifyOtpApi, loading: verifyingOtp } = usePost("/otp/verify");
  const { execute: registerUser, loading: registering } = usePost("/register");

  useEffect(() => {
    return () => {
      Object.values(timerRefs.current).forEach((t) => {
        if (t) clearInterval(t);
      });
    };
  }, []);


  const startOtpTimer = (type) => {
    // Clear existing timer
    if (timerRefs.current[type]) {

      clearInterval(timerRefs.current[type]);
      timerRefs.current[type] = null;

    }

    setOtpTimer((prev) => ({ ...prev, [type]: OTP_EXPIRY_SECONDS }));

    timerRefs.current[type] = setInterval(() => {
      setOtpTimer((prev) => {
        if (prev[type] <= 1) {
          clearInterval(timerRefs.current[type]);
          timerRefs.current[type] = null;

          // ❌ OTP expired
          toast.error(`${type.toUpperCase()} OTP expired. Please resend.`);

          // Reset OTP
          setOtp((o) => ({ ...o, [type]: "" }));
          setOtpSent((o) => ({ ...o, [type]: false }));

          return { ...prev, [type]: 0 };
        }
        return { ...prev, [type]: prev[type] - 1 };
      });
    }, 1000);
  };


  const validateFullName = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return "Full Name is required";
    if (trimmed.length < 3) return "Full Name must be at least 3 characters";
    if (trimmed.length > 255) return "Full Name cannot exceed 255 characters";
    if (!nameRegex.test(trimmed)) return "Only alphabets and spaces allowed";
    return "";
  };

  const validateEmail = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return "Email is required";
    if (trimmed.length > 100) return "Email cannot exceed 100 characters";

    const atCount = (trimmed.match(/@/g) || []).length;
    if (atCount !== 1) return "Email must contain exactly one '@'";

    const [local, domain] = trimmed.split("@");
    if (!local) return "Email must have characters before '@'";
    if (!domain) return "Email must have domain after '@'";

    if (/[^A-Za-z0-9._%+-]/.test(local)) return "Local part has invalid characters";
    if (/[^A-Za-z0-9.-]/.test(domain)) return "Domain part has invalid characters";

    if (!domain.includes(".")) return "Domain must contain a '.'";
    if (/\.\./.test(trimmed)) return "Email cannot have consecutive dots";

    const domainParts = domain.split(".");
    if (domainParts.some((part) => !/^[A-Za-z][A-Za-z0-9-]*[A-Za-z0-9]$/.test(part))) {
      return "Domain labels must start with a letter and contain only letters, numbers, or hyphens";
    }

    const tld = domainParts[domainParts.length - 1];
    if (!/^[A-Za-z]{2,24}$/.test(tld)) return "Top-level domain must be 2-24 letters only";

    return ""; // valid
  };


  const validateMobile = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return "Mobile number is required";
    if (!mobileRegex.test(trimmed)) return "Mobile must start with 1–9 and be 10 digits";
    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    if (name === "fullName") {
      let newValue = value.replace(/[^A-Za-z ]/g, "").replace(/\s+/g, " ");
      sanitizedValue = newValue;
      if (newValue.length > 255) {
        setErrors((prev) => ({ ...prev, fullName: "Full Name cannot exceed 255 characters" }));
      } else if (!touched.fullName && !attemptedRegister) {
        setErrors((prev) => ({ ...prev, fullName: "" }));
      }
    } else if (name === "email") {
      sanitizedValue = value.trim().toLowerCase();
    } else if (name === "mobile") {
      sanitizedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData((prev) => ({ ...prev, [name]: sanitizedValue }));

    if (name === "email" && touched.email) setErrors((prev) => ({ ...prev, email: validateEmail(sanitizedValue) }));
    if (name === "mobile" && touched.mobile) setErrors((prev) => ({ ...prev, mobile: validateMobile(sanitizedValue) }));
  };

  const sendOtp = async (type) => {
    setAttemptedSendOtp((prev) => ({ ...prev, [type]: true }));

    const err = type === "email"
      ? validateEmail(formData.email)
      : validateMobile(formData.mobile);

    if (err) {
      setErrors((prev) => ({ ...prev, [type]: err }));
      toast.error(err);
      return;
    }

    try {
      toast.info("Sending OTP...");
      await sendOtpApi({ type, identifier: formData[type] });

      // ✅ RESET OLD OTP + VERIFIED STATE
      setOtp((prev) => ({ ...prev, [type]: "" }));
      setOtpVerified((prev) => ({ ...prev, [type]: false }));

      // ✅ MARK OTP SENT
      setOtpSent((prev) => ({ ...prev, [type]: true }));

      // ✅ START EXPIRY TIMER (explained below)
      startOtpTimer(type);

      toast.success("OTP sent successfully");
    } catch (err) {
      toast.error(err?.message || "Failed to send OTP");
    }
  };

  const verifyOtp = async (type) => {
    if (otpTimer[type] === 0) {
      toast.error("OTP expired. Please resend.");
      return;
    }

    const enteredOtp = otp[type];
    if (!otpRegex.test(enteredOtp)) {
      toast.error("OTP must be exactly 6 digits");
      return;
    }

    try {
      toast.info("Verifying OTP...");
      await verifyOtpApi({ type, identifier: formData[type], otp: enteredOtp });

      // ✅ STOP TIMER AFTER SUCCESS
      if (timerRefs.current[type]) {
        clearInterval(timerRefs.current[type]);
        timerRefs.current[type] = null;
      }

      setOtpTimer((prev) => ({ ...prev, [type]: 0 }));
      setOtpVerified((prev) => ({ ...prev, [type]: true }));
      toast.success(`${type.toUpperCase()} verified successfully`);
    } catch {
      toast.error("Invalid or expired OTP");
    }
  };

  const isFormValid =
    !validateFullName(formData.fullName) &&
    !validateEmail(formData.email) &&
    !validateMobile(formData.mobile) &&
    otpVerified.email &&
    otpVerified.mobile;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAttemptedRegister(true);

    const validationErrors = {
      fullName: validateFullName(formData.fullName),
      email: validateEmail(formData.email),
      mobile: validateMobile(formData.mobile),
    };
    Object.keys(validationErrors).forEach((k) => !validationErrors[k] && delete validationErrors[k]);
    setErrors(validationErrors);

    if (!otpVerified.email || !otpVerified.mobile) return toast.error("Please verify both Email and Mobile OTPs before registering");
    if (Object.keys(validationErrors).length > 0) return;

    try {
      const response = await registerUser({ name: formData.fullName, email: formData.email, mobile_no: formData.mobile });
      if (response?.status === "success") {
        localStorage.setItem("merchantId", response.id);
        toast.success("Registration successful 🎉");
        navigate("/merchant-form", { state: { ...formData } });
      } else {
        toast.error(response?.message || "Registration failed. Please try again.");
      }
    } catch (err) {
      toast.error(err?.message || "An error occurred while registering.");
    }
  };

  return (
    <section className="bg-gray-100 min-h-screen flex items-center justify-center px-6">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-no-repeat bg-center bg-cover" style={{ backgroundImage: `url(${paymentGatewayBg})` }} />
        <div className="absolute inset-0 bg-[#615141] opacity-[0.85]" />
      </div>

      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-lg p-8 border border-gray-200 opacity-90">
        <div className="flex justify-center mb-6">
          <img className="w-70 mr-2" src={logo} alt="logo" />
        </div>
        <h1 className="text-xl font-bold mb-6 text-center text-[#615141]">Create your account</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div className="relative z-0 w-full mb-5">
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, fullName: true }));
                setErrors((prev) => ({ ...prev, fullName: validateFullName(formData.fullName) }));
              }}
              maxLength={255}
              disabled={otpVerified.email && otpVerified.mobile}
              className={`block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 appearance-none focus:outline-none peer
    ${otpVerified.email && otpVerified.mobile
                  ? "border-gray-200 text-gray-400 cursor-not-allowed"
                  : errors.fullName
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-300 focus:border-[#615141]"
                }`}
              placeholder=" "
              required
            />
            {(touched.fullName || attemptedRegister) && errors.fullName && <p className="mt-1 text-sm text-red-500">{errors.fullName}</p>}
            <label className="absolute text-sm text-gray-500 duration-300 transform -translate-y-6 scale-75 top-3 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 peer-focus:text-[#ac7069]">Full Name</label>
          </div>

          {/* Email */}
          <div className="relative z-0 w-full mb-5">
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              maxLength={100}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, email: true }));
                setErrors((prev) => ({ ...prev, email: validateEmail(formData.email) }));
              }}
              disabled={sendingOtp || otpSent.email || otpVerified.email}
              className={`block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 appearance-none focus:outline-none peer ${errors.email ? "border-red-500 focus:border-red-500" : "border-gray-300 focus:border-[#615141]"
                }`}
              placeholder=" "
              required
            />
            {(touched.email || attemptedSendOtp.email) && errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
            <label className="absolute text-sm text-gray-500 duration-300 transform -translate-y-6 scale-75 top-3 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 peer-focus:text-[#ac7069]">Email</label>
            {!otpVerified.email && (
              <button
                type="button"
                disabled={sendingOtp || !formData.email.trim() || !!validateEmail(formData.email)}
                onClick={() => sendOtp("email")}
                className={`absolute right-0 top-2.5 text-sm px-3 py-1 rounded transition disabled:opacity-70 disabled:cursor-not-allowed ${sendingOtp ? "bg-gray-400 text-white cursor-wait" : "bg-[#615141] text-white hover:bg-[#ac7069]"
                  }`}
              >
                {otpSent.email ? "Resend OTP" : "Send OTP"}
              </button>
            )}
          </div>

          {/* Email OTP */}
          {otpSent.email && !otpVerified.email && (
            <OtpInput otpValue={otp.email} setOtpValue={(val) => setOtp((prev) => ({ ...prev, email: val }))} verifying={verifyingOtp} otpExpired={otpTimer.email === 0} onVerify={() => verifyOtp("email")} />
          )}
          {otpTimer.email > 0 && (
            <p className="text-sm text-gray-600 text-center">
              OTP expires in {Math.floor(otpTimer.email / 60)}:
              {(otpTimer.email % 60).toString().padStart(2, "0")}
            </p>
          )}

          {/* Mobile */}
          <div className="relative z-0 w-full mb-5">
            <input
              type="tel"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, mobile: true }));
                setErrors((prev) => ({ ...prev, mobile: validateMobile(formData.mobile) }));
              }}
              disabled={sendingOtp || otpSent.mobile || otpVerified.mobile}
              className={`block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 appearance-none focus:outline-none peer ${errors.mobile ? "border-red-500 focus:border-red-500" : "border-gray-300 focus:border-[#615141]"
                }`}
              placeholder=" "
              required
            />
            {(touched.mobile || attemptedSendOtp.mobile) && errors.mobile && <p className="mt-1 text-sm text-red-500">{errors.mobile}</p>}
            <label className="absolute text-sm text-gray-500 duration-300 transform -translate-y-6 scale-75 top-3 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 peer-focus:text-[#ac7069]">Mobile</label>
            {!otpVerified.mobile && (
              <button
                type="button"
                disabled={sendingOtp || formData.mobile.length !== 10 || !!validateMobile(formData.mobile)}
                onClick={() => sendOtp("mobile")}
                className={`absolute right-0 top-2.5 text-sm px-2 py-1 rounded disabled:opacity-70 disabled:cursor-not-allowed ${formData.mobile.length === 10 ? "bg-[#615141] text-white hover:bg-[#ac7069]" : "bg-gray-300 text-gray-600"
                  }`}
              >
                {otpSent.mobile ? "Resend OTP" : "Send OTP"}
              </button>
            )}
          </div>

          {/* Mobile OTP */}
          {otpSent.mobile && !otpVerified.mobile && (
            <OtpInput otpValue={otp.mobile} setOtpValue={(val) => setOtp((prev) => ({ ...prev, mobile: val }))} verifying={verifyingOtp} otpExpired={otpTimer.mobile === 0} onVerify={() => verifyOtp("mobile")} />
          )}
          {otpTimer.mobile > 0 && (
            <p className="text-sm text-gray-600 text-center">
              OTP expires in {Math.floor(otpTimer.mobile / 60)}:
              {(otpTimer.mobile % 60).toString().padStart(2, "0")}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={registering || !isFormValid}
            className={`w-full px-5 py-2.5 rounded-lg font-medium text-white transition ${registering ? "bg-gray-400 cursor-wait" : "bg-[#615141] hover:bg-[#ac7069]"
              }`}
          >
            {registering ? "Registering..." : "Register"}
          </button>

          <p className="text-center text-sm text-gray-600 mt-4">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("/")}
              className="text-[#615141] font-semibold hover:text-[#ac7069] underline transition"
            >
              Sign in
            </button>
          </p>
        </form>
      </div>
    </section>
  );
}
