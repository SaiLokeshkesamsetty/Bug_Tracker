import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { FaBug, FaCheckCircle, FaClipboardList, FaSpinner, FaFire, FaChartLine, FaRegClock, FaUsers } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';

import UserProjects from '../components/user/UserProjects';
import UserSprintBoard from '../components/user/UserSprintBoard';
import UserTeams from '../components/user/UserTeams';
import MyBugList from '../components/developer/MyBugList';

// --- Reusable Animated Stat Card (Premium SaaS Appearance) ---
const StatCard = ({ title, value, icon, colorClass, gradientFrom, gradientTo, trend }) => (
    <motion.div
        whileHover={{ y: -5, scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="relative overflow-hidden bg-[#0F1523] border border-white/5 rounded-2xl p-6 group shadow-lg hover:shadow-[0_0_25px_rgba(59,130,246,0.15)] hover:border-white/10 transition-all duration-300 backdrop-blur-sm"
    >
        {/* Soft Background Glow on Hover */}
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradientFrom} ${gradientTo} opacity-0 group-hover:opacity-10 blur-2xl rounded-full transition-opacity duration-500`}></div>

        <div className="flex justify-between items-start relative z-10">
            <div>
                <h3 className="text-slate-400 text-sm font-medium tracking-wide uppercase mb-2">{title}</h3>
                <div className="flex items-end gap-3">
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl font-extrabold text-white"
                    >
                        {value}
                    </motion.p>
                    {trend && (
                        <span className={`text-xs font-semibold mb-1 ${trend.includes('+') ? 'text-emerald-400' : 'text-slate-400'}`}>
                            {trend}
                        </span>
                    )}
                </div>
            </div>

            {/* Icon Badge */}
            <div className={`p-4 rounded-xl bg-gradient-to-br ${gradientFrom} ${gradientTo} bg-opacity-10 shadow-inner border border-white/5`}>
                <div className={`${colorClass} opacity-90`}>
                    {icon}
                </div>
            </div>
        </div>
    </motion.div>
);

// --- Quick Link Card ---
const QuickLinkCard = ({ title, desc, icon, to, colorFrom, colorTo }) => (
    <Link to={to} className="block group">
        <div className="relative overflow-hidden bg-[#0F1523] border border-white/5 rounded-2xl p-5 hover:bg-[#131b2c] transition-colors duration-300">
            {/* Subtle Gradient Hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>

            <div className="flex items-center gap-4 relative z-10">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${colorFrom} ${colorTo} shadow-md`}>
                    <div className="text-white text-lg">
                        {icon}
                    </div>
                </div>
                <div>
                    <h4 className="text-white font-semibold flex items-center gap-2">
                        {title}
                        <svg className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </h4>
                    <p className="text-slate-400 text-xs mt-0.5">{desc}</p>
                </div>
            </div>
        </div>
    </Link>
);

// --- Dummy Data for Productivity Chart ---
const actData = [
    { name: 'Mon', completed: 2 },
    { name: 'Tue', completed: 5 },
    { name: 'Wed', completed: 3 },
    { name: 'Thu', completed: 8 },
    { name: 'Fri', completed: 4 },
    { name: 'Sat', completed: 0 },
    { name: 'Sun', completed: 1 },
];

