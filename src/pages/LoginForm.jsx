// import { useState } from "react";
// import logo from "../images/logo.png";
// import paymentGatewayBg from "../images/login-background.jpg";
// import { usePost } from "../hooks/usePost";
// import { useNavigate } from "react-router-dom";
// import { useToast } from "../contexts/ToastContext";

// function LoginForm() {
//   const [showPassword, setShowPassword] = useState(false);
//   const [formData, setFormData] = useState({ email: "", password: "" });
//   const navigate = useNavigate();
//   const toast = useToast();

//   const { execute: login, error, loading } = usePost("/login");

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       const response = await login(formData);

//       if (!response || !response.user) return;

//       const { token, user } = response;

//       // Store auth data
//       localStorage.setItem("merchantId", user.id);
//       localStorage.setItem("token", token);
//       localStorage.setItem("email", user.email);
//       localStorage.setItem("role", btoa(user.role_type));
//       localStorage.setItem("user", JSON.stringify(user));


//       // ✅ Redirect based on role and KYC status
//       // if (user.role_type === "admin") {
//       //   navigate("/dashboard", { replace: true });
//       // } else {
//       //   // Regular merchant
//       //   if (user.kyc_status.toLowerCase === "completed" && Number(user.kyc === 1)) {
//       //     navigate("/dashboard", { replace: true });
//       //   } else if (user.kyc_status.toLowercase === "completed" && Number(user.kyc === 0)){

//       //     toast.error("KYC Details are yet to be verified by Admin..")
//       //   } else {
//       //      // Show toast alert
//       //     toast.error("Your KYC is pending ...");

//       //     navigate("/merchant-form", { replace: true });
//       //   }
//       // }
//       const kyc = Number(user.kyc);
//       const kycStatus = user.kyc_status?.toLowerCase();

//       if (user.role_type === "admin") {
//         navigate("/dashboard", { replace: true });
//         return;
//       }

//       if (kycStatus === "completed" && kyc === 1) {
//         // Fully approved merchant
//         navigate("/dashboard", { replace: true });
//         return;
//       }

//       if (kycStatus === "completed" && kyc === 0) {
//         // Submitted but not approved
//         toast.error("KYC submitted. Awaiting admin approval.");
//         return;
//       }

//       // New user / KYC pending
//       toast.error("Your KYC is pending. Please complete KYC.");
//       navigate("/merchant-form", { replace: true });


//     } catch (err) {
//       console.log("Login failed:", err);
//       toast.error("Login failed. Please try again.");
//     }
//   };


//   return (
//     <section className="bg-gray-100 min-h-screen flex items-center justify-center px-6">
//       <div className="absolute inset-0">
//         {/* Background image */}
//         <div
//           className="absolute inset-0 bg-no-repeat bg-center bg-cover"
//           style={{ backgroundImage: `url(${paymentGatewayBg})` }}
//         />

//         {/* Strong overlay */}
//         <div className="absolute inset-0 bg-[#615141] opacity-85" />
//       </div>

//       <div className="relative w-full max-w-md bg-white rounded-2xl shadow-lg p-8 border border-gray-200 opacity-90">
//         <div className="flex justify-center mb-6">
//           <img className="w-70 mr-2" src={logo} alt="logo" />
//         </div>
//         <h1 className="text-xl font-bold mb-6 text-center text-[#615141]">
//           Sign in to your account
//         </h1>
//         <form onSubmit={handleSubmit} className="space-y-5">
//           {/* Email */}
//           <div className="relative z-0 w-full mb-5">
//             <input
//               type="email"
//               name="email"
//               id="email"
//               value={formData.email}
//               onChange={handleChange}
//               className={`block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 appearance-none focus:outline-none focus:ring-0 peer ${error?.errors.email
//                 ? "border-red-500 focus:border-red-500"
//                 : "border-gray-300 focus:border-[#615141]"
//                 }`}
//               placeholder=" "
//               required
//             />
//             <label
//               htmlFor="email"
//               className="absolute text-sm text-gray-500 duration-300 transform -translate-y-6 scale-75 top-3 origin-[0] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 peer-focus:text-[#ac7069]-border-[#ac7069]"
//             >
//               Email
//             </label>
//             {error?.errors.email && (
//               <p className="mt-1 text-sm text-red-500">{error.errors.email}</p>
//             )}
//           </div>

//           {/* Password */}
//           <div className="relative z-0 w-full mb-5">
//             <input
//               type={showPassword ? "text" : "password"}
//               name="password"
//               id="password"
//               value={formData.password}
//               onChange={handleChange}
//               className={`block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 appearance-none focus:outline-none focus:ring-0 peer ${error?.errors.password
//                 ? "border-red-500 focus:border-red-500"
//                 : "border-gray-300 focus:border-border-[#615141]"
//                 }`}
//               placeholder=" "
//               required
//             />
//             <label
//               htmlFor="password"
//               className="absolute text-sm text-gray-500 duration-300 transform -translate-y-6 scale-75 top-3 origin-[0] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 peer-focus:text-[#ac7069]"
//             >
//               Password
//             </label>

