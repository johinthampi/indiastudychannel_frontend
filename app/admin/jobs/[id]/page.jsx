"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/RichTextEditor";
import { useSession } from "next-auth/react";

export default function EditJob() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id;
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [jobData, setJobData] = useState(null);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [countries, setCountries] = useState([]);
  const [jobCategories, setJobCategories] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false); // Add this flag

  const [formData, setFormData] = useState({
    title: "",
    company_name: "",
    company_website: "",
    website: "",
    application_email: "",
    summary: "",
    full_description: "",
    bottom_description: "",
    city_id: "",
    state_id: "",
    country_id: "",
    address: "",
    pincode: "",
    source: "",
    last_date_to_apply: "",
    skills_required: "",
    experience_required: "",
    minimum_education: "",
    job_category_ids: [],
    meta_title: "",
    meta_description: "",
    user_id: session?.user?.id || "",
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      toast.error("You need to be logged in to access this page");
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (jobId) {
      fetchData();
    }
  }, [jobId]);

  // Create an axios instance with auth headers
  const api = axios.create({
    baseURL: "http://localhost:5001/api",
    headers: {
      Authorization: `Bearer ${session?.accessToken}`,
    },
  });

  const fetchData = async () => {
    try {
      // First fetch all states, categories, countries and cities
      const [
        statesResponse,
        categoriesResponse,
        countriesResponse,
        citiesResponse,
      ] = await Promise.all([
        axios.get("http://localhost:5001/api/states"),
        axios.get("http://localhost:5001/api/jobcategory"),
        axios.get("http://localhost:5001/api/countries"),
        axios.get("http://localhost:5001/api/cities"),
      ]);

      setStates(statesResponse.data);
      setJobCategories(categoriesResponse.data.categories || []);
      setCountries(countriesResponse.data.countries);
      setCities(citiesResponse.data.cities);

      // Then fetch the job data
      const jobResponse = await axios.get(
        `http://localhost:5001/api/jobs/${jobId}`
      );

      if (!jobResponse.data?.success) {
        toast.error("Job not found");
        router.push("/admin/jobs");
        return;
      }

      const job = jobResponse.data.data;
      setJobData(job);
      console.log(jobData);

      // Format date for input field (YYYY-MM-DD)
      let formattedDate = "";
      if (job.last_date_to_apply) {
        const date = new Date(job.last_date_to_apply);
        formattedDate = date.toISOString().split("T")[0];
      }

      // Get the first category ID if categories exist
      const categoryIds = job.categories?.map((cat) => cat.id.toString()) || [];
      setFormData({
        title: job.title || "",
        company_name: job.company_name || "",
        company_website: job.company_website || "",
        website: job.website || "",
        application_email: job.application_email || "",
        summary: job.summary || "",
        full_description: job.full_description || "",
        bottom_description: job.bottom_description || "",
        city_id: job.city_id ? job.city_id.toString() : "",
        state_id: job.state_id ? job.state_id.toString() : "",
        country_id: job.country_id ? job.country_id.toString() : "",
        address: job.address || "",
        pincode: job.pincode || "",
        source: job.source || "",
        last_date_to_apply: formattedDate,
        skills_required: job.skills_required || "",
        experience_required: job.experience_required || "",
        minimum_education: job.minimum_education || "",
        job_category_ids: categoryIds,
        meta_title: job.meta_title || "",
        meta_description: job.meta_description || "",
        user_id: session?.user?.id || "",
      });

      setLoading(false);
      setDataLoaded(true); // Set flag after data is loaded
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to fetch required data");
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleStateChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      state_id: value,
    }));
  };

  const handleCityChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      city_id: value,
    }));
  };

  const handleCountryChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      country_id: value,
    }));
  };

  const handleRichTextChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddCategory = (categoryId) => {
    if (!formData.job_category_ids.includes(categoryId)) {
      setFormData((prev) => ({
        ...prev,
        job_category_ids: [...prev.job_category_ids, categoryId],
      }));
    }
  };

  const handleRemoveCategory = (categoryId) => {
    setFormData((prev) => ({
      ...prev,
      job_category_ids: prev.job_category_ids.filter((id) => id !== categoryId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      const response = await api.put(`/jobs/${jobId}`, {
        ...formData,
        state_id: formData.state_id ? parseInt(formData.state_id) : null,
        city_id: formData.city_id ? parseInt(formData.city_id) : null,
        country_id: formData.country_id ? parseInt(formData.country_id) : null,
        categories: formData.job_category_ids.map((id) => parseInt(id)),
      });

      if (response.status === 200) {
        toast.success("Job updated successfully");
        router.push("/admin/jobs");
      } else {
        toast.error("Failed to update job");
        setLoading(false);
      }
    } catch (error) {
      console.error("Error updating job:", error);
      toast.error(error.response?.data?.err || "Failed to update job");
      setLoading(false);
    }
  };

  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg">Loading job data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Edit Job</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Job Title
              </label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Company Name
              </label>
              <Input
                name="company_name"
                value={formData.company_name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Company Website
              </label>
              <Input
                name="company_website"
                value={formData.company_website}
                onChange={handleInputChange}
                placeholder="https://company.com"
              />
              <small className="text-xs text-gray-500 mt-1">
                Please include full URL (e.g., https://example.com)
              </small>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Job Website
              </label>
              <Input
                name="website"
                value={formData.website}
                onChange={handleInputChange}
                placeholder="https://careers.company.com/job"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Application Email
              </label>
              <Input
                name="application_email"
                value={formData.application_email}
                onChange={handleInputChange}
                placeholder="careers@company.com"
                type="email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Summary</label>
              <RichTextEditor
                content={formData.summary}
                onChange={(value) => handleRichTextChange("summary", value)}
                className="min-h-[150px]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Full Description
              </label>
              <RichTextEditor
                content={formData.full_description}
                onChange={(value) =>
                  handleRichTextChange("full_description", value)
                }
                className="min-h-[200px]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Bottom Description
              </label>
              <RichTextEditor
                content={formData.bottom_description}
                onChange={(value) =>
                  handleRichTextChange("bottom_description", value)
                }
                className="min-h-[150px]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Job Categories
              </label>

              <div className="flex flex-wrap gap-2 mb-2">
                {formData.job_category_ids.map((categoryId) => {
                  const category = jobCategories.find(
                    (c) => c.id.toString() === categoryId
                  );
                  return category ? (
                    <span
                      key={categoryId}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center"
                    >
                      {category.name}
                      <button
                        type="button"
                        onClick={() => handleRemoveCategory(categoryId)}
                        className="ml-2 hover:text-red-500"
                      >
                        ×
                      </button>
                    </span>
                  ) : null;
                })}
              </div>

              <Select onValueChange={handleAddCategory} value="">
                <SelectTrigger>
                  <SelectValue placeholder="Select Job Category to Add" />
                </SelectTrigger>
                <SelectContent>
                  {jobCategories
                    .filter(
                      (category) =>
                        !formData.job_category_ids.includes(
                          category.id.toString()
                        )
                    )
                    .map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              {formData.job_category_ids.length === 0 && (
                <p className="text-sm text-gray-500">No categories selected</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Source</label>
              <Input
                name="source"
                value={formData.source}
                onChange={handleInputChange}
                placeholder="e.g. Company website, LinkedIn, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Last Date to Apply
              </label>
              <Input
                name="last_date_to_apply"
                value={formData.last_date_to_apply}
                onChange={handleDateChange}
                type="date"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Skills Required
              </label>
              <Input
                name="skills_required"
                value={formData.skills_required}
                onChange={handleInputChange}
                placeholder="e.g. JavaScript, React, Node.js"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Experience Required
              </label>
              <Input
                name="experience_required"
                value={formData.experience_required}
                onChange={handleInputChange}
                placeholder="e.g. 3-5 years"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Minimum Education
              </label>
              <Input
                name="minimum_education"
                value={formData.minimum_education}
                onChange={handleInputChange}
                placeholder="e.g. Bachelor's Degree"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Country</label>
              <div className="flex gap-2">
                <Select
                  value={formData.country_id}
                  onValueChange={handleCountryChange}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select Country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem
                        key={country.id}
                        value={country.id.toString()}
                      >
                        {country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">State</label>
              <div className="flex gap-2">
                <Select
                  value={formData.state_id}
                  onValueChange={handleStateChange}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select State" />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map((state) => (
                      <SelectItem key={state.id} value={state.id.toString()}>
                        {state.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">City</label>
              <div className="flex gap-2">
                <Select
                  value={formData.city_id}
                  onValueChange={handleCityChange}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select City" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city.id} value={city.id.toString()}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Address</label>
              <Textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="h-20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Pincode</label>
              <Input
                name="pincode"
                value={formData.pincode}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Meta Title
              </label>
              <Input
                name="meta_title"
                value={formData.meta_title}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Meta Description
              </label>
              <Textarea
                name="meta_description"
                value={formData.meta_description}
                onChange={handleInputChange}
                className="min-h-[150px]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/jobs")}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Updating..." : "Update Job"}
          </Button>
        </div>
      </form>
    </div>
  );
}
