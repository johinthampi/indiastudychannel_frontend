"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";

export default function RobotPage() {
  const { data: session } = useSession();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/robot`,
          {
            credentials: "include", // Include credentials in the request
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
              "Content-Type": "application/json", // You can add more headers if needed
            },
          }
        ); // Replace with your actual backend URL
        if (!res.ok) throw new Error("Failed to fetch data");
        const data = await res.json();
        setContent(data.data || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/robot`,
        {
          method: "POST",
          credentials: "include", // Include credentials in the request
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ data: content }),
        }
      );

      if (!res.ok) throw new Error("Failed to save data");
      toast.success("Saved successfully!");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="flex justify-center items-center   p-4">
      <div className="bg-white p-8 rounded-xl w-full max-w-5xl shadow-lg">
        <h2 className="text-3xl font-bold mb-8 text-gray-800">Robot.TXT</h2>
        {loading ? (
          <div className="flex justify-center items-center py-6">
            <p className="text-gray-600 animate-pulse">Loading...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <p className="text-red-600 font-medium">{error}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col">
              <label
                htmlFor="content"
                className="text-gray-700 text-lg font-semibold mb-2"
              >
                Content
              </label>
              <textarea
                id="content"
                name="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-64 bg-gray-50 rounded-lg p-4 text-gray-700 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none transition-all"
                placeholder="Enter your robot.txt content here..."
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all"
              >
                Save
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
