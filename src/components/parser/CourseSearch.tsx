"use client";

import { API_URL, BASE_URL } from "@/src/config/config";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Department = {
  name: string;
  slug: string;
};

export default function CourseSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["course-search", debouncedQuery],
    queryFn: async ({ signal }): Promise<Department[]> => {
      const response = await fetch(
        `${API_URL}programs/search?query=${encodeURIComponent(debouncedQuery)}`,
        { signal },
      );

      if (!response.ok) throw new Error("Failed to fetch");

      const result = await response.json();
      return result.departments ?? [];
    },
    enabled: !!debouncedQuery,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="search-box input_group" ref={containerRef}>
      <input
        type="text"
        placeholder="Search Courses"
        value={searchQuery}
        className="search_input"
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
      />
      <img src="/images/icons/search.png" alt="search icon" className="search_icon" />

      {/* dropdown */}
      {isOpen && debouncedQuery && (
        <div
          className="absolute top-full left-0 w-full bg-white rounded shadow mt-2 max-h-[30rem] overflow-y-auto z-50"
          style={{ fontFamily: "var(--font-tasa)" }}
        >
          {isLoading && <p className="no_course text-[2rem] text-center">Loading...</p>}

          {isError && (
            <p className="no_course text-[2rem] text-red-500 text-center">Something went wrong</p>
          )}

          {data?.length === 0 && (
            <p className="no_course text-[2rem] text-center">No courses found</p>
          )}

          {data?.map((department) => (
            <div
              key={department.slug}
              className="courses_lists hover:bg-gray-100 cursor-pointer last:border-none"
            >
              <Link
                href={`${BASE_URL}academics/departments/${department.slug}`}
                onClick={() => setIsOpen(false)}
              >
                {department.name}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}