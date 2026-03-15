'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  GraduationCap, BookOpen, Users, Trophy, ArrowRight,
  Play, Shield, Clock, Star, Zap, Globe
} from 'lucide-react';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push(user.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pt-20 pb-32">
        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.15),transparent_50%)]" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-violet-600/10 rounded-full blur-3xl animate-float" />
        <div className="absolute top-40 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />

        <div className="relative max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-8 animate-fade-in">
            <Zap className="w-4 h-4" />
            <span>The Future of Online Learning</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-slide-up">
            <span className="text-white">Master New Skills</span>
            <br />
            <span className="gradient-text">Learn Without Limits</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Join thousands of students accessing premium courses, expert instructors,
            and a community that helps you grow. Start your journey today.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link href="/register" className="btn-primary text-base px-8 py-4 w-full sm:w-auto">
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/courses" className="btn-secondary text-base px-8 py-4 w-full sm:w-auto">
              <Play className="w-5 h-5" />
              Browse Courses
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto mt-20 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <div>
              <p className="text-3xl font-bold text-white">50+</p>
              <p className="text-sm text-gray-500 mt-1">Courses</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">10K+</p>
              <p className="text-sm text-gray-500 mt-1">Students</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">4.9</p>
              <p className="text-sm text-gray-500 mt-1">Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-24 bg-gray-900/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Why EduConnect?</h2>
            <p className="text-gray-400 max-w-xl mx-auto">Everything you need to succeed in your learning journey, all in one platform.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 stagger-children">
            {[
              { icon: BookOpen, title: 'Rich Content', desc: 'High-quality video lessons, downloadable materials, and hands-on projects.', color: 'from-violet-500 to-purple-600' },
              { icon: Clock, title: 'Flexible Access', desc: 'Learn at your own pace with time-based access and progress tracking.', color: 'from-blue-500 to-cyan-600' },
              { icon: Shield, title: 'Secure Platform', desc: 'Enterprise-grade security with encrypted data and secure payments.', color: 'from-emerald-500 to-teal-600' },
              { icon: Users, title: 'Expert Instructors', desc: 'Learn from industry professionals with real-world experience.', color: 'from-orange-500 to-red-600' },
              { icon: Trophy, title: 'Track Progress', desc: 'Visual progress tracking and completion certificates for every course.', color: 'from-pink-500 to-rose-600' },
              { icon: Globe, title: 'Learn Anywhere', desc: 'Mobile-responsive platform accessible from any device, anywhere.', color: 'from-indigo-500 to-violet-600' },
            ].map((feature, i) => (
              <div key={i} className="glass-card glass-card-hover p-6 transition-all duration-300">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-24">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass-card p-12 relative overflow-hidden animate-pulse-glow">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 to-indigo-600/10" />
            <div className="relative">
              <GraduationCap className="w-16 h-16 text-violet-400 mx-auto mb-6" />
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Start Learning?
              </h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                Join our community of learners and unlock your potential with world-class courses.
              </p>
              <Link href="/register" className="btn-primary text-base px-8 py-4">
                Create Free Account
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-4 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-violet-400" />
            <span className="text-sm font-semibold text-gray-400">EduConnect</span>
          </div>
          <p className="text-xs text-gray-600">© 2026 EduConnect. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
