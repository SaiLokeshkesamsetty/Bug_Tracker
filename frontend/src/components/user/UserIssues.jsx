
import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaSearch, FaFilter, FaPlus, FaSync, FaTrash, FaUser, FaCircle } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import UserBugReportForm from './UserBugReportForm';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const UserIssues = () => {
    const [bugs, setBugs] = useState([
        { id: 'DEBUG', title: 'IF YOU SEE THIS REFRESH WORKED', status: 'New', priority: 'High', severity: 'Blocker', Project: { name: 'DEBUG PROJECT' }, type: 'Bug' }
    ]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterPriority, setFilterPriority] = useState('All');

    const { user } = useAuth();

    // Fetch bugs
    const fetchBugs = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/users/reported-bugs');
            setBugs(data);
        } catch (error) {
            console.error("Failed to fetch bugs", error);
            // toast.error("Failed to load issues");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (bugId, newStatus) => {
        try {
            await api.put(`/bugs/${bugId}/status`, { status: newStatus });
            toast.success(`Status updated to ${newStatus}`);
            // Optimistic update
            setBugs(bugs.map(bug => bug.id === bugId ? { ...bug, status: newStatus } : bug));
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to update status');
        }
    };

    useEffect(() => {
        fetchBugs();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this issue?')) {
            try {
                await api.delete(`/bugs/${id}`);
                toast.success('Issue deleted successfully');
                fetchBugs();
            } catch (error) {
                console.error(error);
                toast.error(error.response?.data?.message || 'Failed to delete issue');
            }
        }
    };

    // Filter Logic
    const filteredBugs = bugs.filter(bug => {
        const matchesSearch = bug.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            bug.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            bug.Project?.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'All' || bug.status === filterStatus;
        const matchesPriority = filterPriority === 'All' || bug.priority === filterPriority;
        return matchesSearch && matchesStatus && matchesPriority;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'Fixed':
            case 'Resolved': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'Closed': return 'bg-slate-700/50 text-slate-400 border-slate-600/50';
            case 'In Progress': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'In Review': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
            case 'To Do':
            default: return 'bg-slate-700/50 text-slate-300 border-slate-600/50'; // New/Open/To Do
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'High': return 'text-red-400';
            case 'Medium': return 'text-orange-400';
            case 'Low': return 'text-green-400';
            default: return 'text-slate-400';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-3xl font-bold text-white">Issues</h1>
                        <span className="px-2 py-0.5 text-xs font-medium bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded">
                            Local Mode ({bugs.length} total, {filteredBugs.length} filtered)
                        </span>
                    </div>
                    <p className="text-slate-400">Track, manage, and resolve software bugs.</p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all font-medium"
                    >
                        <FaPlus /> Report Issue
                    </button>
                    <button
                        onClick={fetchBugs}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl flex items-center gap-2 border border-slate-700 transition-all font-medium"
                    >
                        <FaSync className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                </div>
            </div>

            {/* Filters & Search Toolbar */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search issues..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-slate-300 focus:outline-none focus:border-blue-500 transition-colors placeholder-slate-600"
                    />
                </div>

                <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-300 focus:outline-none focus:border-blue-500 transition-colors cursor-pointer min-w-[140px]"
                    >
                        <option value="All">All Statuses</option>
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="In Review">In Review</option>
                        <option value="Fixed">Fixed</option>
                        <option value="Closed">Closed</option>
                    </select>

                    <select
                        value={filterPriority}
                        onChange={(e) => setFilterPriority(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-300 focus:outline-none focus:border-blue-500 transition-colors cursor-pointer min-w-[140px]"
                    >
                        <option value="All">All Priorities</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>
            </div>

            {/* Issues Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950/50 border-b border-slate-800 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                                <th className="p-4 pl-6">Issue Key</th>
                                <th className="p-4">Project</th>
                                <th className="p-4">Type</th>
                                <th className="p-4 w-1/3">Title</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Priority</th>
                                <th className="p-4">Severity</th>
                                <th className="p-4">Assignee</th>
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {filteredBugs.length > 0 ? (
                                filteredBugs.map((bug) => (
                                    <tr key={bug.id} className="hover:bg-slate-800/30 transition-colors group">
                                        <td className="p-4 pl-6 font-mono text-slate-400 text-sm">BUG-{bug.id}</td>
                                        <td className="p-4 text-blue-400 font-medium hover:underline cursor-pointer">
                                            {bug.Project?.name || 'Unknown Project'}
                                        </td>
                                        <td className="p-4">
                                            <span className="text-slate-300 text-sm">{bug.type || 'Bug'}</span>
                                        </td>
                                        <td className="p-4">
                                            <div className="font-medium text-slate-200">{bug.title}</div>
                                        </td>
                                        <td className="p-4">
                                            {user?.role === 'Tester' ? (
                                                <select
                                                    value={bug.status}
                                                    onChange={(e) => handleStatusChange(bug.id, e.target.value)}
                                                    className={`px-2 py-1 rounded-full text-xs font-semibold border bg-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer ${getStatusColor(bug.status)}`}
                                                >
                                                    <option value="To Do">To Do</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="In Review">In Review</option>
                                                    <option value="Fixed">Fixed</option>
                                                    <option value="Closed">Closed</option>
                                                </select>
                                            ) : (
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${getStatusColor(bug.status)}`}>
                                                    {bug.status}
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <FaCircle className={`text-[8px] ${getPriorityColor(bug.priority)}`} />
                                                <span className="text-slate-300 text-sm">{bug.priority}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-xs font-bold uppercase text-slate-500 tracking-wide">{bug.severity}</span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2" title="Tester">
                                                <div className="w-5 h-5 rounded-full bg-green-900/50 border border-green-500/30 flex items-center justify-center text-[8px] text-green-200">
                                                    T
                                                </div>
                                                <span className="text-slate-400 text-xs">
                                                    {bug.tester?.username || 'No Tester'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <button
                                                onClick={() => handleDelete(bug.id)}
                                                className="text-slate-600 hover:text-red-400 p-2 rounded hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="p-8 text-center text-slate-500">
                                        {loading ? 'Loading issues...' : 'No issues found matching your filters.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal for Creating Issue */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
                            onClick={() => setIsModalOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <UserBugReportForm
                                onClose={() => setIsModalOpen(false)}
                                onSuccess={() => {
                                    setIsModalOpen(false);
                                    fetchBugs();
                                }}
                            />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default UserIssues;
