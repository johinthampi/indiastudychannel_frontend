"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "react-hot-toast";

const ImportDataPage = () => {
  const [domain, setDomain] = useState("");
  const [module, setModule] = useState("");
  const [startId, setStartId] = useState("");
  const [count, setCount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [lastId, setLastId] = useState("123"); // Replace with actual last ID state

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate inputs
    if (!domain || !module || !startId || !count) {
      toast.error("Please fill all fields");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/import/blogs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domain,
            module,
            startId,
            count,
          }),
          credentials: "include", // Including credentials
        }
      );

      const data = await response.json();

      if (response.ok) {
        toast.success(data.msg);
        setLastId(data.last_id); // Update last ID
      } else {
        toast.error(data.err || "Something went wrong!");
      }
    } catch (error) {
      toast.error("Error submitting form: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 min-h-screen">
      {/* Main Content */}
      <Card className="max-w-2xl mx-auto filter-box">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Import Data</CardTitle>
        </CardHeader>
        <CardContent>
          <form id="route-form" className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Website Link
              </label>
              <Input
                id="domain"
                required
                minLength="3"
                placeholder="Website Link"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
              />
              <p className="text-red-600 text-sm" id="domainError"></p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Module
              </label>
              <Select
                required
                value={module}
                onValueChange={(value) => setModule(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select module" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blogs">Blogs</SelectItem>
                  <SelectItem value="career">Career</SelectItem>
                  <SelectItem value="services">Services</SelectItem>
                  <SelectItem value="forums">Forums</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  StartID
                </label>
                <Input
                  id="startID"
                  placeholder="StartID"
                  value={startId}
                  onChange={(e) => setStartId(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Count
                </label>
                <Input
                  id="count"
                  placeholder="Count"
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Fetch"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Last Data Info */}
      <div
        id="lastdata"
        className="fixed top-5 right-5 bg-cyan-600 flex items-center text-white rounded-lg py-2 px-3 gap-x-5"
      >
        <img src="/task.svg" className="h-7 w-7" alt="task" />
        <p id="lastdata-id">Last Entered ID: {lastId}</p>
      </div>

      {/* Warning Message */}
      <div
        id="warning-msg"
        className="fixed top-5 right-5 bg-yellow-500 flex items-center hidden text-white rounded-lg py-2 px-3 gap-x-5"
      >
        <img src="/warning.svg" className="h-7 w-7" alt="warning" />
        <p>Please Do Not Refresh The Page</p>
      </div>

      {/* Success Message */}
      <div id="success" className="fixed bottom-10 right-5 z-10 hidden">
        <div className="bg-green-600 text-white rounded-lg shadow-lg flex items-center gap-x-3 px-6 py-3 w-full max-w-sm">
          <img src="/success.svg" className="h-7 w-7" alt="success" />
          <p id="success-msg" className="text-sm font-semibold">
            Query Run Successfully, 0 Rows Affected
          </p>
        </div>
      </div>

      {/* Error Message */}
      <div id="error" className="fixed bottom-10 right-5 z-10 hidden">
        <div className="bg-red-600 text-white rounded-lg shadow-lg w-full flex items-center px-6 py-3 gap-x-3 max-w-sm">
          <img src="/error.svg" className="h-7 w-7" alt="success" />
          <p id="error-msg" className="text-sm font-semibold">
            Query Run Failed, Something Went Wrong!
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImportDataPage;
