'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import {
  Users, BookOpen, ClipboardList, TrendingUp,
  DollarSign, UserCheck, UserX, Calendar
} from 'lucide-react';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push(user ? '/dashboard' : '/login');
      return;
    }
    if (user?.role === 'admin') fetchStats();
  }, [user, authLoading]);

  const fetchStats = async () => {
    try {
      const res = await api.get('/analytics/dashboard');
      setStats(res.data.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">Overview of your platform&apos;s performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        {[
          { icon: Users, label: 'Total Students', value: stats.totalStudents, color: 'from-violet-500 to-indigo-600', change: `+${stats.recentEnrollments} this month` },
          { icon: BookOpen, label: 'Total Courses', value: stats.totalCourses, color: 'from-blue-500 to-cyan-600' },
          { icon: ClipboardList, label: 'Total Enrollments', value: stats.totalEnrollments, color: 'from-emerald-500 to-teal-600' },
          { icon: DollarSign, label: 'Total Revenue', value: `$${stats.totalRevenue?.toFixed(2) || '0.00'}`, color: 'from-amber-500 to-orange-600' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">{stat.label}</span>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            {stat.change && <p className="text-xs text-emerald-400 mt-1">{stat.change}</p>}
          </div>
        ))}
      </div>

      {/* Active vs Expired */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h3 className="text-lg font-semibold text-white mb-5">Enrollment Status</h3>
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                  <UserCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stats.activeEnrollments}</p>
                  <p className="text-xs text-gray-400">Active Students</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
                  <UserX className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stats.expiredEnrollments}</p>
                  <p className="text-xs text-gray-400">Expired Access</p>
                </div>
              </div>
            </div>
            {/* Simple visual bar */}
            <div className="w-24 h-24 relative">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                <circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke="url(#gradient)" strokeWidth="12"
                  strokeDasharray={`${(stats.activeEnrollments / Math.max(stats.totalEnrollments, 1)) * 251} 251`}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="gradient">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-white">
                  {stats.totalEnrollments > 0 ? Math.round((stats.activeEnrollments / stats.totalEnrollments) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Enrollments Per Course */}
        <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '0.15s' }}>
          <h3 className="text-lg font-semibold text-white mb-5">Enrollments Per Course</h3>
          <div className="space-y-4">
            {stats.enrollmentsPerCourse?.slice(0, 5).map((item, i) => (
              <div key={i}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-gray-300 truncate pr-4">{item.courseName}</span>
                  <span className="text-white font-medium shrink-0">{item.totalEnrollments}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${(item.totalEnrollments / Math.max(...stats.enrollmentsPerCourse.map(e => e.totalEnrollments), 1)) * 100}%`
                    }}
                  />
                </div>
              </div>
            ))}
            {(!stats.enrollmentsPerCourse || stats.enrollmentsPerCourse.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">No enrollment data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Students */}
      <div className="glass-card overflow-hidden animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="p-5 border-b border-white/5">
          <h3 className="text-lg font-semibold text-white">Recent Students</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="table-dark">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentStudents?.map((student) => (
                <tr key={student._id}>
                  <td className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                      {student.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-white">{student.name}</span>
                  </td>
                  <td className="text-gray-400">{student.email}</td>
                  <td className="text-gray-400">{new Date(student.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(!stats.recentStudents || stats.recentStudents.length === 0) && (
                <tr>
                  <td colSpan="3" className="text-center text-gray-500 py-8">No students yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