//             <button
//               type="button"
//               className="absolute right-0 top-2.5 text-gray-500 hover:text-gray-700"
//               onClick={() => setShowPassword(!showPassword)}
//             >
//               {showPassword ? (
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="w-5 h-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 012.052-3.348m3.236-2.317A9.956 9.956 0 0112 5c4.478 0 8.268 2.943 9.543 7a9.972 9.972 0 01-4.157 5.568M15 12a3 3 0 11-6 0 3 3 0 016 0zM3 3l18 18"
//                   />
//                 </svg>
//               ) : (
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="w-5 h-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
//                   />
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.542-7z"
//                   />
//                 </svg>
//               )}
//             </button>

//             {error?.errors.password && (
//               <p className="mt-1 text-sm text-red-500">
//                 {error.errors.password}
//               </p>
//             )}
//           </div>

//           {/* Submit Button */}
//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full flex justify-center items-center gap-2 px-5 py-2.5 bg-[#615141] text-white rounded-lg font-medium transition focus:ring-4 focus:ring-[#ac7069] disabled:opacity-70"
//           >
//             {loading ? (
//               <span className="flex items-center gap-2">
//                 <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
//                 Signing in...
//               </span>
//             ) : (
//               "Sign in"
//             )}
//           </button>
//           <p className="text-center text-sm text-gray-600 mt-4">
//             Don't have an account?{" "}
//             <button
//               type="button"
//               onClick={() => navigate("/register")}
//               className="text-[#615141] font-semibold hover:text-[#ac7069] underline transition"
//             >
//               Register here
//             </button>
//           </p>

//         </form>
//       </div>
//     </section>
//   );
// }

// export default LoginForm;

import { useState } from "react";
import logo from "../images/logo.png";
import paymentGatewayBg from "../images/login-background.jpg";
import { usePost } from "../hooks/usePost";
import { useNavigate } from "react-router-dom";
import { useToast } from "../contexts/ToastContext";
import { motion } from "framer-motion";

// Simple SVG icons
const Icons = {
  Eye: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ),
  EyeOff: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 012.052-3.348m3.236-2.317A9.956 9.956 0 0112 5c4.478 0 8.268 2.943 9.543 7a9.972 9.972 0 01-4.157 5.568M15 12a3 3 0 11-6 0 3 3 0 016 0zM3 3l18 18" />
    </svg>
  ),
  Mail: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  Lock: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  ),
  ArrowRight: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
  ),
  Shield: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  )
};

