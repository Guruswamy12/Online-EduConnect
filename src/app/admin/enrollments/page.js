'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import {
  ClipboardList, Calendar, Search, ChevronLeft, ChevronRight,
  Clock, X, Loader2, Edit
} from 'lucide-react';

export default function AdminEnrollmentsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);
  const [newExpDate, setNewExpDate] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push(user ? '/dashboard' : '/login');
      return;
    }
    if (user?.role === 'admin') fetchEnrollments();
  }, [user, authLoading, page, statusFilter]);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/enrollments', { params });
      setEnrollments(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const openExtendModal = (enrollment) => {
    setSelectedEnrollment(enrollment);
    setNewExpDate(new Date(enrollment.expirationDate).toISOString().split('T')[0]);
    setShowExtendModal(true);
  };

  const handleExtend = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/enrollments/${selectedEnrollment._id}`, {
        expirationDate: newExpDate,
        status: 'active'
      });
      toast.success('Enrollment updated!');
      setShowExtendModal(false);
      fetchEnrollments();
    } catch (err) {
      toast.error('Failed to update enrollment');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this enrollment?')) return;
    try {
      await api.delete(`/enrollments/${id}`);
      toast.success('Enrollment removed');
      fetchEnrollments();
    } catch (err) {
      toast.error('Failed to remove enrollment');
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="spinner" /></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-white mb-2">Enrollments</h1>
        <p className="text-gray-400">Manage student enrollments and access</p>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 mb-6 flex flex-col sm:flex-row gap-3 animate-fade-in">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input-dark sm:w-44 appearance-none cursor-pointer"
        >
          <option value="" className="bg-gray-800">All Status</option>
          <option value="active" className="bg-gray-800">Active</option>
          <option value="expired" className="bg-gray-800">Expired</option>
          <option value="suspended" className="bg-gray-800">Suspended</option>
        </select>
      </div>

      {/* Enrollments Table */}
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
                    <th>Course</th>
                    <th>Enrolled</th>
                    <th>Expires</th>
                    <th>Progress</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((enrollment) => {
                    const student = enrollment.studentId;
                    const course = enrollment.courseId;
                    const isExpired = new Date(enrollment.expirationDate) < new Date();
                    return (
                      <tr key={enrollment._id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {student?.name?.charAt(0).toUpperCase() || '?'}
                            </div>
                            <div>
                              <p className="font-medium text-white text-sm">{student?.name || 'Unknown'}</p>
                              <p className="text-xs text-gray-500">{student?.email || ''}</p>
                            </div>
                          </div>
                        </td>
                        <td className="text-sm text-gray-300">{course?.title || 'Unknown Course'}</td>
                        <td className="text-sm text-gray-400">{new Date(enrollment.enrolledDate).toLocaleDateString()}</td>
                        <td className={`text-sm ${isExpired ? 'text-red-400' : 'text-gray-400'}`}>
                          {new Date(enrollment.expirationDate).toLocaleDateString()}
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="progress-bar w-16">
                              <div className="progress-bar-fill" style={{ width: `${enrollment.progress}%` }} />
                            </div>
                            <span className="text-xs text-gray-400">{enrollment.progress}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge text-xs ${
                            enrollment.status === 'active' && !isExpired ? 'badge-active' :
                            enrollment.status === 'suspended' ? 'badge-suspended' : 'badge-expired'
                          }`}>
                            {isExpired && enrollment.status === 'active' ? 'expired' : enrollment.status}
                          </span>
                        </td>
                        <td>
                          <div className="flex gap-1">
                            <button
                              onClick={() => openExtendModal(enrollment)}
                              className="p-2 rounded-lg hover:bg-violet-500/10 text-violet-400 transition-colors"
                              title="Edit / Extend"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {enrollments.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center text-gray-500 py-12">
                        <ClipboardList className="w-12 h-12 mx-auto mb-3 text-gray-700" />
                        No enrollments found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-white/5">
                <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-xs px-3 py-2 disabled:opacity-30">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary text-xs px-3 py-2 disabled:opacity-30">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Extend Expiration Modal */}
      {showExtendModal && selectedEnrollment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h2 className="text-lg font-semibold text-white">Edit Enrollment</h2>
              <button onClick={() => setShowExtendModal(false)} className="p-2 rounded-lg hover:bg-white/10 text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleExtend} className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-1">Student</p>
                <p className="text-white font-medium">{selectedEnrollment.studentId?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-1">Course</p>
                <p className="text-white font-medium">{selectedEnrollment.courseId?.title}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Expiration Date</label>
                <input
                  type="date"
                  value={newExpDate}
                  onChange={(e) => setNewExpDate(e.target.value)}
                  className="input-dark"
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowExtendModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
