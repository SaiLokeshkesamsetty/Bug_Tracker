import { useState, useEffect } from 'react';
import api from '../../utils/api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { FaChartLine, FaUsers, FaBug, FaProjectDiagram, FaDownload } from 'react-icons/fa';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];

const AdminReports = () => {
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const { data } = await api.get('/admin/system-metrics');
                setMetrics(data);
            } catch (error) {
                console.error("Failed to fetch report metrics", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMetrics();
    }, []);

    if (loading) return <div className="text-white p-12 text-center">Crunching system data for your report...</div>;

    const pieData = metrics?.bugDistribution?.map(item => ({
        name: item.status,
        value: parseInt(item.count)
    })) || [];

    const priorityPieData = metrics?.priorityDistribution?.map(item => ({
        name: item.priority,
        value: parseInt(item.count)
    })) || [];

    const severityPieData = metrics?.severityDistribution?.map(item => ({
        name: item.severity,
        value: parseInt(item.count)
    })) || [];

    return (
        <div className="space-y-8 pb-12">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <FaChartLine className="text-blue-500" />
                        System Reports & Analytics
                    </h1>
                    <p className="text-slate-400">Deep dive into project health, bug distributions, and user contributions.</p>
                </div>
                <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition shadow-lg shadow-blue-500/20">
                    <FaDownload /> Export PDF Report
                </button>
            </div>

            {/* Top Level Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Users', value: metrics?.users, icon: <FaUsers />, color: 'text-blue-400' },
                    { label: 'Total Projects', value: metrics?.projects, icon: <FaProjectDiagram />, color: 'text-purple-400' },
                    { label: 'Total Bugs', value: metrics?.bugs, icon: <FaBug />, color: 'text-red-400' },
                    { label: 'Active Reports', value: metrics?.activityData?.length, icon: <FaChartLine />, color: 'text-green-400' },
                ].map((stat, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                        <div className={`p-3 rounded-xl bg-slate-800 w-fit mb-4 ${stat.color}`}>
                            {stat.icon}
                        </div>
                        <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                        <p className="text-2xl font-bold text-white">{stat.value || 0}</p>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bug Progress Trend */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
                    <h3 className="text-xl font-bold text-white mb-6">Weekly Lifecycle Trend</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={metrics?.activityData || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                                <Line type="monotone" dataKey="bugs" stroke="#3b82f6" strokeWidth={3} dot={{ r: 6 }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Bug Distribution by Status */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
                    <h3 className="text-xl font-bold text-white mb-6">Functional Status Distribution</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={110}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Severity Breakdown */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
                    <h3 className="text-xl font-bold text-white mb-6">Severity Matrix</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={severityPieData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                                <Bar dataKey="value" fill="#ef4444" radius={[8, 8, 0, 0]} barSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Priority Breakdown */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
                    <h3 className="text-xl font-bold text-white mb-6">Task Priority Distribution</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={priorityPieData}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={110}
                                    dataKey="value"
                                    label
                                >
                                    {priorityPieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Bottom Grid for Rankings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 pb-4 border-b border-slate-800">Top User Reporters</h3>
                    <div className="space-y-4">
                        {metrics?.topReporters?.map((reporter, idx) => (
                            <div key={idx} className="flex justify-between items-center p-4 bg-slate-900/50 rounded-2xl">
                                <span className="text-slate-300 font-medium">{reporter.reporter?.username}</span>
                                <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-xs font-bold rounded-lg border border-blue-500/20">
                                    {reporter.count} Bugs Logged
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center text-center">
                    <div className="p-6 rounded-full bg-blue-500/10 text-blue-500 mb-6">
                        <FaChartLine size={48} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Detailed Audit Ready</h3>
                    <p className="text-slate-400 max-w-xs mb-6">Generate a comprehensive audit log and project health report for stakeholders.</p>
                    <button className="px-8 py-3 bg-white text-slate-900 font-bold rounded-2xl hover:bg-slate-200 transition">
                        Initialize Full Audit
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminReports;
