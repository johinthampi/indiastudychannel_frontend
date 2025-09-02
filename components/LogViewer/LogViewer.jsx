// src/app/admin/logs/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  getLogFiles,
  getLogFileContent,
  deleteLogFile,
  deleteAllLogs,
} from "@/lib/api/logs";
import Link from "next/link";
import {
  Trash2,
  RefreshCw,
  FileText,
  AlertCircle,
  Calendar,
  Code,
  Database,
  Shield,
  CheckCircle,
  Server,
} from "lucide-react";

export default function LogViewer() {
  const { data: session } = useSession();
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");

  useEffect(() => {
    if (session) fetchLogFiles();
  }, [session]);

  const fetchLogFiles = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getLogFiles();
      setFiles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching log files:", err);
      setError(err.message);
      setFiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewFile = async (filename) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getLogFileContent(filename);
      setSelectedFile(filename);
      setLogs(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFile = async (filename) => {
    if (!confirm(`Are you sure you want to delete ${filename}?`)) return;

    try {
      await deleteLogFile(filename);
      if (selectedFile === filename) {
        setSelectedFile(null);
        setLogs([]);
      }
      await fetchLogFiles();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteAll = async () => {
    if (!confirm("Are you sure you want to delete ALL log files?")) return;

    try {
      await deleteAllLogs();
      setSelectedFile(null);
      setLogs([]);
      await fetchLogFiles();
    } catch (err) {
      setError(err.message);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "Database":
        return <Database size={16} className="text-blue-600" />;
      case "Authentication":
        return <Shield size={16} className="text-purple-600" />;
      case "Validation":
        return <CheckCircle size={16} className="text-green-600" />;
      case "API":
        return <Server size={16} className="text-yellow-600" />;
      default:
        return <AlertCircle size={16} className="text-gray-600" />;
    }
  };

  const getTypeClasses = (type) => {
    switch (type) {
      case "Database":
        return "bg-blue-50 text-blue-800 border-blue-200";
      case "Authentication":
        return "bg-purple-50 text-purple-800 border-purple-200";
      case "Validation":
        return "bg-green-50 text-green-800 border-green-200";
      case "API":
        return "bg-yellow-50 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-50 text-gray-800 border-gray-200";
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      searchTerm === "" ||
      JSON.stringify(log).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "All" || log.type === filterType;
    return matchesSearch && matchesType;
  });

  // Get unique log types
  const logTypes = ["All", ...new Set(logs.map((log) => log.type))];

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
          <AlertCircle size={48} className="mx-auto mb-4 text-amber-500" />
          <h2 className="text-2xl font-bold mb-4 text-gray-800">
            Access Restricted
          </h2>
          <p className="text-gray-600 mb-6">
            You need administrator privileges to view system logs.
          </p>
          <Link
            href="/login"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition-colors"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-[750px]">
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Application Logs</h1>
          <button
            onClick={fetchLogFiles}
            className="flex items-center gap-2 bg-blue-50 text-blue-700 hover:bg-blue-100 px-4 py-2 rounded-md transition-colors"
            disabled={isLoading}
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                  <FileText size={18} />
                  Log Files
                </h2>
                <button
                  onClick={handleDeleteAll}
                  disabled={files.length === 0 || isLoading}
                  className={`p-2 rounded-md ${
                    files.length === 0 || isLoading
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-red-50 text-red-600 hover:bg-red-100"
                  }`}
                  title="Delete all log files"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {isLoading && files.length === 0 ? (
                <div className="flex justify-center items-center py-8">
                  <RefreshCw size={24} className="animate-spin text-gray-400" />
                </div>
              ) : error ? (
                <div className="p-4 bg-red-50 text-red-600 text-sm">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle size={16} />
                    <span className="font-medium">Error loading log files</span>
                  </div>
                  <p>{error}</p>
                </div>
              ) : files.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  <p className="mb-2">No log files found</p>
                  <p className="text-sm">
                    Log files will appear here when errors occur
                  </p>
                </div>
              ) : (
                <ul className="max-h-[calc(100vh-240px)] overflow-y-auto divide-y divide-gray-100">
                  {files.map((file) => (
                    <li key={file.name} className="hover:bg-gray-50">
                      <div className="flex items-center px-4 py-3">
                        <button
                          onClick={() => handleViewFile(file.name)}
                          className={`flex-1 text-left truncate ${
                            selectedFile === file.name
                              ? "font-medium text-blue-700"
                              : "text-gray-700"
                          }`}
                        >
                          {file.name}
                        </button>
                        <button
                          onClick={() => handleDeleteFile(file.name)}
                          className="ml-2 p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50"
                          title="Delete file"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full">
              {selectedFile ? (
                <>
                  <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                        <FileText size={18} />
                        {selectedFile}
                      </h2>
                      <span className="text-sm text-gray-500">
                        {logs.length} {logs.length === 1 ? "entry" : "entries"}
                      </span>
                    </div>

                    <div className="flex flex-col md:flex-row gap-3 md:items-center">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search logs..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full md:w-48 pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                        {searchTerm && (
                          <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            ×
                          </button>
                        )}
                      </div>

                      <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="py-1.5 px-3 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      >
                        {logTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {isLoading ? (
                    <div className="flex justify-center items-center py-12">
                      <RefreshCw
                        size={32}
                        className="animate-spin text-gray-400"
                      />
                    </div>
                  ) : error ? (
                    <div className="p-6 bg-red-50 text-red-600">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertCircle size={20} />
                        <span className="font-medium">
                          Error loading log content
                        </span>
                      </div>
                      <p>{error}</p>
                    </div>
                  ) : filteredLogs.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <p className="mb-2">No logs match your filters</p>
                      {searchTerm && (
                        <p className="text-sm">Try changing your search term</p>
                      )}
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100 max-h-[calc(100vh-240px)] overflow-y-auto">
                      {filteredLogs.map((log, index) => (
                        <div key={index} className="p-4 hover:bg-gray-50">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-3">
                              <span className="flex items-center gap-1 text-sm text-gray-500">
                                <Calendar size={14} />
                                {log.timestamp}
                              </span>

                              {log.route && (
                                <span className="flex items-center gap-1 text-sm bg-gray-100 px-2 py-0.5 rounded">
                                  <Code size={14} />
                                  <span className="font-mono">
                                    {log.method} {log.route}
                                  </span>
                                </span>
                              )}
                            </div>

                            <div
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${getTypeClasses(
                                log.type
                              )}`}
                            >
                              {getTypeIcon(log.type)}
                              {log.type}
                            </div>
                          </div>

                          <div className="mt-3 p-3 bg-gray-50 rounded-md border border-gray-200">
                            <div className="flex items-start gap-2">
                              <AlertCircle
                                size={16}
                                className="text-red-500 mt-0.5"
                              />
                              <div>
                                <p className="font-medium text-red-600 mb-1">
                                  {log.error.name}: {log.error.message}
                                </p>
                                {log.error.stack && (
                                  <pre className="mt-2 p-3 bg-gray-900 text-gray-100 rounded text-xs overflow-x-auto">
                                    {log.error.stack}
                                  </pre>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                  <FileText size={48} className="text-gray-300 mb-4" />
                  <h3 className="text-xl font-medium text-gray-700 mb-2">
                    No Log File Selected
                  </h3>
                  <p className="text-gray-500 max-w-md">
                    Select a log file from the sidebar to view detailed error
                    information
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
