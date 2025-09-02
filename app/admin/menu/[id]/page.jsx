"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  RefreshCw,
  MenuSquare,
  FileText,
  ListTree,
  LayoutGrid,
  Link,
  ArrowLeft,
} from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

// Sortable Item Component (unchanged from CreateMenuPage)
const SortableItem = ({
  item,
  level,
  onRemove,
  onToggle,
  expandedItem,
  onUpdate,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    marginLeft: `${level * 20}px`,
    width: `calc(100% - ${level * 20}px)`,
    backgroundColor: level > 0 ? "#f9fafb" : "white",
    borderLeft: level > 0 ? `2px solid #e5e7eb` : "none",
  };
  const index = item.tempIndex;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="border rounded-sm p-2 mb-2"
      {...attributes}
      {...listeners}
    >
      <div className="flex justify-between items-center cursor-move">
        <div className="flex items-center space-x-3 flex-1">
          <button
            type="button"
            onClick={() => onToggle(index)}
            className="flex items-center focus:outline-none"
          >
            {expandedItem === index ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
            <span className="ml-2 font-medium">
              {item.linkText || "Untitled Link"}
            </span>
          </button>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(item.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {expandedItem === index && (
        <div className="mt-4 space-y-4 px-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Link Text</Label>
              <Input
                value={item.linkText}
                onChange={(e) => onUpdate(item.id, "linkText", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>URL</Label>
              <Input
                value={item.url}
                onChange={(e) => onUpdate(item.id, "url", e.target.value)}
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Icon Class</Label>
              <Input
                value={item.iconClass}
                onChange={(e) => onUpdate(item.id, "iconClass", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Image Link</Label>
              <Input
                value={item.imageLink}
                onChange={(e) => onUpdate(item.id, "imageLink", e.target.value)}
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Priority</Label>
              <Input
                type="number"
                value={item.priority}
                onChange={(e) => onUpdate(item.id, "priority", e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2 pt-6">
              <Checkbox
                id={`newWindow-${item.id}`}
                checked={item.newWindow}
                onCheckedChange={(checked) =>
                  onUpdate(item.id, "newWindow", checked)
                }
              />
              <Label htmlFor={`newWindow-${item.id}`}>Open in new window</Label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function UpdateMenuPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { id } = useParams(); // Get menu ID from URL params
  const [formData, setFormData] = useState({
    menuName: "",
    position: "",
    menuTitle: "",
    menuItems: [],
  });
  const [currentMenuItem, setCurrentMenuItem] = useState({
    linkText: "",
    imageLink: "",
    iconClass: "",
    url: "",
    priority: "",
    newWindow: false,
  });
  const [expandedItem, setExpandedItem] = useState(null);
  const [pages, setPages] = useState([]);
  const [selectedPages, setSelectedPages] = useState([]);
  const [isPagesLoading, setIsPagesLoading] = useState(false);
  const [isPagesDropdownOpen, setIsPagesDropdownOpen] = useState(false);
  const [staticPages, setStaticPages] = useState([]);
  const [selectedStaticPages, setSelectedStaticPages] = useState([]);
  const [isStaticPagesLoading, setIsStaticPagesLoading] = useState(false);
  const [isStaticPagesDropdownOpen, setIsStaticPagesDropdownOpen] =
    useState(false);
  const [isCustomLinksOpen, setIsCustomLinksOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor)
  );

  // Fetch menu data on mount
  useEffect(() => {
    const fetchMenu = async () => {
      if (!session?.accessToken || !id) return;
      setIsLoading(true);
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/new/menu/${id}`,
          {
            withCredentials: true,
            headers: { Authorization: `Bearer ${session.accessToken}` },
          }
        );
        const menuData = response.data.data;
        // Ensure menuItems have IDs for DnD
        const menuItemsWithIds = menuData.menuItems.map((item, index) => ({
          ...item,
          id: item.id || `${Date.now()}-${index}`, // Fallback ID if not present
        }));
        setFormData({
          menuName: menuData.menuName,
          position: menuData.position,
          menuTitle: menuData.menuTitle,
          menuItems: menuItemsWithIds,
        });
      } catch (error) {
        console.error("Error fetching menu:", error);
        toast.error("Failed to load menu data");
        router.push("/admin/menu");
      } finally {
        setIsLoading(false);
      }
    };
    fetchMenu();
  }, [session, id, router]);

  const handleDragEnd = (event) => {
    const { active, over, delta } = event;
    if (!over || active.id === over.id) return;

    const items = JSON.parse(JSON.stringify(formData.menuItems));
    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);
    const movedItem = items[oldIndex];

    items.splice(oldIndex, 1);
    const threshold = 30;
    const deltaX = delta.x;
    const topLevelCount = items.filter(
      (item) => item.level === 0 || !item.level
    ).length;

    if (deltaX > threshold && newIndex > 0) {
      const parentItem = items[newIndex - 1];
      if (topLevelCount <= 1 && (!movedItem.level || movedItem.level === 0)) {
        movedItem.level = 0;
        movedItem.parentId = null;
        items.splice(newIndex, 0, movedItem);
      } else {
        movedItem.level = (parentItem.level || 0) + 1;
        movedItem.parentId = parentItem.id;
        items.splice(newIndex, 0, movedItem);
      }
    } else {
      const overItem =
        items.find((item) => item.id === over.id) || items[newIndex];
      movedItem.level = overItem ? overItem.level || 0 : 0;
      movedItem.parentId =
        overItem && movedItem.level > 0 ? overItem.parentId : null;
      items.splice(newIndex, 0, movedItem);
    }

    const finalTopLevelCount = items.filter(
      (item) => item.level === 0 || !item.level
    ).length;
    if (finalTopLevelCount === 0 && items.length > 0) {
      items[0].level = 0;
      items[0].parentId = null;
    }

    items.forEach((item) => {
      if (item.level > 0) {
        const parentExists = items.some(
          (potentialParent) => potentialParent.id === item.parentId
        );
        if (!parentExists) {
          item.level = 0;
          item.parentId = null;
        }
      }
    });

    setFormData({ ...formData, menuItems: items });
  };

  const updateMenuItem = (id, field, value) => {
    setFormData({
      ...formData,
      menuItems: formData.menuItems.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  const fetchPages = async () => {
    setIsPagesLoading(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/pages`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${session?.accessToken}` },
        }
      );
      setPages(response.data.pages || []);
    } catch (error) {
      console.error("Error fetching pages:", error);
      toast.error("Failed to fetch pages");
    } finally {
      setIsPagesLoading(false);
    }
  };

  const fetchStaticPages = async () => {
    setIsStaticPagesLoading(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/staticpages`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${session?.accessToken}` },
        }
      );
      setStaticPages(response.data.pages || []);
    } catch (error) {
      console.error("Error fetching static pages:", error);
      toast.error("Failed to fetch static pages");
    } finally {
      setIsStaticPagesLoading(false);
    }
  };

  const handlePagesDropdownToggle = () => {
    const newState = !isPagesDropdownOpen;
    setIsPagesDropdownOpen(newState);
    if (newState && pages.length === 0) fetchPages();
  };

  const handleStaticPagesDropdownToggle = () => {
    const newState = !isStaticPagesDropdownOpen;
    setIsStaticPagesDropdownOpen(newState);
    if (newState && staticPages.length === 0) fetchStaticPages();
  };

  const handlePageSelection = (pageId) => {
    setSelectedPages((prev) =>
      prev.includes(pageId)
        ? prev.filter((id) => id !== pageId)
        : [...prev, pageId]
    );
  };

  const handleStaticPageSelection = (pageId) => {
    setSelectedStaticPages((prev) =>
      prev.includes(pageId)
        ? prev.filter((id) => id !== pageId)
        : [...prev, pageId]
    );
  };

  const addSelectedPagesToMenu = () => {
    if (selectedPages.length === 0) {
      toast.error("Please select at least one page to add");
      return;
    }
    const newMenuItems = selectedPages.map((pageId) => {
      const page = pages.find((p) => p.id === pageId);
      return {
        linkText: page.title,
        url: `/pages/${page.slug}`,
        priority: "",
        newWindow: false,
        imageLink: "",
        iconClass: "",
        id: `${Date.now()}-${pageId}`,
        level: 0,
        parentId: null,
      };
    });
    setFormData({
      ...formData,
      menuItems: [...formData.menuItems, ...newMenuItems],
    });
    setSelectedPages([]);
    toast.success(`Added ${newMenuItems.length} pages to menu`);
  };

  const addSelectedStaticPagesToMenu = () => {
    if (selectedStaticPages.length === 0) {
      toast.error("Please select at least one static page to add");
      return;
    }
    const newMenuItems = selectedStaticPages.map((pageId) => {
      const page = staticPages.find((p) => p.id === pageId);
      return {
        linkText: page.title,
        url: `/pages/${page.slug}`,
        priority: "",
        newWindow: false,
        imageLink: "",
        iconClass: "",
        id: `${Date.now()}-${pageId}`,
        level: 0,
        parentId: null,
      };
    });
    setFormData({
      ...formData,
      menuItems: [...formData.menuItems, ...newMenuItems],
    });
    setSelectedStaticPages([]);
    toast.success(`Added ${newMenuItems.length} static pages to menu`);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCurrentMenuItem({
      ...currentMenuItem,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const addMenuItem = () => {
    if (!currentMenuItem.url) {
      toast.error("URL is required to add a menu item.");
      return;
    }
    const newItem = {
      ...currentMenuItem,
      id: Date.now().toString(),
      level: 0,
      parentId: null,
    };
    setFormData({ ...formData, menuItems: [...formData.menuItems, newItem] });
    setCurrentMenuItem({
      linkText: "",
      imageLink: "",
      iconClass: "",
      url: "",
      priority: "",
      newWindow: false,
    });
  };

  const removeMenuItem = (id) => {
    setFormData({
      ...formData,
      menuItems: formData.menuItems.filter((item) => item.id !== id),
    });
    if (expandedItem === id) setExpandedItem(null);
  };

  const toggleItemDetails = (index) => {
    setExpandedItem(expandedItem === index ? null : index);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.menuName || !formData.menuTitle || !formData.position) {
      toast.error("Menu Name, Menu Title, and Position are required.");
      return;
    }
    try {
      await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/new/menu/${id}`,
        formData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      toast.success("Menu updated successfully!");
      router.push("/admin/menu");
    } catch (error) {
      console.error("Error updating menu:", error);
      toast.error("Failed to update menu");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading menu data...</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="mb-4 flex items-center space-x-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/admin/menu")}
          className="text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Menus
        </Button>
        <span className="text-gray-500">/</span>
      </div>
      <Card className="shadow-lg">
        <CardHeader className="bg-gray-100/40">
          <CardTitle className="text-2xl font-semibold text-gray-800 flex items-center">
            <MenuSquare className="mr-2" /> Update Menu
          </CardTitle>
          <CardDescription>Modify an existing navigation menu</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-700 flex items-center">
                  Basic Information
                </h3>
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Menu Name</Label>
                      <Input
                        value={formData.menuName}
                        onChange={(e) =>
                          setFormData({ ...formData, menuName: e.target.value })
                        }
                        placeholder="Enter menu name"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Menu Title</Label>
                      <Input
                        value={formData.menuTitle}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            menuTitle: e.target.value,
                          })
                        }
                        placeholder="Enter display title"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Position</Label>
                    <Select
                      value={formData.position}
                      onValueChange={(value) =>
                        setFormData({ ...formData, position: value })
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select menu position" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="main menu">Main Menu</SelectItem>
                        <SelectItem value="footer menu">Footer Menu</SelectItem>
                        <SelectItem value="header side menu">
                          Header Side Menu
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <Separator className="my-12" />

            <div className="grid md:grid-cols-2 gap-8 mt-6">
              <div className="space-y-2">
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={handlePagesDropdownToggle}
                    className="w-full text-left text-lg font-medium text-gray-700 flex justify-between items-center"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="h-5 w-5" /> Pages
                    </span>
                    {isPagesDropdownOpen ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out space-y-4 ${
                      isPagesDropdownOpen ? "max-h-[500px]" : "max-h-0"
                    }`}
                  >
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium">Select Pages</h4>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={fetchPages}
                          disabled={isPagesLoading}
                        >
                          <RefreshCw
                            className={`h-4 w-4 ${
                              isPagesLoading ? "animate-spin" : ""
                            }`}
                          />{" "}
                          Refresh
                        </Button>
                      </div>
                      {isPagesLoading ? (
                        <div className="text-center py-4">
                          <p>Loading pages...</p>
                        </div>
                      ) : pages.length === 0 ? (
                        <div className="text-center py-4">
                          <p>No pages found</p>
                        </div>
                      ) : (
                        <div className="max-h-64 overflow-y-auto space-y-2 pb-2">
                          {pages.map((page) => (
                            <div
                              key={page.id}
                              className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded"
                            >
                              <Checkbox
                                id={`page-${page.id}`}
                                checked={selectedPages.includes(page.id)}
                                onCheckedChange={() =>
                                  handlePageSelection(page.id)
                                }
                              />
                              <Label
                                htmlFor={`page-${page.id}`}
                                className="flex-1 cursor-pointer"
                              >
                                {page.title}
                              </Label>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="mt-4">
                        <Button
                          type="button"
                          className="bg-blue-500 hover:bg-blue-400 flex items-center justify-center gap-2"
                          onClick={addSelectedPagesToMenu}
                          disabled={
                            selectedPages.length === 0 || isPagesLoading
                          }
                        >
                          <Plus className="h-4 w-4" /> Add Selected Pages to
                          Menu
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
                <Separator />
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={handleStaticPagesDropdownToggle}
                    className="w-full text-left text-lg font-medium text-gray-700 flex justify-between items-center"
                  >
                    <span className="flex items-center gap-2">
                      <LayoutGrid className="h-5 w-5" /> Static Pages
                    </span>
                    {isStaticPagesDropdownOpen ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out space-y-4 ${
                      isStaticPagesDropdownOpen ? "max-h-[500px]" : "max-h-0"
                    }`}
                  >
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium">Select Static Pages</h4>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={fetchStaticPages}
                          disabled={isStaticPagesLoading}
                        >
                          <RefreshCw
                            className={`h-4 w-4 ${
                              isStaticPagesLoading ? "animate-spin" : ""
                            }`}
                          />{" "}
                          Refresh
                        </Button>
                      </div>
                      {isStaticPagesLoading ? (
                        <div className="text-center py-4">
                          <p>Loading static pages...</p>
                        </div>
                      ) : staticPages.length === 0 ? (
                        <div className="text-center py-4">
                          <p>No static pages found</p>
                        </div>
                      ) : (
                        <div className="max-h-64 overflow-y-auto space-y-2 pb-2">
                          {staticPages.map((page) => (
                            <div
                              key={page.id}
                              className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded"
                            >
                              <Checkbox
                                id={`static-page-${page.id}`}
                                checked={selectedStaticPages.includes(page.id)}
                                onCheckedChange={() =>
                                  handleStaticPageSelection(page.id)
                                }
                              />
                              <Label
                                htmlFor={`static-page-${page.id}`}
                                className="flex-1 cursor-pointer"
                              >
                                {page.title}
                              </Label>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="mt-4">
                        <Button
                          type="button"
                          className="bg-blue-500 hover:bg-blue-400 flex items-center justify-center gap-2"
                          onClick={addSelectedStaticPagesToMenu}
                          disabled={
                            selectedStaticPages.length === 0 ||
                            isStaticPagesLoading
                          }
                        >
                          <Plus className="h-4 w-4" /> Add Selected Static Pages
                          to Menu
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
                <Separator />
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setIsCustomLinksOpen(!isCustomLinksOpen)}
                    className="w-full text-left text-lg font-medium text-gray-700 flex justify-between items-center"
                  >
                    <span className="flex items-center gap-2">
                      <Link className="h-5 w-5" /> Custom Links
                    </span>
                    {isCustomLinksOpen ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out space-y-4 ${
                      isCustomLinksOpen ? "max-h-[1000px]" : "max-h-0"
                    }`}
                  >
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Link Text</Label>
                        <Input
                          name="linkText"
                          value={currentMenuItem.linkText}
                          onChange={handleChange}
                          placeholder="Enter link text"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>URL</Label>
                        <Input
                          name="url"
                          value={currentMenuItem.url}
                          onChange={handleChange}
                          placeholder="https://example.com"
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Icon Class</Label>
                        <Input
                          name="iconClass"
                          value={currentMenuItem.iconClass}
                          onChange={handleChange}
                          placeholder="fa-home"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Image Link</Label>
                        <Input
                          name="imageLink"
                          value={currentMenuItem.imageLink}
                          onChange={handleChange}
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Priority</Label>
                        <Input
                          type="number"
                          name="priority"
                          value={currentMenuItem.priority}
                          onChange={handleChange}
                          placeholder="1"
                        />
                      </div>
                      <div className="flex items-center space-x-2 pt-6">
                        <Checkbox
                          id="newWindow"
                          name="newWindow"
                          checked={currentMenuItem.newWindow}
                          onCheckedChange={(checked) =>
                            setCurrentMenuItem({
                              ...currentMenuItem,
                              newWindow: checked,
                            })
                          }
                        />
                        <Label htmlFor="newWindow">Open in new window</Label>
                      </div>
                    </div>
                    <Button
                      type="button"
                      className="bg-blue-500 hover:bg-blue-400 flex items-center justify-center gap-2"
                      onClick={addMenuItem}
                      disabled={!currentMenuItem.url}
                    >
                      <Plus className="h-4 w-4" /> Add Custom Link to Menu
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-0 border-l border-gray-200 px-10 py-4">
                <h3 className="text-lg font-medium text-gray-700 flex items-center mb-3">
                  <ListTree className="mr-2" /> Menu Items
                </h3>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={formData.menuItems.map((item) => item.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {formData.menuItems.length === 0 ? (
                      <div className="text-center py-4">
                        <p className="text-gray-500">No menu items added yet</p>
                      </div>
                    ) : (
                      formData.menuItems.map((item, index) => (
                        <SortableItem
                          key={item.id}
                          item={{ ...item, tempIndex: index }}
                          level={item.level || 0}
                          onRemove={removeMenuItem}
                          onToggle={toggleItemDetails}
                          expandedItem={expandedItem}
                          onUpdate={updateMenuItem}
                        />
                      ))
                    )}
                  </SortableContext>
                </DndContext>
              </div>
            </div>

            <div className="mt-8">
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-white"
              >
                Update Menu
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
