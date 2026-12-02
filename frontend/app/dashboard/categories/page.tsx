import type { Metadata } from "next";
import CategoryBreakdown from "@/components/dashboard/category-breakdown";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return <CategoryBreakdown />;
}
