"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Lock, Phone, FileText, UserPlus } from "lucide-react";
import { useSession } from "next-auth/react";

const SignUpForm = () => {
  const { data: session } = useSession();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    bio: "",
    phone: "",
  });
  const [error, setError] = useState({
    email: "",
    password: "",
    phone: "",
    bio: "",
  });
  const [successMessage, setSuccessMessage] = useState("");
  const router = useRouter();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default form submission

    const { name, email, password, role, bio, phone } = formData;

    // Frontend Validation
    if (email.length < 12) {
      setError({
        ...error,
        email: "* Email must contain at least 12 characters",
      });
      return;
    }

    if (bio.length > 70) {
      setError({ ...error, bio: "* Bio must be less than 70 characters" });
      return;
    }

    if (password.length < 6 || password.length > 20) {
      setError({
        ...error,
        password: "* Password must be between 6 and 20 characters",
      });
      return;
    }

    const phonePattern = /^[0-9]{10}$/;
    if (phone && !phonePattern.test(phone)) {
      setError({ ...error, phone: "* Please enter a valid phone number" });
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/users/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({ name, email, password, role, bio, phone }),
          credentials: "include", // Include credentials if necessary
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.err || `HTTP Error: ${response.status}`);
      }

      // Handle the success scenario
      const result = await response.json();
      if (result.msg) {
        setError({ email: "", password: "", phone: "", bio: "" }); // Clear errors
        setSuccessMessage(result.msg);
        setTimeout(() => {
          setSuccessMessage("");
          router.push("/admin/dashboard");
        }, 2000);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setError({
        ...error,
        bio: error.message || "An unexpected error occurred. Please try again.",
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto  py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          {/* <h1 className="text-3xl font-bold text-gray-900">Create New User</h1> */}
          <p className="mt-2 text-gray-600">
            Add a new user to your organization
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Header */}
            <div className="flex flex-col items-center mb-8">
              <div className="h-24 w-24 bg-gradient-to-r from-blue-600 to-blue-700 rounded-full flex items-center justify-center text-white text-4xl shadow-lg mb-4">
                <UserPlus />
              </div>
            </div>

            {/* Name and Email Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="name"
                    placeholder="Enter full name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                  />
                  <User className="absolute right-3 top-3.5 h-5 w-5 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    id="email"
                    required
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                  />
                  <Mail className="absolute right-3 top-3.5 h-5 w-5 text-gray-400" />
                </div>
                {error.email && (
                  <p className="mt-2 text-sm text-red-600">{error.email}</p>
                )}
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  id="password"
                  required
                  placeholder="Enter secure password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                />
                <Lock className="absolute right-3 top-3.5 h-5 w-5 text-gray-400" />
              </div>
              {error.password && (
                <p className="mt-2 text-sm text-red-600">{error.password}</p>
              )}
            </div>

            {/* Phone and Role Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    id="phone"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                  />
                  <Phone className="absolute right-3 top-3.5 h-5 w-5 text-gray-400" />
                </div>
                {error.phone && (
                  <p className="mt-2 text-sm text-red-600">{error.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role
                </label>
                <select
                  id="role"
                  required
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                >
                  <option value="" disabled>
                    Select role
                  </option>
                  <option value="user">User</option>
                  <option value="editor">Editor</option>
                  <option value="author">Author</option>
                  <option value="seo">SEO</option>
                  <option value="member">Member</option>
                </select>
              </div>
            </div>

            {/* Bio Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio
              </label>
              <div className="relative">
                <textarea
                  id="bio"
                  rows="4"
                  placeholder="Tell us about the user..."
                  value={formData.bio}
                  onChange={handleInputChange}
                  className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 resize-none"
                ></textarea>
                <FileText className="absolute right-3 top-3.5 h-5 w-5 text-gray-400" />
              </div>
              {error.bio && (
                <p className="mt-2 text-sm text-red-600">{error.bio}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 font-medium transition duration-200 flex items-center justify-center space-x-2"
            >
              <UserPlus className="h-5 w-5" />
              <span>Create User Account</span>
            </button>
          </form>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg transform transition-all duration-500 ease-in-out">
            {successMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default SignUpForm;
