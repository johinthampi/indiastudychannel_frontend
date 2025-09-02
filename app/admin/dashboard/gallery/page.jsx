"use client";
import { useSession } from "next-auth/react";
import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/ConfirmModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Trash2,
  Plus,
  Home,
  FolderOpen,
  Upload,
  X,
  ChevronRight,
  Menu,
  Image,
  MoreVertical,
  Edit,
  MoveRight,
} from "lucide-react";

export default function Gallery() {
  const { data: session } = useSession();
  const [files, setFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedMedia, setUploadedMedia] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [folders, setFolders] = useState([]);
  const [newFolderName, setNewFolderName] = useState("");
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [draggedOverFolder, setDraggedOverFolder] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedMediaId, setSelectedMediaId] = useState(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [viewMode, setViewMode] = useState("grid"); // grid or list

  const [contextMenu, setContextMenu] = useState(null);
  const [renamingFolderId, setRenamingFolderId] = useState(null);
  const [renameFolderName, setRenameFolderName] = useState("");
  const contextMenuRef = useRef(null);

  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleteType, setDeleteType] = useState(null);

  // Fetch existing uploaded media and folders
  useEffect(() => {
    const fetchData = async () => {
      if (!session) return;
      try {
        setIsLoading(true);
        const url = currentFolder
          ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/gallery/folders/${currentFolder.id}/media`
          : `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/upload/gallery`;
        const [mediaResponse, foldersResponse] = await Promise.all([
          fetch(url, {
            credentials: "include",
            headers: { Authorization: `Bearer ${session.accessToken}` },
          }),
          fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/gallery/folders`,
            {
              credentials: "include",
              headers: { Authorization: `Bearer ${session.accessToken}` },
            }
          ),
        ]);

        if (!mediaResponse.ok || !foldersResponse.ok) {
          throw new Error("Failed to fetch data");
        }

        const mediaData = await mediaResponse.json();
        const foldersData = await foldersResponse.json();
        setUploadedMedia(mediaData.data || []);
        setFolders(foldersData.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load gallery data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [session, currentFolder]);

  const fetchFolderMedia = async (folderId) => {
    if (!session) return;
    try {
      setIsLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/gallery/folders/${folderId}/media`,
        {
          credentials: "include",
          headers: { Authorization: `Bearer ${session.accessToken}` },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch folder media");
      }

      const data = await response.json();
      setUploadedMedia(data.data || []);
      setCurrentFolder(folders.find((f) => f.id === folderId));
    } catch (error) {
      console.error("Error fetching folder media:", error);
      toast.error("Failed to load folder contents");
    } finally {
      setIsLoading(false);
    }
  };

  const goBackToRoot = async () => {
    if (!session) return;
    try {
      setIsLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/upload/gallery`,
        {
          credentials: "include",
          headers: { Authorization: `Bearer ${session.accessToken}` },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch media");
      }

      const data = await response.json();
      setUploadedMedia(data.data || []);
      setCurrentFolder(null);
      setSelectedMedia([]);
    } catch (error) {
      console.error("Error fetching media:", error);
      toast.error("Failed to load media");
    } finally {
      setIsLoading(false);
    }
  };

  // Open confirmation modal for media or folder
  const confirmDelete = (id, type) => {
    setDeleteTargetId(id);
    setDeleteType(type);
    setIsConfirmOpen(true);
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles([...files, ...selectedFiles]);
    const urls = selectedFiles.map((file) => URL.createObjectURL(file));
    setPreviewUrls([...previewUrls, ...urls]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles([...files, ...droppedFiles]);
    const urls = droppedFiles.map((file) => URL.createObjectURL(file));
    setPreviewUrls([...previewUrls, ...urls]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleRemoveFile = (index) => {
    const newFiles = files.filter((_, i) => i !== index);
    const newPreviewUrls = previewUrls.filter((_, i) => i !== index);
    URL.revokeObjectURL(previewUrls[index]);
    setFiles(newFiles);
    setPreviewUrls(newPreviewUrls);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error("No files selected for upload");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    files.forEach((file) => formData.append("media", file));
    if (currentFolder) {
      formData.append("folder_id", currentFolder.id);
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/upload/gallery`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
          headers: { Authorization: `Bearer ${session.accessToken}` },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "File upload failed");
      }

      const result = await response.json();
      setUploadedMedia([...result.media, ...uploadedMedia]);
      setFiles([]);
      setPreviewUrls([]);
      toast.success("Files uploaded successfully!");
    } catch (error) {
      console.error("Error uploading files:", error);
      toast.error(error.message || "File upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  // Handle delete action (Media or Folder)
  const handleDelete = async () => {
    if (!deleteTargetId || !deleteType) return;

    const url =
      deleteType === "media"
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/gallery/${deleteTargetId}`
        : `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/gallery/folders/${deleteTargetId}`;

    try {
      const response = await fetch(url, {
        method: "DELETE",
        credentials: "include",
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });

      if (!response.ok) throw new Error(`Failed to delete ${deleteType}`);

      if (deleteType === "media") {
        setUploadedMedia(
          uploadedMedia.filter((media) => media.id !== deleteTargetId)
        );
        setSelectedMedia((prev) => prev.filter((id) => id !== deleteTargetId));
      } else {
        setFolders(folders.filter((folder) => folder.id !== deleteTargetId));
        if (currentFolder?.id === deleteTargetId) {
          setCurrentFolder(null);
          goBackToRoot();
        }
      }

      toast.success(
        `${
          deleteType.charAt(0).toUpperCase() + deleteType.slice(1)
        } deleted successfully`
      );
    } catch (error) {
      console.error(`Error deleting ${deleteType}:`, error);
      toast.error(`Failed to delete ${deleteType}`);
    }

    setIsConfirmOpen(false);
    setDeleteTargetId(null);
    setDeleteType(null);
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) {
      toast.error("Folder name cannot be empty");
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/gallery/folders`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: newFolderName }),
        }
      );

      if (!response.ok) throw new Error("Failed to create folder");
      const newFolder = await response.json();
      setFolders([...folders, newFolder.data]);
      setNewFolderName("");
      setIsFolderDialogOpen(false);
      toast.success("Album created successfully");
    } catch (error) {
      console.error("Error creating folder:", error);
      toast.error("Failed to create album");
    }
  };

  const handleDragStart = (e, mediaId) => {
    e.dataTransfer.setData("text/plain", mediaId);
  };

  const handleFolderDragOver = (e, folderId) => {
    e.preventDefault();
    setDraggedOverFolder(folderId);
  };

  const handleFolderDragLeave = () => {
    setDraggedOverFolder(null);
  };

  const handleFolderDrop = async (e, folderId) => {
    e.preventDefault();
    const mediaId = e.dataTransfer.getData("text/plain");
    setDraggedOverFolder(null);
    await moveMedia([mediaId], folderId);
  };

  const handleSelectMedia = (mediaId) => {
    setSelectedMedia((prev) =>
      prev.includes(mediaId)
        ? prev.filter((id) => id !== mediaId)
        : [...prev, mediaId]
    );
  };

  const handleMoveSelected = async (folderId) => {
    if (selectedMedia.length === 0) {
      toast.error("No media selected");
      return;
    }
    await moveMedia(selectedMedia, folderId);
    setSelectedMedia([]);
  };

  const moveMedia = async (mediaIds, folderId) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/gallery/move`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ mediaIds, folderId: folderId || null }),
        }
      );

      if (!response.ok) throw new Error("Failed to move media");
      setUploadedMedia(
        uploadedMedia.filter((media) => !mediaIds.includes(media.id))
      );
      toast.success("Media moved successfully");
    } catch (error) {
      console.error("Error moving media:", error);
      toast.error("Failed to move media");
    }
  };

  const handleMoveToRoot = async () => {
    if (selectedMedia.length === 0) {
      toast.error("No media selected");
      return;
    }
    await moveMedia(selectedMedia, null);
    setSelectedMedia([]);
  };

  const isVideo = (fileUrl) => /\.(mp4|webm|ogg|mov)$/i.test(fileUrl);

  const handleContextMenu = (e, folder) => {
    e.preventDefault();
    setContextMenu({
      x: e.pageX,
      y: e.pageY,
      folderId: folder.id,
      folderName: folder.name,
    });
  };

  const handleRenameFolder = async () => {
    if (!renameFolderName.trim()) {
      toast.error("Folder name cannot be empty");
      setRenamingFolderId(null);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/gallery/folders/${renamingFolderId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: renameFolderName }),
        }
      );

      if (!response.ok) throw new Error("Failed to rename folder");
      const updatedFolder = await response.json();
      setFolders(
        folders.map((f) =>
          f.id === renamingFolderId
            ? { ...f, name: updatedFolder.data.name }
            : f
        )
      );
      if (currentFolder?.id === renamingFolderId) {
        setCurrentFolder({ ...currentFolder, name: updatedFolder.data.name });
      }
      toast.success("Album renamed successfully");
    } catch (error) {
      console.error("Error renaming folder:", error);
      toast.error("Failed to rename album");
    } finally {
      setRenamingFolderId(null);
      setRenameFolderName("");
      setContextMenu(null);
    }
  };

  const handleClickOutside = (e) => {
    if (contextMenuRef.current && !contextMenuRef.current.contains(e.target)) {
      setContextMenu(null);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const toggleSidebar = () => {
    setShowSidebar(!showSidebar);
  };

  const toggleViewMode = () => {
    setViewMode(viewMode === "grid" ? "list" : "grid");
  };

  const selectAllMedia = () => {
    if (selectedMedia.length === uploadedMedia.length) {
      setSelectedMedia([]);
    } else {
      setSelectedMedia(uploadedMedia.map((media) => media.id));
    }
  };

  return (
    <>
      <div className="w-full">
        {/* Top Header */}
        <header className="bg-white w-full">
          <div className="container mx-auto py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={toggleSidebar}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-full"
                  aria-label="Toggle sidebar"
                >
                  <Menu size={20} />
                </button>
                <h1 className="text-xl font-semibold text-gray-800">
                  Media Library
                </h1>
              </div>
              <div className="flex items-center space-x-2">
                {selectedMedia.length > 0 && (
                  <span className="text-sm text-gray-600 mr-2">
                    {selectedMedia.length} selected
                  </span>
                )}
                <button
                  onClick={toggleViewMode}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                  title={`Switch to ${
                    viewMode === "grid" ? "list" : "grid"
                  } view`}
                >
                  {viewMode === "grid" ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6h16M4 12h16M4 18h16"
                      />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                      />
                    </svg>
                  )}
                </button>
                {selectedMedia.length > 0 && (
                  <button
                    onClick={() => confirmDelete(selectedMedia, "media")}
                    className="flex items-center px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                  >
                    <Trash2 size={16} className="mr-1" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className=" py-2 w-full mx-auto">
          <div className="flex flex-row gap-2 w-full">
            {showSidebar && (
              <div className="w-64 bg-white filter-box rounded-lg flex-shrink-0">
                <div className="p-4 border-b">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-medium text-gray-800">
                      Albums
                    </h2>
                    <button
                      onClick={() => setIsFolderDialogOpen(true)}
                      className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                      title="Create new album"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>

                <div className="p-2 max-h-screen overflow-y-auto">
                  {/* All Media */}
                  <div
                    onClick={goBackToRoot}
                    onDragOver={(e) => handleFolderDragOver(e, null)}
                    onDragLeave={handleFolderDragLeave}
                    onDrop={(e) => handleFolderDrop(e, null)}
                    className={`p-3 rounded-lg flex justify-between items-center transition-colors ${
                      draggedOverFolder === null
                        ? "bg-blue-50 border border-blue-100"
                        : "hover:bg-gray-50"
                    } ${
                      currentFolder === null
                        ? "bg-blue-100 text-blue-800"
                        : "text-gray-700"
                    } cursor-pointer`}
                  >
                    <div className="flex items-center">
                      <Home size={16} className="mr-3" />
                      <span className="font-medium">All Media</span>
                    </div>
                    {selectedMedia.length > 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveToRoot();
                        }}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded-full"
                        title="Move selected to All Media"
                      >
                        <MoveRight size={14} />
                      </button>
                    )}
                  </div>

                  {/* Folder List */}
                  {folders.length === 0 ? (
                    <div className="p-4 text-sm text-gray-500 text-center my-4">
                      No albums created yet
                    </div>
                  ) : (
                    <div className="mt-2 space-y-1">
                      {folders.map((folder) => (
                        <div
                          key={folder.id}
                          onContextMenu={(e) => handleContextMenu(e, folder)}
                          onClick={() => fetchFolderMedia(folder.id)}
                          onDragOver={(e) => handleFolderDragOver(e, folder.id)}
                          onDragLeave={handleFolderDragLeave}
                          onDrop={(e) => handleFolderDrop(e, folder.id)}
                          className={`p-3 rounded-lg flex justify-between items-center transition-colors ${
                            draggedOverFolder === folder.id
                              ? "bg-blue-50 border border-blue-100"
                              : "hover:bg-gray-50"
                          } ${
                            currentFolder?.id === folder.id
                              ? "bg-blue-100 text-blue-800"
                              : "text-gray-700"
                          } cursor-pointer group`}
                        >
                          <div className="flex items-center flex-grow min-w-0">
                            <FolderOpen
                              size={16}
                              className="mr-3 flex-shrink-0 text-yellow-500"
                            />
                            {renamingFolderId === folder.id ? (
                              <input
                                type="text"
                                value={renameFolderName}
                                onChange={(e) =>
                                  setRenameFolderName(e.target.value)
                                }
                                onBlur={handleRenameFolder}
                                onKeyPress={(e) =>
                                  e.key === "Enter" && handleRenameFolder()
                                }
                                className="flex-1 px-2 py-1 border border-gray-300 rounded-md text-sm"
                                autoFocus
                                onClick={(e) => e.stopPropagation()}
                              />
                            ) : (
                              <span className="font-medium truncate">
                                {folder.name || "Unnamed Album"}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                            {selectedMedia.length > 0 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMoveSelected(folder.id);
                                }}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded-full mr-1"
                                title="Move selected to this folder"
                              >
                                <MoveRight size={14} />
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setRenamingFolderId(folder.id);
                                setRenameFolderName(folder.name);
                              }}
                              className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full mr-1"
                              title="Rename album"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                confirmDelete(folder.id, "folder");
                              }}
                              className="p-1 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full"
                              title="Delete album"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
            {/* Context Menu */}
            {contextMenu && (
              <div
                ref={contextMenuRef}
                className="absolute bg-white filter-box rounded-lg py-1 z-50 overflow-hidden w-40 border border-gray-100"
                style={{ top: contextMenu.y, left: contextMenu.x }}
              >
                <button
                  onClick={() => {
                    setRenamingFolderId(contextMenu.folderId);
                    setRenameFolderName(contextMenu.folderName);
                    setContextMenu(null);
                  }}
                  className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Edit size={14} className="mr-2" />
                  Rename
                </button>
                <button
                  onClick={() => {
                    confirmDelete(contextMenu.folderId, "folder");
                    setContextMenu(null);
                  }}
                  className="flex items-center w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} className="mr-2" />
                  Delete
                </button>
              </div>
            )}
            {/* Main Content */}
            <div className="flex-1 w-full">
              {/* Breadcrumb Navigation */}
              <div className="bg-white w-full rounded-lg filter-box  p-4 mb-6">
                <div className="flex items-center">
                  <button
                    onClick={goBackToRoot}
                    className={`text-gray-600 hover:text-blue-600 flex items-center ${
                      !currentFolder ? "font-semibold text-blue-600" : ""
                    }`}
                  >
                    <Home size={16} className="mr-1" />
                    Home
                  </button>
                  {currentFolder && (
                    <>
                      <ChevronRight size={16} className="mx-2 text-gray-400" />
                      <span className="font-semibold text-gray-800">
                        {currentFolder.name}
                      </span>
                    </>
                  )}
                </div>

                {selectedMedia.length > 0 && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">
                        {selectedMedia.length}
                      </span>{" "}
                      items selected
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={selectAllMedia}
                        className="px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        {selectedMedia.length === uploadedMedia.length
                          ? "Deselect All"
                          : "Select All"}
                      </button>
                      <button
                        onClick={() => setSelectedMedia([])}
                        className="px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Drop Zone */}
              <div
                className={`border-2 border-dashed filter-box  rounded-lg p-8 text-center cursor-pointer transition-colors mb-4 bg-white w-full ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-blue-400"
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => document.getElementById("file-input").click()}
              >
                <div className="flex flex-col items-center">
                  <div
                    className={`rounded-full p-4 mb-4 ${
                      isDragging
                        ? "bg-blue-100 text-blue-500"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Upload size={24} />
                  </div>
                  <p className="mb-2 text-base font-medium text-gray-700">
                    <span className="text-blue-600">Click to upload</span> or
                    drag and drop
                  </p>
                  <p className="text-sm text-gray-500">
                    PNG, JPG, GIF, MP4 up to 10MB
                  </p>
                  {currentFolder && (
                    <div className="flex items-center mt-4 px-3 py-2 bg-blue-50 rounded-full text-sm text-blue-700">
                      <FolderOpen size={14} className="mr-2" />
                      Uploading to:{" "}
                      <span className="font-medium ml-1">
                        {currentFolder.name}
                      </span>
                    </div>
                  )}
                </div>
                <input
                  id="file-input"
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*,video/*"
                />
              </div>

              {/* Preview Gallery */}
              {previewUrls.length > 0 && (
                <div className="bg-white filter-box rounded-lg p-6 mb-6 w-full">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-medium text-gray-800">
                      Selected Files ({previewUrls.length})
                    </h2>
                    <button
                      onClick={() => {
                        setFiles([]);
                        setPreviewUrls([]);
                      }}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {previewUrls.map((url, index) => (
                      <div
                        key={index}
                        className="group relative bg-gray-100 rounded-lg overflow-hidden shadow-sm hover:shadow-md"
                      >
                        <div className="aspect-square">
                          <img
                            src={url}
                            alt={`Preview ${index}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <button
                          onClick={() => handleRemoveFile(index)}
                          className="absolute top-2 right-2 bg-white bg-opacity-70 rounded-full p-1 text-gray-700 hover:text-red-500"
                        >
                          <X size={16} />
                        </button>
                        <div className="p-2">
                          <p className="text-xs text-gray-500 truncate">
                            {files[index]?.name}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleUpload}
                    disabled={isUploading}
                    className={`mt-4 w-full px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isUploading
                        ? "bg-blue-300 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                  >
                    {isUploading
                      ? "Uploading..."
                      : `Upload ${previewUrls.length} files`}
                  </button>
                </div>
              )}

              {/* Uploaded Media Gallery */}
              <div className="bg-white filter-box rounded-lg p-6 w-full">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-medium text-gray-800">
                    {currentFolder ? `${currentFolder.name} ` : "All Media"}
                  </h2>
                  {uploadedMedia.length > 0 && (
                    <button
                      onClick={selectAllMedia}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      {selectedMedia.length === uploadedMedia.length
                        ? "Deselect All"
                        : "Select All"}
                    </button>
                  )}
                </div>

                {isLoading ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : uploadedMedia.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <Image size={48} className="mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">
                      No media found in this location
                    </p>
                    <p className="text-sm text-gray-400 mt-2">
                      {currentFolder
                        ? "Upload files to this folder or drag and drop files here"
                        : "Upload files or create albums to organize your media"}
                    </p>
                  </div>
                ) : (
                  <div
                    className={`${
                      viewMode === "grid"
                        ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
                        : "space-y-2"
                    }`}
                  >
                    {uploadedMedia.map((media) => (
                      <div
                        key={media.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, media.id)}
                        className={`group relative bg-gray-100 rounded-lg overflow-hidden shadow-sm hover:shadow-md ${
                          selectedMedia.includes(media.id)
                            ? "ring-2 ring-blue-500"
                            : ""
                        } ${
                          viewMode === "list"
                            ? "flex items-center p-2"
                            : "aspect-square"
                        }`}
                      >
                        <div
                          onClick={() => handleSelectMedia(media.id)}
                          className={`cursor-pointer ${
                            viewMode === "list"
                              ? "flex items-center flex-grow"
                              : ""
                          }`}
                        >
                          <div
                            className={`${
                              viewMode === "list" ? "w-16 h-16 mr-4" : "w-full"
                            }`}
                          >
                            {isVideo(media.file_url) ? (
                              <video
                                src={media.file_url}
                                className={`${
                                  viewMode === "list"
                                    ? "w-16 h-16 object-cover rounded-lg"
                                    : "w-full h-full object-cover"
                                }`}
                                controls
                              />
                            ) : (
                              <img
                                src={media.file_url}
                                alt={media.media_name}
                                className={`${
                                  viewMode === "list"
                                    ? "w-16 h-16 object-cover rounded-lg"
                                    : "w-full h-full object-cover"
                                }`}
                              />
                            )}
                          </div>
                          <div className="p-2 flex-grow">
                            <p className="text-sm text-gray-700 truncate">
                              {media.media_name || "Untitled"}
                            </p>
                            {viewMode === "list" && (
                              <p className="text-xs text-gray-500">
                                {new Date(
                                  media.created_at
                                ).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            confirmDelete(media.id, "media");
                          }}
                          className="absolute top-2 right-2 bg-white bg-opacity-70 rounded-full p-1 text-gray-700 hover:text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Folder Creation Dialog */}
      <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-900">
              Create New Album
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Album Name"
              className="w-full"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsFolderDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button className="bg-orange-500" onClick={handleCreateFolder}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDelete}
        message={`Are you sure you want to delete this ${deleteType}? This action cannot be undone.`}
      />
    </>
  );
}
