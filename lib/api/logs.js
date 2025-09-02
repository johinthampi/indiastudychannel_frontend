const API_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export const getLogFiles = async () => {
  const response = await fetch(`${API_BASE_URL}/api/logs`);
  if (!response.ok) {
    throw new Error("Failed to fetch log files");
  }
  return response.json();
};

export const getLogFileContent = async (filename) => {
  const response = await fetch(`${API_BASE_URL}/api/logs/${filename}`);
  if (!response.ok) {
    throw new Error("Failed to fetch log content");
  }
  return response.json();
};

export const deleteLogFile = async (filename) => {
  const response = await fetch(`${API_BASE_URL}/api/logs/${filename}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete log file");
  }
  return response.json();
};

export const deleteAllLogs = async () => {
  const response = await fetch(`${API_BASE_URL}/api/logs`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete all log files");
  }
  return response.json();
};