function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const navigate = useNavigate();
  const toast = useToast();

  const { execute: login, error, loading } = usePost("/login");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await login(formData);

      if (!response || !response.user) return;

      const { token, user } = response;

      // Store auth data
      localStorage.setItem("merchantId", user.id);
      localStorage.setItem("token", token);
      localStorage.setItem("email", user.email);
      localStorage.setItem("role", btoa(user.role_type));
      localStorage.setItem("user", JSON.stringify(user));

      const kyc = Number(user.kyc);
      const kycStatus = user.kyc_status?.toLowerCase();

      if (user.role_type === "admin") {
        navigate("/dashboard-main", { replace: true });
        return;
      }

      if (kycStatus === "completed" && kyc === 1) {
        // Fully approved merchant
        navigate("/dashboard-main", { replace: true });
        return;
      }

      if (kycStatus === "completed" && kyc === 0) {
        // Submitted but not approved
        toast.error("KYC submitted. Awaiting admin approval.");
        return;
      }

      // New user / KYC pending
      toast.error("Your KYC is pending. Please complete KYC.");
      navigate("/merchant-form", { replace: true });

    } catch (err) {
      console.log("Login failed:", err);
      toast.error("Login failed. Please try again.");
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center px-3 xs:px-4 sm:px-6 py-4 sm:py-6 md:py-8">
      {/* Fixed background covering entire page */}
      <div className="fixed inset-0">
        <div
          className="absolute inset-0 bg-no-repeat bg-cover bg-center"
          style={{
            backgroundImage: `url(${paymentGatewayBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#ffe3bf] to-[#ffd8a8] opacity-80" />
        <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 md:w-72 md:h-72 bg-[#FFB347]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 sm:w-64 sm:h-64 md:w-72 md:h-72 bg-[#FF9500]/10 rounded-full blur-3xl" />
      </div>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="relative w-full max-w-5xl lg:max-w-6xl"
      >
        {/* Gradient border wrapper around entire container */}
        <div className="p-[4px] sm:p-[6px] rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#ffb376] via-[#ffa055] to-[#ff8c33] shadow-2xl">
          {/* Inner white container */}
          <div className="bg-white/95 backdrop-blur-xl rounded-xl sm:rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
            {/* LEFT PANEL - Transparent to show gradient border */}
            <div className="hidden lg:flex flex-col justify-center items-center p-8 lg:p-10 xl:p-12 text-[#4a2f1b] relative bg-gradient-to-br from-[#FFE3BF]/10 via-[#FFD8A8]/5 to-transparent">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="relative z-10 text-center"
              >
                {/* Welcome back to Soulful - NO TEXT BELOW */}
                <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold mb-2 tracking-tight">Welcome back to</h1>
                <p className="text-3xl lg:text-4xl xl:text-5xl font-bold text-[#FF6B00] bg-gradient-to-r from-[#FF6B00] to-[#FF9500] bg-clip-text text-transparent">
                  Soulful®
                </p>

                {/* Blank space below - No additional text or elements */}
                <div className="h-32"></div>
              </motion.div>
            </div>

            {/* RIGHT PANEL - Login Form with Logo */}
            <div className="p-4 xs:p-5 sm:p-6 md:p-8 lg:p-10 xl:p-12">
              {/* ... rest of your RHS content remains the same ... */}
              <div className="relative">
                {/* Logo on top of RHS - Always visible */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center mb-6 sm:mb-8"
                >
                  <img src={logo} alt="Soulful Logo" className="w-24 xs:w-28 sm:w-32 mb-4" />
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#4a2f1b] mb-2">Sign in to your account</h1>

                </motion.div>

                <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
                  {/* Email */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2 sm:gap-3 mb-2">
                      <Icons.Mail className="text-[#FF9500]" />
                      <label className="text-sm sm:text-base font-semibold text-gray-700">Email Address</label>
                    </div>
                    <div className="relative">
                      <input
                        type="email"
                        name="email"
                        id="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full px-5 py-4 text-sm sm:text-base rounded-xl border-2 bg-white/50 backdrop-blur-sm
                          ${error?.errors.email
                            ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                            : "border-gray-200 focus:border-[#FFB347] focus:ring-2 focus:ring-[#FFB347]/20"
                          } transition-all duration-200`}
                        placeholder="you@example.com"
                        required
                      />
                      {error?.errors.email && (
                        <p className="mt-2 text-xs sm:text-sm text-red-500 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                          {error.errors.email}
                        </p>
                      )}
                    </div>
                  </motion.div>

                  {/* Password */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2 sm:gap-3 mb-2">
                      <Icons.Lock className="text-[#FF9500]" />
                      <label className="text-sm sm:text-base font-semibold text-gray-700">Password</label>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        id="password"
                        value={formData.password}
                        onChange={handleChange}
                        className={`w-full px-5 py-4 text-sm sm:text-base rounded-xl border-2 bg-white/50 backdrop-blur-sm pr-12
                          ${error?.errors.password
                            ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                            : "border-gray-200 focus:border-[#FFB347] focus:ring-2 focus:ring-[#FFB347]/20"
                          } transition-all duration-200`}
                        placeholder="Enter your password"
                        required
                      />

                      <button
                        type="button"
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <Icons.EyeOff /> : <Icons.Eye />}
                      </button>

                      {error?.errors.password && (
                        <p className="mt-2 text-xs sm:text-sm text-red-500 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                          {error.errors.password}
                        </p>
                      )}
                    </div>
                  </motion.div>

                  {/* Submit Button */}
                  <motion.button
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className={`w-full px-6 py-4 sm:px-8 sm:py-5 rounded-xl font-bold text-base sm:text-lg text-[#4a2f1b] transition-all duration-300 mt-6
                      ${loading
                        ? "bg-gray-100 text-gray-400 cursor-wait"
                        : "bg-gradient-to-r from-[#FFB347] via-[#FFCC33] to-[#FF9500] hover:shadow-xl hover:shadow-amber-300"
                      } disabled:opacity-50 disabled:cursor-not-allowed shadow-md`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-3">
                        <span className="w-6 h-6 border-3 border-[#4a2f1b]/30 border-t-[#4a2f1b] rounded-full animate-spin"></span>
                        Signing in...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-3">
                        Sign in to your account
                        <Icons.ArrowRight />
                      </span>
                    )}
                  </motion.button>

                  <p className="text-center text-xs sm:text-sm md:text-base text-gray-600 mt-4 sm:mt-6">
                    Don't have an account?{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/register")}
                      className="text-[#FF9500] font-bold hover:text-[#FF6B00] underline transition"
                    >
                      Register here
                    </button>
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default LoginForm;