const DeveloperHome = () => {
    const [bugs, setBugs] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth(); // For profile

    useEffect(() => {
        const fetchBugs = async () => {
            try {
                const res = await api.get('/bugs/my-bugs');
                setBugs(res.data);
            } catch (error) {
                console.error("Failed to fetch dev bugs:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBugs();
    }, []);

    const assignedIssues = bugs.length;
    const resolvedIssues = bugs.filter(b => ['Resolved', 'Ready for Testing', 'Closed', 'Ready for Test', 'Fixed'].includes(b.status)).length;
    const inProgress = bugs.filter(b => b.status === 'In Progress').length;
    const highPriority = bugs.filter(b => ['High', 'Critical'].includes(b.priority) && !['Resolved', 'Ready for Testing', 'Closed', 'Ready for Test', 'Fixed'].includes(b.status)).length;

    // Calculate progression percentage purely for UI mockup
    const sprintProgress = assignedIssues > 0 ? Math.round((resolvedIssues / assignedIssues) * 100) : 0;

    return (
        <div className="space-y-8 bg-gradient-to-br from-[#0B1120] to-[#111827] min-h-screen text-slate-200 p-2 lg:p-4 rounded-3xl pb-20">

            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">Code <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Workspace</span></h1>
                    <p className="text-slate-400 mt-1 text-sm font-medium">Sprint velocity and active engineering tasks.</p>
                </motion.div>

                {/* Profile Mini-Panel */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-4 bg-[#0F1523] border border-white/5 py-2 px-4 rounded-full shadow-lg"
                >
                    <div className="text-right hidden sm:block">
                        <p className="text-xs font-bold text-white leading-none">{user?.username || 'Developer'}</p>
                        <p className="text-[10px] text-emerald-400 font-medium">● Online</p>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-inner">
                        {user?.username ? user.username.charAt(0).toUpperCase() : 'D'}
                    </div>
                </motion.div>
            </div>

            {/* Top Metrics Grid */}
            <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
                <StatCard title="Active Queue" value={loading ? '-' : assignedIssues} icon={<FaBug className="text-xl" />} colorClass="text-blue-400" gradientFrom="from-blue-600" gradientTo="to-indigo-600" trend="0 queue delta" />
                <StatCard title="In Progress" value={loading ? '-' : inProgress} icon={<FaSpinner className="text-xl animate-[spin_3s_linear_infinite]" />} colorClass="text-amber-400" gradientFrom="from-amber-500" gradientTo="to-orange-600" trend="Active Branch" />
                <StatCard title="P0/P1 Blockers" value={loading ? '-' : highPriority} icon={<FaFire className="text-xl" />} colorClass="text-red-400" gradientFrom="from-rose-500" gradientTo="to-red-600" trend={highPriority > 0 ? "Needs attention" : "All clear"} />
                <StatCard title="Resolved (Sprint)" value={loading ? '-' : resolvedIssues} icon={<FaCheckCircle className="text-xl" />} colorClass="text-emerald-400" gradientFrom="from-emerald-500" gradientTo="to-teal-600" trend="+12% velocity" />
            </motion.div>


            {/* Main Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Data Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="lg:col-span-2 bg-[#0F1523]/80 backdrop-blur-md border border-white/5 rounded-2xl shadow-xl flex flex-col overflow-hidden"
                >
                    <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <FaClipboardList className="text-blue-400" /> Current Sprint Board
                        </h3>
                        <Link to="my-bugs" className="px-4 py-1.5 text-xs font-semibold bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-full hover:bg-blue-600 hover:text-white transition-all">
                            Full View
                        </Link>
                    </div>
                    <div className="p-0 flex-1 relative min-h-[400px]">
                        {loading ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <FaSpinner className="animate-spin text-3xl text-blue-500" />
                            </div>
                        ) : (
                            <MyBugList limit={6} isWidget={true} preloadData={bugs} />
                        )}
                    </div>
                </motion.div>

                {/* Right Column: Widgets */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                    className="space-y-6"
                >
                    {/* Productivity Chart Mini-Widget */}
                    <div className="bg-[#0F1523]/80 backdrop-blur-md border border-white/5 rounded-2xl p-5 shadow-xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2"><FaChartLine className="text-indigo-400" /> Weekly Burn</h3>
                            <span className="text-xs text-emerald-400 font-semibold bg-emerald-400/10 px-2 py-0.5 rounded">Optimal</span>
                        </div>

                        <div className="h-32 w-full -ml-2">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={actData}>
                                    <defs>
                                        <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Area type="monotone" dataKey="completed" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorComp)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="mt-4">
                            <div className="flex justify-between text-xs text-slate-400 mb-1">
                                <span>Sprint Completion</span>
                                <span>{sprintProgress}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${sprintProgress}%` }}
                                    transition={{ duration: 1, delay: 0.5 }}
                                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500"
                                ></motion.div>
                            </div>
                        </div>
                    </div>

                    {/* Next Up Links */}
                    <div className="bg-[#0F1523]/80 backdrop-blur-md border border-white/5 rounded-2xl p-5 shadow-xl">
                        <h3 className="text-sm font-bold text-slate-300 mb-4 px-1 flex items-center gap-2"><FaRegClock className="text-purple-400" /> Quick Access</h3>
                        <div className="space-y-3">
                            <QuickLinkCard
                                title="Sprint Board" desc="Kanban view of priorities"
                                to="sprint-board" icon={<FaClipboardList />}
                                colorFrom="from-purple-600" colorTo="to-indigo-600"
                            />
                            <QuickLinkCard
                                title="Code Repositories" desc="Commits and files"
                                to="projects" icon={<FaBug />}
                                colorFrom="from-blue-600" colorTo="to-cyan-600"
                            />
                            <QuickLinkCard
                                title="Engineering Team" desc="Collab & reviews"
                                to="teams" icon={<FaUsers />}
                                colorFrom="from-emerald-600" colorTo="to-teal-600"
                            />
                        </div>
                    </div>

                </motion.div>
            </div>
        </div>
    );
};

const DeveloperDashboard = () => {
    return (
        <div className="bg-[#0B1120] min-h-screen">
            <Routes>
                <Route index element={<DeveloperHome />} />
                <Route path="dashboard" element={<DeveloperHome />} />
                {/* Keep full width routing wrappers styled */}
                <Route path="my-bugs" element={<div className="min-h-screen bg-gradient-to-br from-[#0B1120] to-[#111827] p-6"><MyBugList /></div>} />
                <Route path="projects" element={<div className="bg-[#0B1120]"><UserProjects /></div>} />
                <Route path="sprint-board" element={<div className="bg-[#0B1120]"><UserSprintBoard /></div>} />
                <Route path="teams" element={<div className="bg-[#0B1120]"><UserTeams /></div>} />
            </Routes>
        </div>
    );
};

export default DeveloperDashboard;
