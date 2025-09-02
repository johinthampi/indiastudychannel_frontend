"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, X } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import RichTextEditor from "@/components/RichTextEditor";
import { useSession } from "next-auth/react";
import { Badge } from "@/components/ui/badge";

export default function CourseForm({ params }) {
  const { data: session, status } = useSession();
  const unwrappedParams = use(params);
  const router = useRouter();
  const isEditMode = unwrappedParams.id !== "add";
  const [loading, setLoading] = useState(true);
  const [courseTypes, setCourseTypes] = useState([]);
  const [courseLevels, setCourseLevels] = useState([]);
  const [courseStreams, setCourseStreams] = useState([]);
  const [courseGroups, setCourseGroups] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [selectedCollegeIds, setSelectedCollegeIds] = useState([]);

  // New state for quick add forms
  const [newType, setNewType] = useState({ CourseType: "" });
  const [newLevel, setNewLevel] = useState({
    Course_Level_Name: "",
    Is_Active: true,
  });
  const [newStream, setNewStream] = useState({
    StreamName: "",
    Description: "",
    Description2: "",
    Filename: "",
    PageTitle: "",
    BrowserTitle: "",
    MetaKeywords: "",
    Summary: "",
    Meta_Title: "",
    Meta_Description: "",
  });
  const [newGroup, setNewGroup] = useState({
    Group_Name: "",
    Summary: "",
    Description: "",
    Description2: "",
    Filename: "",
    PageTitle: "",
    Meta_Title: "",
    Meta_Description: "",
    Meta_Keywords: "",
  });

  const [formData, setFormData] = useState({
    Course_Name: "",
    Course_Full_Name: "",
    Duration: "",
    Description: "",
    Summary: "",
    CourseStreamId: "",
    Course_Group_Id: "",
    Course_Category_Id: "",
    Course_Level_Id: "",
    CourseType_Id: "",
    Status: "active",
    Meta_Title: "",
    Meta_Description: "",
    Meta_Keywords: "",
    Page_Title: "",
    Search_Name: "",
    Slug: "",
    user_id: "",
  });

  // Check authentication status
  useEffect(() => {
    if (status === "unauthenticated") {
      toast.error("You need to be logged in to access this page");
      router.push("/login");
    }
  }, [status, router]);

  // Update formData with user_id when session changes
  useEffect(() => {
    if (session?.user?.id) {
      setFormData((prev) => ({
        ...prev,
        user_id: session.user.id,
      }));
    }
  }, [session]);

  const fetchCourseTypes = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/coursetypes");
      setCourseTypes(response.data.courseTypes || []);
    } catch (error) {
      console.error("Error fetching course types:", error);
      toast.error("Failed to fetch course types");
    }
  };

  const fetchColleges = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/college");
      setColleges(response.data.colleges || []);
    } catch (error) {
      console.error("Error fetching colleges:", error);
      toast.error("Failed to fetch colleges");
    }
  };

  const handleQuickAddType = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5001/api/coursetypes/add",
        newType
      );
      if (response.status === 201 || response.status === 200) {
        toast.success("Course type added successfully");
        await fetchCourseTypes();
        setNewType({ CourseType: "" });
      }
    } catch (error) {
      console.error("Error adding course type:", error);
      toast.error("Failed to add course type");
    }
  };

  const fetchCourseLevels = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/courselevels"
      );
      setCourseLevels(response.data.courseLevels || []);
    } catch (error) {
      console.error("Error fetching course levels:", error);
      toast.error("Failed to fetch course levels");
    }
  };

  const handleQuickAddLevel = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5001/api/courselevels/add",
        newLevel
      );
      if (response.status === 201 || response.status === 200) {
        toast.success("Course level added successfully");
        await fetchCourseLevels();
        setNewLevel({ Course_Level_Name: "", Is_Active: true });
      }
    } catch (error) {
      console.error("Error adding course level:", error);
      toast.error("Failed to add course level");
    }
  };

  const fetchCourseStreams = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/coursestreams"
      );
      setCourseStreams(response.data.streams || []);
    } catch (error) {
      console.error("Error fetching course streams:", error);
      toast.error("Failed to fetch course streams");
    }
  };

  const handleQuickAddStream = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5001/api/coursestreams/add",
        newStream
      );
      if (response.status === 201 || response.status === 200) {
        toast.success("Course stream added successfully");
        await fetchCourseStreams();
        setNewStream({
          StreamName: "",
          Description: "",
          Description2: "",
          Filename: "",
          PageTitle: "",
          BrowserTitle: "",
          MetaKeywords: "",
          Summary: "",
          Meta_Title: "",
          Meta_Description: "",
        });
      }
    } catch (error) {
      console.error("Error adding course stream:", error);
      toast.error("Failed to add course stream");
    }
  };

  const fetchCourseGroups = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/coursegroups"
      );
      setCourseGroups(response.data.groups || []);
    } catch (error) {
      console.error("Error fetching course groups:", error);
      toast.error("Failed to fetch course groups");
    }
  };

  const handleQuickAddGroup = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5001/api/coursegroups/add",
        newGroup
      );
      if (response.status === 201 || response.status === 200) {
        toast.success("Course group added successfully");
        await fetchCourseGroups();
        setNewGroup({
          Group_Name: "",
          Summary: "",
          Description: "",
          Description2: "",
          Filename: "",
          PageTitle: "",
          Meta_Title: "",
          Meta_Description: "",
          Meta_Keywords: "",
        });
      }
    } catch (error) {
      console.error("Error adding course group:", error);
      toast.error("Failed to add course group");
    }
  };

  useEffect(() => {
    fetchRelatedData();
    if (isEditMode) {
      fetchCourseData();
    } else {
      setLoading(false);
    }
  }, [isEditMode, unwrappedParams.id]);

  const fetchRelatedData = async () => {
    try {
      const [typeRes, levelRes, streamRes, groupRes, collegesRes] = await Promise.all([
        axios.get("http://localhost:5001/api/coursetypes"),
        axios.get("http://localhost:5001/api/courselevels"),
        axios.get("http://localhost:5001/api/coursestreams"),
        axios.get("http://localhost:5001/api/coursegroups"),
        axios.get("http://localhost:5001/api/college"),
      ]);

      setCourseTypes(typeRes.data.courseTypes || []);
      setCourseLevels(levelRes.data.courseLevels || []);
      setCourseStreams(streamRes.data.streams || []);
      setCourseGroups(groupRes.data.groups || []);
      setColleges(collegesRes.data.colleges || []);
    } catch (error) {
      console.error("Error fetching related data:", error);
      toast.error("Failed to fetch related data");
      setCourseTypes([]);
      setCourseLevels([]);
      setCourseStreams([]);
      setCourseGroups([]);
      setColleges([]);
    }
  };

  const fetchCourseData = async () => {
    try {
      console.log("Fetching course data for ID:", unwrappedParams.id);
      const response = await axios.get(
        `http://localhost:5001/api/courses/${unwrappedParams.id}`
      );
      const courseData = response.data.course;

      setFormData({
        ...courseData,
        CourseStreamId: courseData.CourseStreamId?.toString(),
        Course_Group_Id: courseData.Course_Group_Id?.toString(),
        Course_Category_Id: courseData.Course_Category_Id?.toString(),
        Course_Level_Id: courseData.Course_Level_Id?.toString(),
        CourseType_Id: courseData.CourseType_Id?.toString(),
        user_id: courseData.user_id || session?.user?.id || "",
      });

      if (courseData.colleges && courseData.colleges.length > 0) {
        setSelectedCollegeIds(courseData.colleges.map(college => college.id.toString()));
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching course:", error);
      toast.error("Failed to fetch course data");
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

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRichTextChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddCollege = (collegeId) => {
    if (!selectedCollegeIds.includes(collegeId)) {
      setSelectedCollegeIds([...selectedCollegeIds, collegeId]);
    }
  };

  const handleRemoveCollege = (collegeId) => {
    setSelectedCollegeIds(selectedCollegeIds.filter(id => id !== collegeId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const apiData = {
        ...formData,
        CourseStreamId: formData.CourseStreamId
          ? parseInt(formData.CourseStreamId)
          : null,
        Course_Group_Id: formData.Course_Group_Id
          ? parseInt(formData.Course_Group_Id)
          : null,
        Course_Category_Id: formData.Course_Category_Id
          ? parseInt(formData.Course_Category_Id)
          : null,
        Course_Level_Id: formData.Course_Level_Id
          ? parseInt(formData.Course_Level_Id)
          : null,
        CourseType_Id: formData.CourseType_Id
          ? parseInt(formData.CourseType_Id)
          : null,
        collegeIds: selectedCollegeIds.map(id => parseInt(id)),
        user_id: session.user.id,
      };

      const url = isEditMode
        ? `http://localhost:5001/api/courses/${unwrappedParams.id}`
        : "http://localhost:5001/api/courses/add";
      const method = isEditMode ? "put" : "post";

      const response = await axios[method](url, apiData);
      if (response.status === 200 || response.status === 201) {
        toast.success(
          `Course ${isEditMode ? "updated" : "created"} successfully`
        );
        router.push("/admin/courses");
      }
    } catch (error) {
      console.error("Error saving course:", error);
      toast.error("Failed to save course");
    }
  };

  const renderCollegeSelection = () => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Colleges
      </label>
      
      <div className="flex flex-wrap gap-2 mb-2">
        {selectedCollegeIds.map(collegeId => {
          const college = colleges.find(c => c.id.toString() === collegeId);
          return college ? (
            <Badge key={collegeId} className="flex items-center gap-1">
              {college.college_name}
              <button
                type="button"
                onClick={() => handleRemoveCollege(collegeId)}
                className="ml-1 rounded-full hover:bg-gray-200 p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ) : null;
        })}
      </div>
      
      <Select
        onValueChange={(value) => handleAddCollege(value)}
        value=""
      >
        <SelectTrigger>
          <SelectValue placeholder="Select College to Add" />
        </SelectTrigger>
        <SelectContent>
          {colleges
            .filter(college => !selectedCollegeIds.includes(college.id.toString()))
            .map((college) => (
              <SelectItem key={college.id} value={college.id.toString()}>
                {college.college_name}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
      
      {selectedCollegeIds.length === 0 && (
        <p className="text-sm text-gray-500">No colleges selected</p>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          {isEditMode ? "Edit Course" : "Add New Course"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Name *
                </label>
                <Input
                  name="Course_Name"
                  value={formData.Course_Name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Course Name
                </label>
                <Input
                  name="Course_Full_Name"
                  value={formData.Course_Full_Name}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration
                </label>
                <Input
                  name="Duration"
                  value={formData.Duration}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Type
                </label>
                <div className="flex gap-2">
                  <Select
                    value={formData.CourseType_Id?.toString()}
                    onValueChange={(value) =>
                      handleSelectChange("CourseType_Id", value)
                    }
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select Course Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {courseTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id.toString()}>
                          {type.CourseType}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="icon">
                        <PlusCircle className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Course Type</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Type Name
                          </label>
                          <Input
                            value={newType.CourseType}
                            onChange={(e) =>
                              setNewType({ CourseType: e.target.value })
                            }
                          />
                        </div>
                        <Button onClick={handleQuickAddType}>Add Type</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Level
                </label>
                <div className="flex gap-2">
                  <Select
                    value={formData.Course_Level_Id?.toString()}
                    onValueChange={(value) =>
                      handleSelectChange("Course_Level_Id", value)
                    }
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select Course Level" />
                    </SelectTrigger>
                    <SelectContent>
                      {courseLevels.map((level) => (
                        <SelectItem key={level.id} value={level.id.toString()}>
                          {level.Course_Level_Name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="icon">
                        <PlusCircle className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Course Level</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Level Name
                          </label>
                          <Input
                            value={newLevel.Course_Level_Name}
                            onChange={(e) =>
                              setNewLevel({
                                ...newLevel,
                                Course_Level_Name: e.target.value,
                              })
                            }
                          />
                        </div>
                        <Button onClick={handleQuickAddLevel}>Add Level</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Stream
                </label>
                <div className="flex gap-2">
                  <Select
                    value={formData.CourseStreamId?.toString()}
                    onValueChange={(value) =>
                      handleSelectChange("CourseStreamId", value)
                    }
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select Course Stream" />
                    </SelectTrigger>
                    <SelectContent>
                      {courseStreams.map((stream) => (
                        <SelectItem
                          key={stream.id}
                          value={stream.id.toString()}
                        >
                          {stream.StreamName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="icon">
                        <PlusCircle className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Add New Course Stream</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Stream Name *
                            </label>
                            <Input
                              value={newStream.StreamName}
                              onChange={(e) =>
                                setNewStream({
                                  ...newStream,
                                  StreamName: e.target.value,
                                })
                              }
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Page Title
                            </label>
                            <Input
                              value={newStream.PageTitle}
                              onChange={(e) =>
                                setNewStream({
                                  ...newStream,
                                  PageTitle: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Browser Title
                            </label>
                            <Input
                              value={newStream.BrowserTitle}
                              onChange={(e) =>
                                setNewStream({
                                  ...newStream,
                                  BrowserTitle: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Filename
                            </label>
                            <Input
                              value={newStream.Filename}
                              onChange={(e) =>
                                setNewStream({
                                  ...newStream,
                                  Filename: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Description
                            </label>
                            <RichTextEditor
                              content={newStream.Description}
                              onChange={(value) =>
                                setNewStream({
                                  ...newStream,
                                  Description: value,
                                })
                              }
                              className="min-h-[150px]"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Description 2
                            </label>
                            <RichTextEditor
                              content={newStream.Description2}
                              onChange={(value) =>
                                setNewStream({
                                  ...newStream,
                                  Description2: value,
                                })
                              }
                              className="min-h-[150px]"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Summary
                            </label>
                            <RichTextEditor
                              content={newStream.Summary}
                              onChange={(value) =>
                                setNewStream({
                                  ...newStream,
                                  Summary: value,
                                })
                              }
                              className="min-h-[100px]"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Meta Title
                            </label>
                            <Input
                              value={newStream.Meta_Title}
                              onChange={(e) =>
                                setNewStream({
                                  ...newStream,
                                  Meta_Title: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Meta Keywords
                            </label>
                            <Input
                              value={newStream.MetaKeywords}
                              onChange={(e) =>
                                setNewStream({
                                  ...newStream,
                                  MetaKeywords: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Meta Description
                            </label>
                            <Textarea
                              value={newStream.Meta_Description}
                              onChange={(e) =>
                                setNewStream({
                                  ...newStream,
                                  Meta_Description: e.target.value,
                                })
                              }
                              className="min-h-[100px]"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end pt-4">
                          <Button onClick={handleQuickAddStream}>
                            Add Stream
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Group
                </label>
                <div className="flex gap-2">
                  <Select
                    value={formData.Course_Group_Id?.toString()}
                    onValueChange={(value) =>
                      handleSelectChange("Course_Group_Id", value)
                    }
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select Course Group" />
                    </SelectTrigger>
                    <SelectContent>
                      {courseGroups.map((group) => (
                        <SelectItem key={group.id} value={group.id.toString()}>
                          {group.Group_Name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="icon">
                        <PlusCircle className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Add New Course Group</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Group Name *
                            </label>
                            <Input
                              value={newGroup.Group_Name}
                              onChange={(e) =>
                                setNewGroup({
                                  ...newGroup,
                                  Group_Name: e.target.value,
                                })
                              }
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Page Title
                            </label>
                            <Input
                              value={newGroup.PageTitle}
                              onChange={(e) =>
                                setNewGroup({
                                  ...newGroup,
                                  PageTitle: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Filename
                            </label>
                            <Input
                              value={newGroup.Filename}
                              onChange={(e) =>
                                setNewGroup({
                                  ...newGroup,
                                  Filename: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Meta Title
                            </label>
                            <Input
                              value={newGroup.Meta_Title}
                              onChange={(e) =>
                                setNewGroup({
                                  ...newGroup,
                                  Meta_Title: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Description
                            </label>
                            <RichTextEditor
                              content={newGroup.Description}
                              onChange={(value) =>
                                setNewGroup({
                                  ...newGroup,
                                  Description: value,
                                })
                              }
                              className="min-h-[150px]"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Description 2
                            </label>
                            <RichTextEditor
                              content={newGroup.Description2}
                              onChange={(value) =>
                                setNewGroup({
                                  ...newGroup,
                                  Description2: value,
                                })
                              }
                              className="min-h-[150px]"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Summary
                            </label>
                            <RichTextEditor
                              content={newGroup.Summary}
                              onChange={(value) =>
                                setNewGroup({
                                  ...newGroup,
                                  Summary: value,
                                })
                              }
                              className="min-h-[100px]"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Meta Description
                            </label>
                            <Textarea
                              value={newGroup.Meta_Description}
                              onChange={(e) =>
                                setNewGroup({
                                  ...newGroup,
                                  Meta_Description: e.target.value,
                                })
                              }
                              className="min-h-[100px]"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                              Meta Keywords
                            </label>
                            <Input
                              value={newGroup.Meta_Keywords}
                              onChange={(e) =>
                                setNewGroup({
                                  ...newGroup,
                                  Meta_Keywords: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>
                        <div className="flex justify-end pt-4">
                          <Button onClick={handleQuickAddGroup}>
                            Add Group
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <Select
                  value={formData.Status}
                  onValueChange={(value) => handleSelectChange("Status", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {renderCollegeSelection()}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <RichTextEditor
                  content={formData.Description}
                  onChange={(value) =>
                    handleRichTextChange("Description", value)
                  }
                  className="min-h-[200px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Summary
                </label>
                <RichTextEditor
                  content={formData.Summary}
                  onChange={(value) => handleRichTextChange("Summary", value)}
                  className="min-h-[150px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Page Title
                </label>
                <Input
                  name="Page_Title"
                  value={formData.Page_Title}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meta Title
                </label>
                <Input
                  name="Meta_Title"
                  value={formData.Meta_Title}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meta Description
                </label>
                <Textarea
                  name="Meta_Description"
                  value={formData.Meta_Description}
                  onChange={handleInputChange}
                  className="min-h-[100px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meta Keywords
                </label>
                <Input
                  name="Meta_Keywords"
                  value={formData.Meta_Keywords}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Slug
                </label>
                <Input
                  name="Slug"
                  value={formData.Slug}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/courses")}
            >
              Cancel
            </Button>
            <Button type="submit">
              {isEditMode ? "Update Course" : "Create Course"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}