import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaBug, FaProjectDiagram, FaUserTie, FaUserCog } from 'react-icons/fa';

const UserBugManagement = () => {
    const [bugs, setBugs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBugs = async () => {
            try {
                const { data } = await api.get('/admin/user-bugs');
                setBugs(data);
            } catch (error) {
                console.error("Failed to fetch user bugs", error);
            } finally {
                setLoading(false);
            }
        };

        fetchBugs();
    }, []);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Open': return 'bg-red-500/10 text-red-500 border-red-500/20';
            case 'In Progress': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'In Review': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
            case 'Closed': return 'bg-green-500/10 text-green-500 border-green-500/20';
            default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
        }
    };

    if (loading) return <div className="text-white p-6">Loading bug management data...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <FaBug className="text-blue-500" />
                        User Reported Bugs
                    </h1>
                    <p className="text-slate-400 text-sm">Monitor tracking and assignment of issues specifically reported by standard Users.</p>
                </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300">
                        <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Issue Title</th>
                                <th className="px-6 py-4 font-semibold">User (Reporter)</th>
                                <th className="px-6 py-4 font-semibold">Assigned Dev</th>
                                <th className="px-6 py-4 font-semibold">Assigned Tester</th>
                                <th className="px-6 py-4 font-semibold">Status / Priority</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {bugs.map((bug) => (
                                <tr key={bug.id} className="hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-white mb-1">{bug.title}</div>
                                        <div className="text-xs text-slate-500 flex items-center gap-1">
                                            <FaProjectDiagram /> {bug.Project?.name || 'No Project'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold">
                                                {bug.reporter?.username?.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-white">{bug.reporter?.username}</div>
                                                <div className="text-xs text-slate-500">{bug.reporter?.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {bug.assignee ? (
                                            <div className="flex items-center gap-2 text-slate-300">
                                                <FaUserTie className="text-blue-400" /> {bug.assignee.username}
                                            </div>
                                        ) : (
                                            <span className="text-slate-500 italic">Unassigned</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {bug.tester ? (
                                            <div className="flex items-center gap-2 text-slate-300">
                                                <FaUserCog className="text-purple-400" /> {bug.tester.username}
                                            </div>
                                        ) : (
                                            <span className="text-slate-500 italic">Unassigned</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(bug.status)}`}>
                                                {bug.status}
                                            </span>
                                            <span className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded-full text-xs border border-slate-700">
                                                {bug.priority}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {bugs.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                                        No bugs have been reported by users yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UserBugManagement;
