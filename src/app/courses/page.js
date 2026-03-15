"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import api from "@/lib/api";
import toast from "react-hot-toast";
import {
  BookOpen,
  Search,
  Users,
  Clock,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function CoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");

  const categories = [
    "all",
    "programming",
    "design",
    "business",
    "marketing",
    "science",
    "language",
    "other",
  ];
  const levels = ["all", "beginner", "intermediate", "advanced"];

  useEffect(() => {
    fetchCourses();
    if (user?.role === "student") fetchEnrolledIds();
  }, [category, level, user]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const params = {};
      if (category && category !== "all") params.category = category;
      if (level && level !== "all") params.level = level;
      if (search) params.search = search;
      const res = await api.get("/courses", { params });
      setCourses(res.data.data);
    } catch (err) {
      console.error("Error fetching courses:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrolledIds = async () => {
    try {
      const res = await api.get("/enrollments");
      const ids = new Set(
        res.data.data.map((e) => e.courseId?._id || e.courseId),
      );
      setEnrolledIds(ids);
    } catch (err) {
      // silently fail
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  const handleEnroll = async (courseId) => {
    if (!user) {
      toast.error("Please login to enroll");
      return;
    }
    setEnrollingId(courseId);
    try {
      await api.post("/enrollments", { courseId });
      toast.success("Enrolled! You have 3 months access.");
      setEnrolledIds((prev) => new Set([...prev, courseId]));
    } catch (err) {
      toast.error(err.response?.data?.error || "Enrollment failed");
    } finally {
      setEnrollingId(null);
    }
  };

  const levelColors = {
    beginner: "bg-emerald-500/15 text-emerald-400",
    intermediate: "bg-blue-500/15 text-blue-400",
    advanced: "bg-red-500/15 text-red-400",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-white mb-2">Explore Courses</h1>
        <p className="text-gray-400">Discover courses to advance your career</p>
      </div>

      {/* Search & Filters */}
      <div className="glass-card p-4 mb-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="input-dark pl-11 w-full"
            />
          </form>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-dark sm:w-44 appearance-none cursor-pointer"
          >
            {categories.map((c) => (
              <option key={c} value={c} className="bg-gray-800">
                {c === "all"
                  ? "All Categories"
                  : c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="input-dark sm:w-40 appearance-none cursor-pointer"
          >
            {levels.map((l) => (
              <option key={l} value={l} className="bg-gray-800">
                {l === "all"
                  ? "All Levels"
                  : l.charAt(0).toUpperCase() + l.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="spinner" />
        </div>
      ) : courses.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-300 mb-2">
            No courses found
          </h3>
          <p className="text-gray-500">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {courses.map((course) => {
            const isEnrolled = enrolledIds.has(course._id);
            const isEnrolling = enrollingId === course._id;
            return (
              <div
                key={course._id}
                className="glass-card glass-card-hover overflow-hidden group transition-all duration-300 flex flex-col"
              >
                {/* Thumbnail */}
                <div className="relative h-44 bg-gradient-to-br from-violet-600/20 to-indigo-600/20 flex items-center justify-center overflow-hidden">
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-14 h-14 text-violet-400/30" />
                  )}
                  <div className="absolute top-3 right-3">
                    <span
                      className={`badge text-xs ${levelColors[course.level] || "bg-gray-500/15 text-gray-400"}`}
                    >
                      {course.level}
                    </span>
                  </div>
                  {/* Enrolled badge on thumbnail */}
                  {isEnrolled && (
                    <div className="absolute top-3 left-3 flex items-center gap-1 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-medium px-2 py-1 rounded-lg">
                      <CheckCircle className="w-3 h-3" /> Enrolled
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 space-y-4 flex flex-col flex-1">
                  <div>
                    <span className="text-xs font-medium text-violet-400 uppercase tracking-wider">
                      {course.category}
                    </span>
                    <h3 className="text-lg font-semibold text-white mt-1 line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-sm text-gray-400 mt-2 line-clamp-2">
                      {course.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {course.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {course.enrollmentCount}{" "}
                      enrolled
                    </span>
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" /> {course.totalLessons}{" "}
                      lessons
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-auto">
                    <div>
                      {course.price > 0 ? (
                        <span className="text-xl font-bold text-white">
                          ${course.price}
                        </span>
                      ) : (
                        <span className="text-lg font-bold text-emerald-400">
                          Free
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/courses/${course._id}`}
                        className="btn-secondary text-xs px-4 py-2"
                      >
                        Details
                      </Link>
                      {user?.role === "student" &&
                        (isEnrolled ? (
                          <Link
                            href={`/courses/${course._id}`}
                            className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-medium hover:bg-emerald-500/25 transition-all"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Enrolled
                          </Link>
                        ) : (
                          <button
                            onClick={() => handleEnroll(course._id)}
                            disabled={isEnrolling}
                            className="btn-primary text-xs px-4 py-2 disabled:opacity-60"
                          >
                            {isEnrolling ? "Enrolling..." : "Enroll Now"}
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
