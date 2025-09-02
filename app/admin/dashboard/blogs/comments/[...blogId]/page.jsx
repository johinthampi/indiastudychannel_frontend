"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { RiDeleteBin6Line } from "react-icons/ri";
import { BsPlusCircle } from "react-icons/bs";

export default function CommentsPage() {
  const { data: session } = useSession();
  const params = useParams();
  const blogId = params.blogId ? params.blogId[0] : null;
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newComment, setNewComment] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    async function fetchComments() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/blogs/comments/get/${blogId}`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
              "Content-Type": "application/json", // You can add more headers if needed
            },
          }
        );

        const data = await response.json();
        if (response.ok) {
          setComments(data.data);
        } else {
          setError(data.message || "Failed to fetch comments");
        }
      } catch (err) {
        setError("Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    fetchComments();
  }, [blogId]);

  const formatDate = (isoDate) => {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(isoDate));
  };

  const handleAddComment = async () => {
    if (newComment.trim().length < 5) {
      setError("Comment must be at least 5 characters long");
      return;
    }

    try {
      const response = await fetch(`/api/comments/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
        },
        credentials: "include", // Add credentials if needed
        body: JSON.stringify({ comment: newComment }),
      });

      if (response.ok) {
        const newCommentData = await response.json();
        setComments([...comments, newCommentData.data]);
        setNewComment("");
        setShowPopup(false);
      } else {
        const errorData = await response.json();
        setError(errorData.message);
      }
    } catch (err) {
      setError("Failed to add comment");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          "Content-Type": "application/json", // Add content type if needed
        },
        credentials: "include", // Add credentials if needed
      });

      if (response.ok) {
        setComments(comments.filter((comment) => comment.id !== commentId));
      }
    } catch (err) {
      setError("Failed to delete comment");
    }
  };

  return (
    <div className=" py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
            <h1 className="text-2xl font-semibold text-white">Comments</h1>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading && (
              <div className="flex justify-center items-center py-8">
                <div className="animate-pulse flex space-x-4">
                  <div className="w-12 h-12 bg-blue-200 rounded-full"></div>
                  <div className="flex-1 space-y-4 py-1">
                    <div className="h-4 bg-blue-200 rounded w-3/4"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-blue-200 rounded"></div>
                      <div className="h-4 bg-blue-200 rounded w-5/6"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 my-4">
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {!loading && comments.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg
                    className="mx-auto h-12 w-12"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-500">
                  No Comments Yet
                </h3>
                <p className="mt-2 text-sm text-gray-400">
                  Be the first to share your thoughts!
                </p>
              </div>
            )}

            <div className="space-y-6">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="bg-gray-50 rounded-xl p-4 transition duration-200 hover:shadow-md"
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <img
                        src="/user.png"
                        className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                        alt="User avatar"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">
                            {comment.commented_by?.name}
                          </h3>
                          <p className="text-xs text-gray-500">
                            {formatDate(comment.createdAt)}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors duration-200"
                        >
                          <RiDeleteBin6Line size={20} />
                        </button>
                      </div>
                      <p className="mt-2 text-sm text-gray-700 leading-relaxed">
                        {comment.comment}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Add Comment Button */}
        <button
          onClick={() => setShowPopup(true)}
          className="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all duration-200 hover:shadow-xl transform hover:-translate-y-1"
        >
          <BsPlusCircle size={24} />
        </button>

        {/* Add Comment Modal */}
        {showPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md m-4 transform transition-all">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Add Your Comment
                </h2>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none h-32"
                  placeholder="Share your thoughts..."
                ></textarea>
                {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowPopup(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddComment}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                  >
                    Post Comment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
