"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";

export default function UpdateUserPage() {
  const { data: session } = useSession();
  const { userId } = useParams();
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    role: "user",
    bio: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!userId || !session) return; // Wait for userId and session

    const fetchUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/user/update/${userId}`,
          {
            method: "GET", // Explicitly specify method (optional, GET is default)
            headers: {
              "Content-Type": "application/json", // Optional, if backend expects JSON
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
            credentials: "include", // Optional: include cookies if still needed
          }
        );

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.err || "User not found");
        }

        const data = await res.json();
        console.log("Fetched User Data:", data); // Debug response
        setUser(data);
      } catch (error) {
        console.error("Error fetching user:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId, session]);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!session) return; // Ensure session is available

    setError(null);
    setSuccess(false);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/user/update/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          credentials: "include", // Optional: include cookies if still needed
          body: JSON.stringify(user),
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.err || "Update failed");

      setSuccess(true);
      console.log("Update Success:", result); // Debug response
    } catch (error) {
      console.error("Error updating user:", error);
      setError(error.message);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className=" py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className=" filter-box relative rounded-xl overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-900">
                Update Profile
              </h2>
            </div>

            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={user.name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={user.email}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out"
                      placeholder="Enter your email"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={user.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out"
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Role
                    </label>
                    <select
                      name="role"
                      value={user.role}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out bg-white"
                    >
                      <option value="">Select a role</option>
                      <option value="user">User</option>
                      <option value="editor">Editor</option>
                      <option value="author">Author</option>
                      <option value="seo">SEO</option>
                      <option value="member">Member</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bio
                    </label>
                    <textarea
                      name="bio"
                      value={user.bio}
                      onChange={handleChange}
                      rows="4"
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out"
                      placeholder="Tell us about yourself"
                    ></textarea>
                  </div>
                </div>

                {error && (
                  <div className="p-4 rounded-lg bg-red-50 text-red-700 border border-red-200">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="p-4 rounded-lg bg-green-50 text-green-700 border border-green-200">
                    Profile updated successfully!
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-[#000] hover:bg-[#ededed] text-white hover:text-[#000] font-medium rounded-lg transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
