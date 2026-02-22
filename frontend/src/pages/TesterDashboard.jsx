import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Routes, Route } from 'react-router-dom';
import { FaBug, FaCheckCircle, FaClipboardList, FaSearch, FaVial, FaSyncAlt } from 'react-icons/fa';
import UserProjects from '../components/user/UserProjects';
import UserSprintBoard from '../components/user/UserSprintBoard';
import UserTeams from '../components/user/UserTeams';
import UserIssues from '../components/user/UserIssues';
import VerifyFixes from '../components/tester/VerifyFixes';
import TestCases from '../components/tester/TestCases';
import RegressionTesting from '../components/tester/RegressionTesting';
import FixedProjects from '../components/tester/FixedProjects';

const StatCard = ({ title, value, icon, color }) => (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
        <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
            {icon}
        </div>
        <div className="relative z-10">
            <div className={`p-3 rounded-xl bg-slate-800 w-fit mb-4 ${color} bg-opacity-20 text-white`}>
                {icon}
            </div>
            <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
            <p className="text-3xl font-bold text-white mb-2">{value}</p>
        </div>
    </div>
);

const TesterHome = () => {
    const [stats, setStats] = useState({
        assignedIssues: 0,
        projectsResolved: 0,
        testingDone: 0,
        regressionDone: 0
    });
    const [loading, setLoading] = useState(true);

    // Fetch dynamic stats from backend

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/tests/tester-stats');
                setStats(res.data);
            } catch (error) {
                console.error("Failed to fetch QA stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-1">QA Dashboard</h1>
                <p className="text-slate-400">Manage testing cycles, verify fixes, and track quality metrics.</p>
            </div>

            {/* Stats Grid */}
            <div className={`grid grid-cols-1 md:grid-cols-4 gap-6 transition-opacity duration-300 ${loading ? 'opacity-50' : 'opacity-100'}`}>
                <StatCard
                    title="Total Assigned Issues"
                    value={stats.assignedIssues}
                    icon={<FaBug className="text-xl" />}
                    color="text-red-500"
                />
                <StatCard
                    title="Total Testing Done"
                    value={stats.testingDone}
                    icon={<FaVial className="text-xl" />}
                    color="text-purple-500"
                />
                <StatCard
                    title="Total Regression Done"
                    value={stats.regressionDone}
                    icon={<FaSyncAlt className="text-xl" />}
                    color="text-blue-500"
                />
                <StatCard
                    title="Projects Resolved"
                    value={stats.projectsResolved}
                    icon={<FaCheckCircle className="text-xl" />}
                    color="text-green-500"
                />
            </div>

            {/* Quick Actions / Recent Activity Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-xl font-bold text-white mb-6">Recent Activity</h3>
                    <div className="space-y-4 text-slate-400 text-sm">
                        <p>• Bug <span className="text-white">#1024</span> verified by You</p>
                        <p>• Test Suite <span className="text-white">Auth Flow</span> passed</p>
                        <p>• New Bug <span className="text-white">#1029</span> reported</p>
                    </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-xl font-bold text-white mb-6">Upcoming Tasks</h3>
                    <div className="space-y-4 text-slate-400 text-sm">
                        <p>• Regression Testing for v2.1</p>
                        <p>• Verify fix for <span className="text-white">Login Issue</span></p>
                    </div>
                </div>
            </div>
        </div>
    );
}

const TesterDashboard = () => {
    return (
        <Routes>
            <Route index element={<TesterHome />} />
            <Route path="dashboard" element={<TesterHome />} />
            <Route path="projects" element={<UserProjects />} />
            <Route path="sprint-board" element={<UserSprintBoard />} />
            <Route path="teams" element={<UserTeams />} />
            <Route path="report-bug" element={<UserIssues />} />
            <Route path="my-bugs" element={<UserIssues />} />
            <Route path="verify-fixes" element={<VerifyFixes />} />
            <Route path="test-cases" element={<TestCases />} />
            <Route path="regression" element={<RegressionTesting />} />
            <Route path="fixed-projects" element={<FixedProjects />} />
        </Routes>
    );
};

export default TesterDashboard;
