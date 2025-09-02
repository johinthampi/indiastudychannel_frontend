// utils/blogApi.js (or wherever these functions are defined)
export const updateBlog = async (blogId, data, accessToken) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/blogsattribute/update/${blogId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`, // Use provided token
        },
        credentials: "include", // Optional: include cookies if still needed
        body: JSON.stringify(data),
      }
    );

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.err || "Failed to update blog");
    }

    console.log("Update Blog Response:", result); // Debug response
    return result;
  } catch (error) {
    console.error("Error updating blog:", error);
    return null;
  }
};

export const updateBlogMeta = async (blogId, metaData, accessToken) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/blogs/${blogId}/meta`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`, // Use provided token
        },
        credentials: "include", // Optional: include cookies if still needed
        body: JSON.stringify(metaData),
      }
    );

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.err || "Failed to update blog metadata");
    }

    console.log("Update Blog Meta Response:", result); // Debug response
    return result;
  } catch (error) {
    console.error("Error updating blog metadata:", error);
    return null;
  }
};
