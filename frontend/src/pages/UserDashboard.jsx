import { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import api from '../utils/api';
import { FaBug, FaList, FaPlus, FaCheckDouble } from 'react-icons/fa';
import UserReportedList from '../components/user/UserReportedList';
import UserBugReportForm from '../components/user/UserBugReportForm';
import UserProjects from '../components/user/UserProjects';
import UserIssues from '../components/user/UserIssues';
import UserTeams from '../components/user/UserTeams';
import UserSprintBoard from '../components/user/UserSprintBoard';
import TesterUpdates from '../components/user/TesterUpdates';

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

const UserHome = () => {
    const [bugs, setBugs] = useState([]);

    useEffect(() => {
        const fetchBugs = async () => {
            try {
                const { data } = await api.get('/users/reported-bugs');
                setBugs(data);
            } catch (error) {
                console.error("Failed to fetch bugs", error);
            }
        };
        fetchBugs();
    }, []);

    const openBugs = bugs.filter(b => b.status !== 'Closed').length;
    const closedBugs = bugs.filter(b => b.status === 'Closed').length;

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">My Dashboard</h1>
                    <p className="text-slate-400">Track issues you've reported and their status.</p>
                </div>
                <Link
                    to="report-issue"
                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-500 flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all hover:scale-105"
                >
                    <FaPlus /> Report New Issue
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Total Reported"
                    value={bugs.length}
                    icon={<FaList className="text-xl" />}
                    color="text-blue-500"
                />
                <StatCard
                    title="Open Issues"
                    value={openBugs}
                    icon={<FaBug className="text-xl" />}
                    color="text-orange-500"
                />
                <StatCard
                    title="Resolved"
                    value={closedBugs}
                    icon={<FaCheckDouble className="text-xl" />}
                    color="text-green-500"
                />
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">Reported Issues History</h2>
                    {/* Add filter/sort controls here if needed */}
                </div>
                <UserReportedList bugs={bugs} />
            </div>
        </div>
    );
};

const UserDashboard = () => {
    return (
        <Routes>
            <Route index element={<UserHome />} />
            <Route path="dashboard" element={<UserHome />} />
            <Route path="report-issue" element={<UserIssues />} />
            <Route path="projects" element={<UserProjects />} />
            <Route path="sprint-board" element={<UserSprintBoard />} />
            <Route path="teams" element={<UserTeams />} />
            <Route path="tester-updates" element={<TesterUpdates />} />
        </Routes>
    );
};

export default UserDashboard;
