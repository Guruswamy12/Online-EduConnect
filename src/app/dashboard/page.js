"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import {
  BookOpen,
  Trophy,
  TrendingUp,
  ArrowRight,
  Calendar,
  AlertCircle,
  Play,
  CheckCircle,
} from "lucide-react";

export default function StudentDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (!loading && user?.role === "admin") {
      router.push("/admin");
      return;
    }
    if (user) fetchEnrollments();
  }, [user, loading]);

  const fetchEnrollments = async () => {
    try {
      const res = await api.get("/enrollments");
      setEnrollments(res.data.data);
    } catch (err) {
      console.error("Error fetching enrollments:", err);
    } finally {
      setDataLoading(false);
    }
  };

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  const activeCourses = enrollments.filter(
    (e) => e.status === "active" && new Date(e.expirationDate) > new Date(),
  );
  const expiredCourses = enrollments.filter(
    (e) => e.status === "expired" || new Date(e.expirationDate) <= new Date(),
  );
  const avgProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, e) => sum + e.progress, 0) /
            enrollments.length,
        )
      : 0;

  const getDaysLeft = (expDate) => {
    const days = Math.ceil(
      (new Date(expDate) - new Date()) / (1000 * 60 * 60 * 24),
    );
    return days > 0 ? days : 0;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome back, <span className="gradient-text">{user?.name}</span> 👋
        </h1>
        <p className="text-gray-400">
          Continue your learning journey where you left off.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        {[
          {
            icon: BookOpen,
            label: "Enrolled Courses",
            value: enrollments.length,
            color: "from-violet-500 to-indigo-600",
          },
          {
            icon: Play,
            label: "Active Courses",
            value: activeCourses.length,
            color: "from-emerald-500 to-teal-600",
          },
          {
            icon: TrendingUp,
            label: "Avg Progress",
            value: `${avgProgress}%`,
            color: "from-blue-500 to-cyan-600",
          },
          {
            icon: Trophy,
            label: "Completed",
            value: enrollments.filter((e) => e.progress === 100).length,
            color: "from-amber-500 to-orange-600",
          },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">{stat.label}</span>
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}
              >
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Active / Enrolled Courses */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold text-white">
            My Active Courses
          </h2>
          <Link
            href="/courses"
            className="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1 font-medium transition-colors"
          >
            Browse All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {activeCourses.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-300 mb-2">
              No active courses
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Start learning by enrolling in a course!
            </p>
            <Link href="/courses" className="btn-primary">
              Browse Courses <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {activeCourses.map((enrollment) => {
              const course = enrollment.courseId;
              const daysLeft = getDaysLeft(enrollment.expirationDate);
              const courseId = course?._id || course;
              return (
                <div
                  key={enrollment._id}
                  className="glass-card overflow-hidden flex flex-col transition-all duration-300"
                >
                  {/* Thumbnail */}
                  <div className="relative w-full h-36 bg-gradient-to-br from-violet-600/20 to-indigo-600/20 flex items-center justify-center overflow-hidden">
                    {course?.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BookOpen className="w-10 h-10 text-violet-400/50" />
                    )}
                    {/* Enrolled badge */}
                    <div className="absolute top-2 left-2 flex items-center gap-1 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-medium px-2 py-1 rounded-lg">
                      <CheckCircle className="w-3 h-3" /> Enrolled
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1 space-y-3">
                    <div>
                      <span className="text-xs font-medium text-violet-400 uppercase tracking-wider">
                        {course?.category || "Course"}
                      </span>
                      <h3 className="text-base font-semibold text-white mt-1 line-clamp-2">
                        {course?.title || "Course Title"}
                      </h3>
                    </div>

                    {/* Progress bar */}
                    <div>
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
                        <span>Progress</span>
                        <span className="text-white font-medium">
                          {enrollment.progress}%
                        </span>
                      </div>
                      <div className="progress-bar">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${enrollment.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Expiry */}
                    <div
                      className={`flex items-center gap-1.5 text-xs ${daysLeft <= 7 ? "text-red-400" : daysLeft <= 30 ? "text-amber-400" : "text-gray-500"}`}
                    >
                      {daysLeft <= 7 ? (
                        <AlertCircle className="w-3.5 h-3.5" />
                      ) : (
                        <Calendar className="w-3.5 h-3.5" />
                      )}
                      Expires{" "}
                      {new Date(enrollment.expirationDate).toLocaleDateString()}{" "}
                      · {daysLeft} days left
                    </div>

                    {/* Continue Learning button */}
                    <Link
                      href={`/courses/${courseId}`}
                      className="mt-auto flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 text-white text-sm font-medium hover:opacity-90 transition-opacity"
                    >
                      <Play className="w-4 h-4" />
                      {enrollment.progress > 0
                        ? "Continue Learning"
                        : "Start Learning"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Expired Courses */}
      {expiredCourses.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-5">
            Expired Access
          </h2>
          <div className="glass-card overflow-hidden">
            <table className="table-dark">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Progress</th>
                  <th>Expired On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {expiredCourses.map((enrollment) => {
                  const course = enrollment.courseId;
                  return (
                    <tr key={enrollment._id}>
                      <td className="font-medium text-white">
                        {course?.title || "Course"}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="progress-bar w-20">
                            <div
                              className="progress-bar-fill"
                              style={{ width: `${enrollment.progress}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-400">
                            {enrollment.progress}%
                          </span>
                        </div>
                      </td>
                      <td className="text-gray-400">
                        {new Date(
                          enrollment.expirationDate,
                        ).toLocaleDateString()}
                      </td>
                      <td>
                        <span className="badge badge-expired">Expired</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
