'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import {
  Users, Search, Mail, Calendar, BookOpen,
  ChevronLeft, ChevronRight
} from 'lucide-react';

export default function AdminStudentsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push(user ? '/dashboard' : '/login');
      return;
    }
    if (user?.role === 'admin') fetchStudents();
  }, [user, authLoading, page]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.search = search;
      const res = await api.get('/analytics/students', { params });
      setStudents(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStudents();
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="spinner" /></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Students</h1>
          <p className="text-gray-400">Manage all enrolled students</p>
        </div>
      </div>

      {/* Search */}
      <div className="glass-card p-4 mb-6 animate-fade-in">
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="input-dark pl-11 w-full"
          />
        </form>
      </div>

      {/* Students Table */}
      <div className="glass-card overflow-hidden animate-fade-in" style={{ animationDelay: '0.1s' }}>
        {loading ? (
          <div className="flex items-center justify-center py-20"><div className="spinner" /></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table-dark">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Enrollments</th>
                    <th>Active</th>
                    <th>Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                            {student.name?.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-white">{student.name}</span>
                        </div>
                      </td>
                      <td className="text-gray-400">{student.email}</td>
                      <td>
                        <span className="inline-flex items-center gap-1 text-sm">
                          <BookOpen className="w-3.5 h-3.5 text-violet-400" />
                          {student.enrollmentCount || 0}
                        </span>
                      </td>
                      <td>
                        <span className="text-emerald-400 text-sm font-medium">{student.activeEnrollments || 0}</span>
                      </td>
                      <td className="text-gray-400 text-sm">{new Date(student.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge ${student.isActive ? 'badge-active' : 'badge-expired'}`}>
                          {student.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center text-gray-500 py-12">
                        <Users className="w-12 h-12 mx-auto mb-3 text-gray-700" />
                        No students found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-white/5">
                <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn-secondary text-xs px-3 py-2 disabled:opacity-30"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="btn-secondary text-xs px-3 py-2 disabled:opacity-30"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
