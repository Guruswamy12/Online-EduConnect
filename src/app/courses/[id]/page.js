"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import toast from "react-hot-toast";
import {
  Play,
  CheckCircle,
  Lock,
  BookOpen,
  Clock,
  Users,
  Download,
  ArrowLeft,
  FileText,
  Video,
  ChevronRight,
} from "lucide-react";

export default function CoursePlayerPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const courseId = params.id;

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      fetchCourseData();
    }
  }, [courseId, authLoading]);

  const fetchCourseData = async () => {
    try {
      // Get course details (public)
      const courseRes = await api.get(`/courses/${courseId}`);
      setCourse(courseRes.data.data);

      const courseLessons = courseRes.data.data.lessons || [];
      setLessons(courseLessons);

      if (courseLessons.length > 0) {
        setActiveLesson(courseLessons[0]);
      }

      // If logged in, check enrollment
      if (user) {
        try {
          const enrollRes = await api.get("/enrollments", {
            params: { courseId },
          });
          const userEnrollment = enrollRes.data.data.find(
            (e) => (e.courseId?._id || e.courseId) === courseId,
          );
          setEnrollment(userEnrollment);
        } catch (err) {
          // Not enrolled or error
        }
      }
    } catch (err) {
      console.error("Error fetching course:", err);
      toast.error("Failed to load course");
    } finally {
      setLoading(false);
    }
  };

  const handleLessonComplete = async (lessonId) => {
    if (!enrollment) return;
    try {
      await api.put(`/enrollments/${enrollment._id}/progress`, { lessonId });
      toast.success("Lesson marked as complete!");
      fetchCourseData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update progress");
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      await api.post("/enrollments", { courseId });
      toast.success("Successfully enrolled! You have 3 months access.");
      fetchCourseData();
    } catch (err) {
      const msg = err.response?.data?.error || "Enrollment failed";
      toast.error(msg);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">
            Course Not Found
          </h2>
          <button onClick={() => router.back()} className="btn-secondary mt-4">
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
        </div>
      </div>
    );
  }

  const isEnrolled = !!enrollment;
  const isActive =
    isEnrolled &&
    enrollment.status === "active" &&
    new Date(enrollment.expirationDate) > new Date();
  const isCompleted = (lessonId) =>
    enrollment?.completedLessons?.includes(lessonId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content - Video Player + Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video Player */}
          <div className="glass-card overflow-hidden animate-fade-in">
            <div className="aspect-video bg-gray-900 relative">
              {activeLesson && isActive ? (
                <iframe
                  src={activeLesson.videoUrl}
                  title={activeLesson.title}
                  className="w-full h-full"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
                  {!isEnrolled ? (
                    <div className="text-center">
                      <Lock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-400 text-sm">
                        Enroll to access this course
                      </p>
                    </div>
                  ) : !isActive ? (
                    <div className="text-center">
                      <Lock className="w-12 h-12 text-red-500/50 mx-auto mb-3" />
                      <p className="text-red-400 text-sm">
                        Your access has expired
                      </p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Play className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-400 text-sm">
                        Select a lesson to start
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Lesson Info */}
            {activeLesson && (
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-white">
                      {activeLesson.title}
                    </h2>
                    <p className="text-sm text-gray-400 mt-1">
                      {activeLesson.description}
                    </p>
                  </div>
                  {isActive && !isCompleted(activeLesson._id) && (
                    <button
                      onClick={() => handleLessonComplete(activeLesson._id)}
                      className="btn-primary text-xs px-4 py-2 shrink-0 ml-4"
                    >
                      <CheckCircle className="w-4 h-4" /> Mark Complete
                    </button>
                  )}
                  {isCompleted(activeLesson._id) && (
                    <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium shrink-0 ml-4">
                      <CheckCircle className="w-4 h-4" /> Completed
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Course Info */}
          <div
            className="glass-card p-6 animate-fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            <h3 className="text-lg font-semibold text-white mb-3">
              About This Course
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              {course.description}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/5">
              <div>
                <p className="text-xs text-gray-500 mb-1">Instructor</p>
                <p className="text-sm font-medium text-white">
                  {course.instructor}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Duration</p>
                <p className="text-sm font-medium text-white">
                  {course.duration}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Lessons</p>
                <p className="text-sm font-medium text-white">
                  {lessons.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Students</p>
                <p className="text-sm font-medium text-white">
                  {course.enrollmentCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Lesson List */}
        <div className="space-y-4">
          {/* Enroll Card */}
          {!isEnrolled && (
            <div className="glass-card p-6 animate-fade-in">
              <div className="text-center mb-4">
                {course.price > 0 ? (
                  <p className="text-3xl font-bold text-white">
                    ${course.price}
                  </p>
                ) : (
                  <p className="text-3xl font-bold text-emerald-400">Free</p>
                )}
              </div>
              <button
                onClick={handleEnroll}
                className="btn-primary w-full py-3"
              >
                Enroll Now <ArrowLeft className="w-4 h-4 rotate-180" />
              </button>
              <div className="mt-4 space-y-2 text-xs text-gray-500">
                <p className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" /> 90 days access
                </p>
                <p className="flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5" /> {lessons.length} lessons
                </p>
                <p className="flex items-center gap-2">
                  <Download className="w-3.5 h-3.5" /> Downloadable resources
                </p>
              </div>
            </div>
          )}

          {/* Progress Card (if enrolled) */}
          {isEnrolled && (
            <div className="glass-card p-5 animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-white">
                  Your Progress
                </span>
                <span className="text-sm font-bold text-violet-400">
                  {enrollment.progress}%
                </span>
              </div>
              <div className="progress-bar mb-3">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${enrollment.progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>
                  {enrollment.completedLessons?.length || 0} of {lessons.length}{" "}
                  completed
                </span>
                <span
                  className={`badge text-xs ${enrollment.status === "active" ? "badge-active" : "badge-expired"}`}
                >
                  {enrollment.status}
                </span>
              </div>
            </div>
          )}

          {/* Lesson List */}
          <div
            className="glass-card overflow-hidden animate-fade-in"
            style={{ animationDelay: "0.15s" }}
          >
            <div className="p-4 border-b border-white/5">
              <h3 className="text-sm font-semibold text-white">
                Course Content
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {lessons.length} lessons
              </p>
            </div>
            <div className="divide-y divide-white/5 max-h-96 overflow-y-auto">
              {lessons.map((lesson, idx) => {
                const isLessonActive = activeLesson?._id === lesson._id;
                const completed = isCompleted(lesson._id);
                return (
                  <button
                    key={lesson._id}
                    onClick={() => isActive && setActiveLesson(lesson)}
                    disabled={!isActive}
                    className={`w-full flex items-center gap-3 p-4 text-left transition-all duration-200 ${
                      isLessonActive
                        ? "bg-violet-500/10 border-l-2 border-violet-500"
                        : "hover:bg-white/3 border-l-2 border-transparent"
                    } ${!isActive ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        completed
                          ? "bg-emerald-500/15 text-emerald-400"
                          : isLessonActive
                            ? "bg-violet-500/15 text-violet-400"
                            : "bg-white/5 text-gray-500"
                      }`}
                    >
                      {completed ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : !isActive ? (
                        <Lock className="w-4 h-4" />
                      ) : (
                        <span className="text-xs font-medium">{idx + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${isLessonActive ? "text-white" : "text-gray-300"}`}
                      >
                        {lesson.title}
                      </p>
                      <p className="text-xs text-gray-500">{lesson.duration}</p>
                    </div>
                    {isLessonActive && (
                      <ChevronRight className="w-4 h-4 text-violet-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
