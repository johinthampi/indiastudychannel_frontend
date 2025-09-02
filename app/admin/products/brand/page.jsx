"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";

const brands = [
  {
    id: 1,
    name: "BrandX",
    image: "/images/brand1.jpg",
  },
  {
    id: 2,
    name: "BrandY",
    image: "/images/brand2.jpg",
  },
  {
    id: 3,
    name: "BrandZ",
    image: "/images/brand3.jpg",
  },
];

function BrandListing() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredBrands = brands.filter((brand) =>
    brand.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col space-y-8">
        {/* Header */}
        <div className="bg-white filter-box rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-800">Brand List</h1>
          <p className="text-gray-600 mt-1">Manage your brands</p>
        </div>

        {/* Search and Actions */}
        <div className="flex justify-between items-center">
          <Input
            type="text"
            placeholder="Search brands..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-sm"
          />
          <Button onClick={() => router.push("/admin/products/brand/create")}>
            Add Brand
          </Button>
        </div>

        {/* Brands Table */}
        <div className="bg-white filter-box rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBrands.map((brand) => (
                <TableRow key={brand.id}>
                  <TableCell>{brand.id}</TableCell>
                  <TableCell>
                    <div className="w-10 h-10 rounded-full overflow-hidden">
                      <Image
                        src={brand.image}
                        alt={brand.name}
                        width={40}
                        height={40}
                        className="object-cover"
                      />
                    </div>
                  </TableCell>
                  <TableCell>{brand.name}</TableCell>
                  <TableCell className="text-center space-x-2">
                    <Button size="sm" variant="ghost">
                      Edit
                    </Button>
                    <Button size="sm" variant="destructive">
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

export default BrandListing;
