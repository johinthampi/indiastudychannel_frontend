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

const products = [
  {
    id: 1,
    name: "Awesome T-Shirt",
    image: "/images/tshirt.jpg",
    brand: "BrandX",
    price: 29.99,
  },
  {
    id: 2,
    name: "Cool Jeans",
    image: "/images/jeans.jpg",
    brand: "BrandY",
    price: 59.99,
  },
  {
    id: 3,
    name: "Stylish Sneakers",
    image: "/images/sneakers.jpg",
    brand: "BrandZ",
    price: 89.99,
  },
];

function ProductListPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col space-y-8">
        {/* Header */}
        <div className="bg-white filter-box rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-800">Product List</h1>
          <p className="text-gray-600 mt-1">Manage your products</p>
        </div>

        {/* Search and Actions */}
        <div className="flex justify-between items-center">
          <Input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-sm"
          />
          <Button onClick={() => router.push("/admin/products/create")}>
            Add Product
          </Button>
        </div>

        {/* Products Table */}
        <div className="bg-white filter-box rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>{product.id}</TableCell>
                  <TableCell>
                    <div className="w-10 h-10 rounded-full overflow-hidden">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={40}
                        height={40}
                        className="object-cover"
                      />
                    </div>
                  </TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>{product.brand}</TableCell>
                  <TableCell className="text-right">${product.price}</TableCell>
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

export default ProductListPage;
