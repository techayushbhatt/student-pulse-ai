import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ShieldCheck,
  Users,
  Award,
  CheckCircle2,
  BookOpen,
  Briefcase,
  Plus,
  Trash2,
  AlertCircle,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { adminService, jobService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

const SKILL_OPTIONS = [
  'HTML',
  'CSS',
  'JavaScript',
  'React',
  'Java',
  'Python',
  'SQL',
  'Database Management',
  'Data Structures',
  'Problem Solving',
];

const INITIAL_QUESTION = {
  skill: 'JavaScript',
  topic: '',
  difficulty: 'Intermediate',
  question: '',
  codeSnippet: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctOptionId: 'a',
  explanation: '',
};

const INITIAL_JOB = {
  title: '',
  company: '',
  location: 'Bengaluru / Remote',
  workMode: 'Hybrid',
  jobType: 'Full-Time',
  salaryLpa: '6 - 10 LPA',
  targetCareers: 'Full Stack Developer, Backend Developer',
  requiredSkills: 'JavaScript, React, Node.js, MongoDB',
  minReadinessScore: 60,
  deadline: '',
  applyUrl: 'https://careers.example.com/apply',
  description: '',
};

export function AdminPanel() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('analytics');
  const [overview, setOverview] = useState(null);
  const [students, setStudents] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [skillFilter, setSkillFilter] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [questionForm, setQuestionForm] = useState(INITIAL_QUESTION);
  const [jobForm, setJobForm] = useState(INITIAL_JOB);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadAll = async (selectedSkill = skillFilter) => {
    try {
      setLoading(true);
      setError('');
      const [ovRes, stRes, qRes, jobRes] = await Promise.all([
        adminService.getOverview(),
        adminService.getStudents(),
        adminService.getQuestions(selectedSkill || undefined),
        jobService.getFeed({}),
      ]);
      setOverview(ovRes.data?.data || ovRes.data);
      setStudents(stRes.data?.data || []);
      setQuestions(qRes.data?.data || []);
      setJobs(jobRes.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load Placement Cell admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    } else {
      setLoading(false);
    }
  }, [user?.role]);

  const handleFilterQuestions = async (nextSkill) => {
    setSkillFilter(nextSkill);
    try {
      const res = await adminService.getQuestions(nextSkill || undefined);
      setQuestions(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not filter questions.');
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      const payload = {
        skill: questionForm.skill,
        topic: questionForm.topic.trim(),
        difficulty: questionForm.difficulty,
        question: questionForm.question.trim(),
        codeSnippet: questionForm.codeSnippet.trim() || undefined,
        options: [
          { id: 'a', text: questionForm.optionA.trim() },
          { id: 'b', text: questionForm.optionB.trim() },
          { id: 'c', text: questionForm.optionC.trim() },
          { id: 'd', text: questionForm.optionD.trim() },
        ],
        correctOptionId: questionForm.correctOptionId,
        explanation: questionForm.explanation.trim(),
      };
      await adminService.createQuestion(payload);
      setQuestionForm(INITIAL_QUESTION);
      setSuccessMsg('MCQ added to active assessment question bank.');
      await loadAll(skillFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create question.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Delete this assessment question permanently?')) return;
    setError('');
    setSuccessMsg('');
    try {
      await adminService.deleteQuestion(id);
      setSuccessMsg('Question removed from question bank.');
      await loadAll(skillFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete question.');
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      const payload = {
        title: jobForm.title.trim(),
        company: jobForm.company.trim(),
        location: jobForm.location.trim(),
        workMode: jobForm.workMode,
        jobType: jobForm.jobType,
        salaryLpa: jobForm.salaryLpa.trim(),
        targetCareers: jobForm.targetCareers.split(',').map((s) => s.trim()).filter(Boolean),
        requiredSkills: jobForm.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        minReadinessScore: Number(jobForm.minReadinessScore) || 0,
        deadline: jobForm.deadline || undefined,
        applyUrl: jobForm.applyUrl.trim(),
        description: jobForm.description.trim(),
      };
      await adminService.createJob(payload);
      setJobForm(INITIAL_JOB);
      setSuccessMsg('Campus drive / job opportunity published to student feed.');
      await loadAll(skillFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish job drive.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Remove this job listing from the campus feed?')) return;
    setError('');
    setSuccessMsg('');
    try {
      await adminService.deleteJob(id);
      setSuccessMsg('Job listing removed.');
      await loadAll(skillFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto mt-12 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
        <ShieldCheck className="w-10 h-10 text-amber-600 mx-auto mb-3" />
        <h1 className="text-xl font-bold text-slate-900">Placement Cell Admin Access Required</h1>
        <p className="text-sm text-slate-600 mt-2">
          This module is restricted to Placement Officers and faculty administrators (`role: admin`).
          Sign in with an admin account to manage cohort readiness analytics, MCQ banks, and campus job drives.
        </p>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner message="Loading Placement Cell cohort analytics..." />;
  }

  const filteredStudents = students.filter((s) => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.targetCareerTitle?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Placement Cell Admin Console</h1>
            <p className="text-sm text-slate-500">
              Monitor student readiness cohort metrics, manage MCQ assessment banks, and publish campus job drives.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'analytics', label: 'Cohort Analytics', icon: Users },
            { id: 'questions', label: `Question Bank (${overview?.totalQuestions ?? questions.length})`, icon: BookOpen },
            { id: 'jobs', label: `Campus Jobs (${overview?.totalJobs ?? jobs.length})`, icon: Briefcase },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {activeTab === 'analytics' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Registered Students</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">{overview.totalStudents}</p>
              <p className="text-xs text-slate-500 mt-1">{overview.totalAttempts} total quiz attempts</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cohort Avg Readiness</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{overview.averageReadiness}%</p>
              <p className="text-xs text-slate-500 mt-1">Across assessed student profiles</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Placement Ready (70%+)</p>
              <p className="text-3xl font-bold text-emerald-600 mt-1">{overview.placementReadyCount}</p>
              <p className="text-xs text-slate-500 mt-1">{overview.totalInterviews} AI mock interviews</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Bank & Drives</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {overview.totalQuestions} / {overview.totalJobs}
              </p>
              <p className="text-xs text-slate-500 mt-1">MCQs / Campus Job Listings</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm min-w-0">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Award className="w-4 h-4 text-blue-600" />
                Target Career Distribution
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview.careerDistribution || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="career" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Students" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm min-w-0">
              <h2 className="text-base font-bold text-slate-900 mb-4">Top Cohort Skill Gaps (Deficits)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview.topSkillDeficits || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="skill" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="studentsAffected" name="Students Needing Upskilling" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold text-slate-900">Student Cohort Roster</h2>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search name, email, or career..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                    <th className="py-3 px-3">Student</th>
                    <th className="py-3 px-3">Degree / Year</th>
                    <th className="py-3 px-3">Target Career</th>
                    <th className="py-3 px-3">Readiness</th>
                    <th className="py-3 px-3">Resume ATS</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50">
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-900">{s.name}</div>
                        <div className="text-xs text-slate-500">{s.email}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {s.degree || 'MCA'} ({s.graduationYear || 2026})
                      </td>
                      <td className="py-3 px-3 text-slate-700">{s.targetCareerTitle || 'Unselected'}</td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-blue-600">{s.readinessScore ?? 0}%</span>
                      </td>
                      <td className="py-3 px-3 text-slate-700">{s.atsScore ? `${s.atsScore}%` : '—'}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            s.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {s.isVerified ? 'Verified' : 'Pending OTP'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-500">
                        No students matched your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateQuestion} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-600" />
              Add Assessment MCQ
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Skill</label>
                <select
                  value={questionForm.skill}
                  onChange={(e) => setQuestionForm({ ...questionForm, skill: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                >
                  {SKILL_OPTIONS.map((sk) => (
                    <option key={sk} value={sk}>{sk}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Difficulty</label>
                <select
                  value={questionForm.difficulty}
                  onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Topic</label>
              <input
                required
                value={questionForm.topic}
                onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })}
                placeholder="e.g. Async Promises, Indexing"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Question Prompt</label>
              <textarea
                required
                rows={2}
                value={questionForm.question}
                onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                placeholder="Enter clear MCQ question..."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Code Snippet (optional)</label>
              <textarea
                rows={2}
                value={questionForm.codeSnippet}
                onChange={(e) => setQuestionForm({ ...questionForm, codeSnippet: e.target.value })}
                placeholder="Optional code block..."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-1 gap-2">
              {['A', 'B', 'C', 'D'].map((lbl) => {
                const key = `option${lbl}`;
                return (
                  <input
                    key={lbl}
                    required
                    value={questionForm[key]}
                    onChange={(e) => setQuestionForm({ ...questionForm, [key]: e.target.value })}
                    placeholder={`Option ${lbl}`}
                    className="w-full border border-slate-200 rounded-xl px-3 py-1.5 text-sm"
                  />
                );
              })}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Correct Option</label>
              <select
                value={questionForm.correctOptionId}
                onChange={(e) => setQuestionForm({ ...questionForm, correctOptionId: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                <option value="a">Option A</option>
                <option value="b">Option B</option>
                <option value="c">Option C</option>
                <option value="d">Option D</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Explanation</label>
              <textarea
                required
                rows={2}
                value={questionForm.explanation}
                onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                placeholder="Why is this option correct?"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving MCQ...' : 'Publish MCQ'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold text-slate-900">Active MCQ Question Bank ({questions.length})</h2>
              <select
                value={skillFilter}
                onChange={(e) => handleFilterQuestions(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                <option value="">All 10 Skills</option>
                {SKILL_OPTIONS.map((sk) => (
                  <option key={sk} value={sk}>{sk}</option>
                ))}
              </select>
            </div>
            <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
              {questions.map((q) => (
                <div key={q._id} className="border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold">{q.skill}</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">{q.difficulty}</span>
                      <span className="text-slate-500">{q.topic}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">{q.question}</p>
                    <p className="text-xs text-emerald-700">
                      Answer: {q.options?.find((o) => o.id === q.correctOptionId)?.text || q.correctOptionId?.toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteQuestion(q._id)}
                    title="Delete MCQ"
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'jobs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateJob} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              Post Campus Drive / Job
            </h2>
            <input
              required
              value={jobForm.title}
              onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
              placeholder="Role Title (e.g. Associate Software Engineer)"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
            <input
              required
              value={jobForm.company}
              onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
              placeholder="Company Name"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={jobForm.location}
                onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                placeholder="Location"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
              <input
                value={jobForm.salaryLpa}
                onChange={(e) => setJobForm({ ...jobForm, salaryLpa: e.target.value })}
                placeholder="CTC / Stipend"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={jobForm.workMode}
                onChange={(e) => setJobForm({ ...jobForm, workMode: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
                <option value="Onsite">Onsite</option>
              </select>
              <select
                value={jobForm.jobType}
                onChange={(e) => setJobForm({ ...jobForm, jobType: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Internship">Internship</option>
                <option value="Graduate Trainee">Graduate Trainee</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Required Skills (comma separated)</label>
              <input
                required
                value={jobForm.requiredSkills}
                onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Target Careers (comma separated)</label>
              <input
                value={jobForm.targetCareers}
                onChange={(e) => setJobForm({ ...jobForm, targetCareers: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Min Readiness %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={jobForm.minReadinessScore}
                  onChange={(e) => setJobForm({ ...jobForm, minReadinessScore: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Deadline</label>
                <input
                  type="date"
                  value={jobForm.deadline}
                  onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
            <input
              required
              value={jobForm.applyUrl}
              onChange={(e) => setJobForm({ ...jobForm, applyUrl: e.target.value })}
              placeholder="External / Portal Apply URL"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={2}
              value={jobForm.description}
              onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
              placeholder="Role summary & eligibility notes..."
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? 'Publishing...' : 'Publish Campus Job'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-4">Published Campus Jobs ({jobs.length})</h2>
            <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
              {jobs.map((job) => (
                <div key={job._id} className="border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900 text-sm">{job.title}</h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">{job.jobType}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{job.workMode}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {job.company} • {job.location} • {job.salaryLpa}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Skills: {(job.requiredSkills || []).join(', ')} • Min Readiness: {job.minReadinessScore || 0}%
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteJob(job._id)}
                    title="Delete Job"
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default AdminPanel;
