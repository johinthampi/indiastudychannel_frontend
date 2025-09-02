"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useSession } from "next-auth/react";

export default function AddJob() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [countries, setCountries] = useState([]);
  const [jobCategories, setJobCategories] = useState([]);
  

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

  // Create axios instance with auth headers
  const createApiInstance = (token) => {
    return axios.create({
      baseURL: "http://localhost:5001/api",
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    });
  };

  useEffect(() => {
    if (status === "unauthenticated") {
      toast.error("You need to be logged in to access this page");
      //router.push("admin/login");
    } else if (status === "authenticated") {
      fetchData();
    }
  }, [status, router]);

  const fetchData = async () => {
    if (!session?.accessToken) {
      toast.error("Session token missing. Please log in again.");
      //router.push("admin/login");
      return;
    }

    try {
      const api = createApiInstance(session.user.accessToken);
      const [statesResponse, categoriesResponse, countriesResponse, citiesResponse] = await Promise.all([
        api.get("/states"),
        api.get("/jobcategory"),
        api.get("/countries"),
        api.get("/cities"),
      ]);

      setStates(Array.isArray(statesResponse.data) ? statesResponse.data : []);
      setJobCategories(
        Array.isArray(categoriesResponse.data.categories)
          ? categoriesResponse.data.categories
          : []
      );
      setCountries(
        Array.isArray(countriesResponse.data.countries)
          ? countriesResponse.data.countries
          : []
      );
      setCities(
        Array.isArray(citiesResponse.data.cities)
          ? citiesResponse.data.cities
          : []
      );

      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      if (error.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        router.push("/login");
      } else {
        toast.error("Failed to fetch required data");
      }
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
      city_id: "", // Reset city when state changes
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
      state_id: "", // Reset state when country changes
      city_id: "", // Reset city when country changes
    }));
  };

  // const handleCategoryChange = (value) => {
  //   setFormData((prev) => ({
  //     ...prev,
  //     job_category_id: value,
  //   }));
  // };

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

    if (!session?.user?.id) {
      toast.error("You must be logged in to update a university");
      return;
    }

    try {
      setLoading(true);
      const api = createApiInstance(session.user.accessToken);
      const response = await api.post("/jobs", {
        ...formData,
        state_id: formData.state_id ? parseInt(formData.state_id) : null,
        city_id: formData.city_id ? parseInt(formData.city_id) : null,
        country_id: formData.country_id ? parseInt(formData.country_id) : null,
        categories: formData.job_category_ids.map((id) => parseInt(id)),
        posted_date: new Date().toISOString(),
        user_id: session?.user?.id || null,
      });

      if (response.status === 201) {
        toast.success("Job added successfully");
        router.push("/admin/jobs");
      } else {
        toast.error("Failed to add job");
        setLoading(false);
      }
    } catch (error) {
      console.error("Error adding job:", error);
      toast.error(error.response?.data?.err || "Failed to add job");
      setLoading(false);
    }
  };

  

  if (loading || status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Add New Job</h1>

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
  <label className="block text-sm font-medium mb-2">Job Categories</label>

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
            !formData.job_category_ids.includes(category.id.toString())
        )
        .map((category) => (
          <SelectItem key={category.id} value={category.id.toString()}>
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
                    {Array.isArray(countries) && countries.length > 0 ? (
                      countries.map((country) => (
                        <SelectItem
                          key={country.id}
                          value={country.id.toString()}
                        >
                          {country.name}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="0" disabled>
                        No countries available
                      </SelectItem>
                    )}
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
                  disabled={!formData.country_id}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select State" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(states) &&
                    states.length > 0 &&
                    formData.country_id ? (
                      states
                        .filter(
                          (state) =>
                            state.country_id === parseInt(formData.country_id)
                        )
                        .map((state) => (
                          <SelectItem
                            key={state.id}
                            value={state.id.toString()}
                          >
                            {state.name}
                          </SelectItem>
                        ))
                    ) : (
                      <SelectItem value="0" disabled>
                        No states available
                      </SelectItem>
                    )}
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
                  disabled={!formData.state_id}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select City" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(cities) &&
                    cities.length > 0 &&
                    formData.state_id ? (
                      cities
                        .filter(
                          (city) => city.state_id === parseInt(formData.state_id)
                        )
                        .map((city) => (
                          <SelectItem
                            key={city.id}
                            value={city.id.toString()}
                          >
                            {city.name}
                          </SelectItem>
                        ))
                    ) : (
                      <SelectItem value="0" disabled>
                        No cities available
                      </SelectItem>
                    )}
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
            {loading ? "Adding..." : "Add Job"}
          </Button>
        </div>
      </form>
    </div>
  );
}