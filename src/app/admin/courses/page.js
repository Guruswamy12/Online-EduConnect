'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import {
  BookOpen, Plus, Edit, Trash2, Users, Clock,
  X, Loader2, Search
} from 'lucide-react';

export default function AdminCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', price: 0, duration: '',
    instructor: '', category: 'programming', level: 'beginner', isPublished: true
  });

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push(user ? '/dashboard' : '/login');
      return;
    }
    if (user?.role === 'admin') fetchCourses();
  }, [user, authLoading]);

  const fetchCourses = async () => {
    try {
      const res = await api.get('/courses', { params: { limit: 100 } });
      setCourses(res.data.data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingCourse(null);
    setForm({
      title: '', description: '', price: 0, duration: '',
      instructor: '', category: 'programming', level: 'beginner', isPublished: true
    });
    setShowModal(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setForm({
      title: course.title,
      description: course.description,
      price: course.price,
      duration: course.duration,
      instructor: course.instructor,
      category: course.category,
      level: course.level,
      isPublished: course.isPublished
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingCourse) {
        await api.put(`/courses/${editingCourse._id}`, form);
        toast.success('Course updated!');
      } else {
        await api.post('/courses', form);
        toast.success('Course created!');
      }
      setShowModal(false);
      fetchCourses();
    } catch (err) {
      toast.error(err.response?.data?.error?.[0] || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
      await api.delete(`/courses/${courseId}`);
      toast.success('Course deleted');
      fetchCourses();
    } catch (err) {
      toast.error('Failed to delete course');
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="spinner" /></div>;
  }

  const categories = ['programming', 'design', 'business', 'marketing', 'science', 'language', 'other'];
  const levels = ['beginner', 'intermediate', 'advanced'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Courses</h1>
          <p className="text-gray-400">Manage your course catalog</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary">
          <Plus className="w-4 h-4" /> New Course
        </button>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><div className="spinner" /></div>
      ) : courses.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-300 mb-2">No courses yet</h3>
          <p className="text-gray-500 mb-6">Create your first course to get started</p>
          <button onClick={openCreateModal} className="btn-primary">
            <Plus className="w-4 h-4" /> Create Course
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {courses.map((course) => (
            <div key={course._id} className="glass-card overflow-hidden group">
              <div className="h-36 bg-gradient-to-br from-violet-600/20 to-indigo-600/20 flex items-center justify-center">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen className="w-12 h-12 text-violet-400/30" />
                )}
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-medium text-violet-400 uppercase">{course.category}</span>
                    <h3 className="text-base font-semibold text-white mt-1 line-clamp-2">{course.title}</h3>
                  </div>
                  <span className={`badge text-xs ${course.isPublished ? 'badge-active' : 'badge-suspended'}`}>
                    {course.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{course.enrollmentCount}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{course.duration}</span>
                  <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{course.totalLessons} lessons</span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <span className="text-lg font-bold text-white">${course.price}</span>
                  <div className="flex gap-2">
                    <button onClick={() => openEditModal(course)} className="btn-secondary text-xs px-3 py-2">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(course._id)} className="px-3 py-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 text-xs transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h2 className="text-lg font-semibold text-white">
                {editingCourse ? 'Edit Course' : 'Create Course'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-white/10 text-gray-400 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                <input type="text" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className="input-dark" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="input-dark min-h-24 resize-y" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Price ($)</label>
                  <input type="number" value={form.price} onChange={(e) => setForm({...form, price: parseFloat(e.target.value) || 0})} className="input-dark" min="0" step="0.01" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Duration</label>
                  <input type="text" value={form.duration} onChange={(e) => setForm({...form, duration: e.target.value})} className="input-dark" placeholder="e.g. 40 hours" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Instructor</label>
                <input type="text" value={form.instructor} onChange={(e) => setForm({...form, instructor: e.target.value})} className="input-dark" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                  <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="input-dark appearance-none cursor-pointer">
                    {categories.map(c => <option key={c} value={c} className="bg-gray-800">{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Level</label>
                  <select value={form.level} onChange={(e) => setForm({...form, level: e.target.value})} className="input-dark appearance-none cursor-pointer">
                    {levels.map(l => <option key={l} value={l} className="bg-gray-800">{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="published"
                  checked={form.isPublished}
                  onChange={(e) => setForm({...form, isPublished: e.target.checked})}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-800 text-violet-500 focus:ring-violet-500"
                />
                <label htmlFor="published" className="text-sm text-gray-300">Publish immediately</label>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingCourse ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
