"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { LockIcon, MailIcon, KeyIcon, Loader2, Clock } from "lucide-react";

const AdminLogin = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpInputRefs = useRef([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtpField, setShowOtpField] = useState(false);
  const [accountLocked, setAccountLocked] = useState(false);
  const [unlockTime, setUnlockTime] = useState(null);

  // Redirect if user is already logged in
  useEffect(() => {
    if (status === "authenticated") {
      router.push("/admin/dashboard");
    }
  }, [status, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await res.json();
      // console.log("Login Response:", data, "Cookies:", document.cookie);

      if (!res.ok) {
        // Check for account locked error
        if (data.err === "Account locked. Please try again later.") {
          setAccountLocked(true);
          // Parse unlock time if provided (you'll need to modify backend to send this)
          if (data.unlockTime) {
            setUnlockTime(new Date(data.unlockTime));
          }
        }
        setError(data.err || "Login failed");
        toast.error(data.err || "Login failed");
        return;
      }

      toast.success("OTP sent!");
      setShowOtpField(true);
      setAccountLocked(false);
      setUnlockTime(null);
    } catch (err) {
      console.log({err:err.message});
      
      setError("Something went wrong. Try again.");
      toast.error("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // ... (keep all your existing handlers: handlePasteOtp, handleOtpChange, handleOtpKeyDown)
  const handlePasteOtp = (e) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text").trim();

    // Only process if it's exactly 6 digits
    if (/^\d{6}$/.test(pastedText)) {
      const newOtp = pastedText.split("").map(Number);
      setOtp(newOtp);

      // Focus on the last input after pasting
      otpInputRefs.current[5].focus();
    }
  };

  const handleOtpChange = (index, value) => {
    // Only allow numeric input
    if (/^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Automatically move to next input if a digit is entered
      if (value && index < 5) {
        otpInputRefs.current[index + 1].focus();
      }
    }
  };

  const handleOtpKeyDown = (index, e) => {
    // Handle backspace to move to previous input
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1].focus();
    }
  };

  const handleOtpVerification = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Combine OTP digits into a single string
    const otpCode = otp.join("");

    try {
      const result = await signIn("credentials", {
        email,
        otp: otpCode,
        redirect: false,
      });

      console.log(
        "SignIn Result:",
        result,
        "Cookies after signIn:",
        document.cookie
      );

      if (result?.error) {
        // Check for account locked error during OTP phase
        if (result.error.includes("Account locked")) {
          setAccountLocked(true);
        }
        setError(result.error);
        toast.error("OTP verification failed");
        return;
      }

      toast.success("Logged in!");
      router.push("/admin/dashboard");
    } catch (err) {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Calculate remaining lock time
  const getRemainingTime = () => {
    if (!unlockTime) return "1 hour"; // Default message if no specific time

    const now = new Date();
    const diffMs = unlockTime - now;
    const diffMins = Math.round(diffMs / 60000);

    if (diffMins <= 0) {
      setAccountLocked(false);
      setUnlockTime(null);
      return null;
    }

    return `${diffMins} minute${diffMins !== 1 ? "s" : ""}`;
  };

  const remainingTime = getRemainingTime();

  if (status === "loading") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex items-center gap-2">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="text-lg font-medium text-blue-800">
            Checking authentication...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          <div className="flex justify-center mb-6">
            <div
              className={`p-4 rounded-full ${
                accountLocked ? "bg-amber-500" : "bg-transparent"
              } text-white`}
            >
              {accountLocked ? (
                <Clock className="w-8 h-8" />
              ) : (
                // <LockIcon className="w-8 h-8" />
                //<img src="/Logo.avif" className="" width={80} height={60} />
                <img src="/logo1.png" className="" width={80} height={60} />
              )}
            </div>
          </div>

          <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
            {accountLocked ? "Account Locked" : "Admin Portal"}
          </h2>

          {accountLocked ? (
            <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-6 rounded">
              <p className="text-amber-700 text-sm">
                {remainingTime ? (
                  <>
                    Your account has been temporarily locked due to multiple
                    failed attempts. Please try again in{" "}
                    <span className="font-semibold">{remainingTime}</span>.
                  </>
                ) : (
                  "Your account has been temporarily locked. Please try again later."
                )}
              </p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          ) : null}

          <form
            onSubmit={showOtpField ? handleOtpVerification : handleLogin}
            className="space-y-5"
          >
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <MailIcon className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none disabled:opacity-50"
                required
                disabled={accountLocked}
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <KeyIcon className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none disabled:opacity-50"
                required
                disabled={accountLocked}
              />
            </div>

            {showOtpField && !accountLocked && (
              <div className="animate-fadeIn space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Enter 6-Digit OTP
                </label>
                <div className="flex justify-between space-x-2">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      type="text"
                      maxLength="1"
                      value={digit}
                      ref={(el) => (otpInputRefs.current[index] = el)}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={index === 0 ? handlePasteOtp : undefined}
                      className="w-12 h-12 text-center text-xl border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none disabled:opacity-50"
                      pattern="\d*"
                      inputMode="numeric"
                      required
                      disabled={accountLocked}
                    />
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              className={`w-full py-3 rounded-lg transition-all font-medium shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                accountLocked
                  ? "bg-gray-400 text-gray-600 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 "
              }`}
              disabled={loading || accountLocked}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>
                    {showOtpField ? "Verifying OTP..." : "Logging in..."}
                  </span>
                </div>
              ) : accountLocked ? (
                "Account Locked"
              ) : (
                <span>{showOtpField ? "Verify OTP" : "Login"}</span>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              {accountLocked
                ? "For immediate assistance, please contact support."
                : "Secure admin access. Unauthorized access is prohibited."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
