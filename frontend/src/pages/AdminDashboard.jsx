import { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import api from '../utils/api';
import {
    FaUser, FaProjectDiagram, FaBug, FaArrowUp, FaArrowDown, FaEllipsisH
} from 'react-icons/fa';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area
} from 'recharts';
import UserList from '../components/admin/UserList';
import ProjectList from '../components/admin/ProjectList';
import ProjectForm from '../components/admin/ProjectForm';
import UserSprintBoard from '../components/user/UserSprintBoard';
import UserIssues from '../components/user/UserIssues';
import UserTeams from '../components/user/UserTeams';
import CriticalIssues from '../components/admin/CriticalIssues';
import UserBugManagement from '../components/admin/UserBugManagement';
import AdminReports from '../components/admin/AdminReports';


// Stat Card Component
const StatCard = ({ title, value, icon, trend, trendValue, color, chartColor }) => (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
        <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
            {icon}
        </div>
        <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-slate-800 ${color} bg-opacity-20 text-white`}>
                    {icon}
                </div>
                {trend && (
                    <div className={`flex items-center text-sm font-medium ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                        {trend === 'up' ? <FaArrowUp size={10} className="mr-1" /> : <FaArrowDown size={10} className="mr-1" />}
                        {trendValue}
                    </div>
                )}
            </div>
            <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
            <p className="text-3xl font-bold text-white mb-2">{value}</p>
        </div>

        {/* Mini Chart Background Effect */}
        <div className="absolute bottom-0 left-0 right-0 h-16 opacity-30">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[{ v: 10 }, { v: 15 }, { v: 30 }, { v: 25 }, { v: 40 }, { v: 35 }, { v: 50 }]}>
                    <defs>
                        <linearGradient id={`color${title}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={chartColor} stopOpacity={0.8} />
                            <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="v" stroke={chartColor} fillOpacity={1} fill={`url(#color${title})`} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    </div>
);

const AdminHome = () => {
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const { data } = await api.get('/admin/system-metrics');
                setMetrics(data);
            } catch (error) {
                console.error("Failed to fetch metrics", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMetrics();
    }, []);

    if (loading) return <div className="text-white p-12">Loading dashboard intelligence...</div>;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">Admin Control Center</h1>
                    <p className="text-slate-400">Total visibility across projects, users, and testing lifecycles.</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link to="users">
                    <StatCard
                        title="Total Active Users"
                        value={metrics?.users || 0}
                        icon={<FaUser className="text-xl" />}
                        trend="up"
                        trendValue="+12%"
                        color="text-blue-500"
                        chartColor="#3b82f6"
                    />
                </Link>
                <Link to="projects">
                    <StatCard
                        title="Projects Managed"
                        value={metrics?.projects || 0}
                        icon={<FaProjectDiagram className="text-xl" />}
                        trend="up"
                        trendValue="+5%"
                        color="text-purple-500"
                        chartColor="#a855f7"
                    />
                </Link>
                <Link to="bugs">
                    <StatCard
                        title="Reported Issues"
                        value={metrics?.bugs || 0}
                        icon={<FaBug className="text-xl" />}
                        trend="down"
                        trendValue="-2%"
                        color="text-red-500"
                        chartColor="#ef4444"
                    />
                </Link>
            </div>

            {/* Main Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Activity Chart */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-white">Recent Bug Activity (7 Days)</h3>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="w-3 h-3 bg-blue-500 rounded-full"></span> New Reports
                        </div>
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={metrics?.activityData || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} />
                                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="bugs" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Bug Distribution */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-white mb-1">Status Breakdown</h3>
                        <p className="text-slate-500 text-xs">Distribution of all system bugs</p>
                    </div>
                    <div className="space-y-4">
                        {metrics?.bugDistribution?.map((item, index) => (
                            <div key={index} className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-300">{item.status}</span>
                                    <span className="text-white font-medium">{item.count}</span>
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                                        style={{ width: `${(item.count / (metrics?.bugs || 1)) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )) || <p className="text-slate-500 text-center py-8">No reports yet</p>}
                    </div>

                    <div className="mt-10 pt-6 border-t border-slate-800">
                        <h3 className="text-sm font-bold text-white mb-4">Top User Reporters</h3>
                        <div className="space-y-3">
                            {metrics?.topReporters?.map((tr, i) => (
                                <div key={i} className="flex justify-between items-center text-xs">
                                    <span className="text-slate-400">{tr.reporter?.username}</span>
                                    <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300 font-bold">{tr.count} bugs</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const AdminDashboard = () => {
    return (
        <Routes>
            <Route index element={<AdminHome />} />
            <Route path="dashboard" element={<AdminHome />} />
            <Route path="users" element={<UserList />} />
            <Route path="projects" element={<ProjectList />} />
            {/* <Route path="projects/create" element={<ProjectForm />} /> */}{/* Restricted to User only */}
            <Route path="projects/edit/:id" element={<ProjectForm />} />
            <Route path="bugs" element={<UserBugManagement />} />
            <Route path="critical" element={<CriticalIssues />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="report-issue" element={<UserIssues />} />
            <Route path="teams" element={<UserTeams />} />
        </Routes>
    );
};

export default AdminDashboard;
