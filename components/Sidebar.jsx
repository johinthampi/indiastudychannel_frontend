import { useState, useEffect } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";

const Sidebar = ({ isOpen, onClose, blog, onSave }) => {
  const [metaTitle, setMetaTitle] = useState(blog?.meta_title || "");
  const [metaDescription, setMetaDescription] = useState(
    blog?.metaDescription || ""
  );
  const [metaKeywords, setMetaKeywords] = useState(blog?.meta_keywords || "");

  useEffect(() => {
    if (isOpen) {
      setMetaTitle(blog?.meta_title || "");
      setMetaDescription(blog?.meta_description || "");
      setMetaKeywords(blog?.meta_keywords || "");
    }
  }, [isOpen, blog]);

  const handleSave = () => {
    onSave({
      metaTitle,
      metaDescription,
      metaKeywords,
    });
    onClose();
  };

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="max-w-2xl h-screen ml-auto">
        <div className="p-6">
          <DrawerHeader className="flex justify-between items-center">
            <div>
              <DrawerTitle> Meta Data</DrawerTitle>
              <DrawerDescription>Update the meta information</DrawerDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </DrawerHeader>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Meta Title
              </label>
              <Input
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Meta Description
              </label>
              <Textarea
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                rows="5"
                className="mt-1"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Meta Keywords
              </label>
              <Textarea
                value={metaKeywords}
                onChange={(e) => setMetaKeywords(e.target.value)}
                rows="3"
                className="mt-1"
              />
            </div>
          </div>

          <DrawerFooter className="mt-8">
            <Button
              onClick={() => {
                onSave({
                  metaTitle,
                  metaDescription,
                  metaKeywords,
                });
                onClose();
              }}
              className="w-full"
            >
              Save
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default Sidebar;
