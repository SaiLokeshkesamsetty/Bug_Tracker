import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { FaEye, FaSearch, FaFilter, FaLayerGroup } from 'react-icons/fa';
import BugDetail from '../common/BugDetail';
import { motion, AnimatePresence } from 'framer-motion';

const MyBugList = ({ limit, isWidget = false, preloadData = null }) => {
    const [bugs, setBugs] = useState(preloadData || []);
    const [loading, setLoading] = useState(!preloadData);
    const [selectedBugId, setSelectedBugId] = useState(null);

    // Filters & Search State
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');

    const fetchBugs = async () => {
        try {
            const { data } = await api.get('/bugs/my-bugs');
            setBugs(data);
        } catch (error) {
            console.error("Failed to fetch bugs", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!preloadData) {
            fetchBugs();
        } else {
            setBugs(preloadData);
            setLoading(false);
        }
    }, [preloadData]);

    const handleStatusChange = async (bugId, newStatus) => {
        try {
            await api.put(`/bugs/${bugId}/status`, { status: newStatus });
            toast.success(`Bug status updated to ${newStatus}`);
            if (!preloadData) {
                fetchBugs();
            } else {
                // Optimistic local update so widget doesn't require a full upstream reload
                setBugs(bugs.map(b => b.id === bugId ? { ...b, status: newStatus } : b));
            }
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    // Filter Logic
    const filteredBugs = bugs.filter(bug => {
        const matchesSearch = bug.title.toLowerCase().includes(searchTerm.toLowerCase()) || bug.id.toString().includes(searchTerm);
        const matchesStatus = statusFilter === 'All' || bug.status === statusFilter;
        const matchesPriority = priorityFilter === 'All' || bug.priority === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
    });

    const displayBugs = limit ? filteredBugs.slice(0, limit) : filteredBugs;

    // Helper Badges
    const getPriorityBadge = (priority) => {
        const colors = {
            'Low': 'text-slate-400 bg-slate-500/10 border-slate-500/20',
            'Medium': 'text-blue-400 bg-blue-500/10 border-blue-500/20',
            'High': 'text-orange-400 bg-orange-500/10 border-orange-500/20',
            'Critical': 'text-rose-400 bg-rose-500/10 border-rose-500/20'
        };
        return <span className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-full border ${colors[priority] || colors['Medium']}`}>{priority}</span>
    };

    const getStatusBadge = (status) => {
        const colors = {
            'Open': 'text-red-400 bg-red-500/10 border-red-500/20',
            'To Do': 'text-slate-400 bg-slate-500/10 border-slate-500/20',
            'In Progress': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
            'Fixed': 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
            'Closed': 'text-slate-500 bg-slate-500/5 border-slate-500/10'
        };
        return (
            <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${status === 'In Progress' ? 'bg-amber-400 animate-pulse' : status === 'Fixed' ? 'bg-emerald-400' : 'bg-red-400'}`}></div>
                <span className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border ${colors[status] || 'text-blue-400 bg-blue-500/10 border-blue-500/20'}`}>
                    {status}
                </span>
            </div>
        );
    };

    if (loading) return (
        <div className="flex justify-center items-center h-40">
            <FaSpinner className="animate-spin text-2xl text-blue-500" />
        </div>
    );

    return (
        <div className={`w-full ${!isWidget ? 'bg-[#0F1523] border border-white/5 rounded-2xl p-6 shadow-2xl' : ''}`}>

            {/* Header & Controls (Only show if NOT in widget mode, or specifically desired) */}
            {!isWidget && (
                <div className="mb-6 space-y-4">
                    <div className="flex justify-between items-end">
                        <div>
                            <h2 className="text-2xl font-bold text-white tracking-tight">Assigned Issues</h2>
                            <p className="text-slate-400 text-sm mt-1">Manage and update your active tickets</p>
                        </div>
                        <div className="text-sm border border-white/10 bg-white/5 px-3 py-1.5 rounded-lg text-slate-300">
                            Total: <span className="text-white font-bold">{filteredBugs.length}</span>
                        </div>
                    </div>

                    {/* Filters Toolbar */}
                    <div className="flex flex-col sm:flex-row gap-4 bg-black/20 p-3 rounded-xl border border-white/5 backdrop-blur-sm">
                        <div className="relative flex-1">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input
                                type="text" placeholder="Search by ID or title..."
                                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                                className="w-full bg-[#131b2c] border border-slate-700/50 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500/50 transition-all"
                            />
                        </div>
                        <div className="flex gap-2">
                            <select
                                value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                                className="bg-[#131b2c] border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Open">Open</option>
                                <option value="To Do">To Do</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Fixed">Fixed</option>
                            </select>
                            <select
                                value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}
                                className="bg-[#131b2c] border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="All">All Priorities</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>
                    </div>
                </div>
            )}

            {/* Premium Data Grid */}
            <div className="overflow-x-auto rounded-xl border border-white/5 custom-scrollbar bg-black/10">
                <table className="min-w-full text-left border-collapse">
                    <thead className="bg-[#131b2c]/80 text-xs uppercase tracking-wider text-slate-400 border-b border-white/5 sticky top-0 backdrop-blur-md z-10">
                        <tr>
                            <th className="px-5 py-4 font-semibold">Tag</th>
                            <th className="px-5 py-4 font-semibold w-1/3">Issue Title</th>
                            <th className="px-5 py-4 font-semibold">Priority</th>
                            <th className="px-5 py-4 font-semibold">Status</th>
                            <th className="px-5 py-4 font-semibold text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                        <AnimatePresence>
                            {displayBugs.length === 0 ? (
                                <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <td colSpan="5" className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-4 text-slate-600">
                                                <FaLayerGroup size={24} />
                                            </div>
                                            <p className="text-slate-400 font-medium">No assigned bugs found.</p>
                                            <p className="text-slate-600 text-sm mt-1">You're all caught up!</p>
                                        </div>
                                    </td>
                                </motion.tr>
                            ) : (
                                displayBugs.map((bug) => (
                                    <motion.tr
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        key={bug.id}
                                        className="group hover:bg-white/[0.02] transition-colors duration-200"
                                    >
                                        <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 font-mono">
                                            #{bug.id}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="text-sm font-medium text-slate-200 group-hover:text-blue-400 transition-colors line-clamp-1">
                                                {bug.title}
                                            </div>
                                            {bug.Project && <div className="text-[10px] text-slate-500 mt-1 uppercase tracking-wide">{bug.Project.name}</div>}
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {getPriorityBadge(bug.priority)}
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {getStatusBadge(bug.status)}
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {/* Status Modifiers */}
                                                {['Open', 'To Do'].includes(bug.status) && (
                                                    <button onClick={() => handleStatusChange(bug.id, 'In Progress')} className="text-xs px-3 py-1.5 bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white rounded-md transition-all border border-blue-500/20 font-medium">
                                                        Start
                                                    </button>
                                                )}
                                                {bug.status === 'In Progress' && (
                                                    <button onClick={() => handleStatusChange(bug.id, 'Fixed')} className="text-xs px-3 py-1.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-md transition-all border border-emerald-500/20 font-medium">
                                                        Mark Fixed
                                                    </button>
                                                )}

                                                {/* View Button */}
                                                <button
                                                    onClick={() => setSelectedBugId(bug.id)}
                                                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded transition-colors"
                                                    title="View Details"
                                                >
                                                    <FaEye size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>

            {/* Expanded Modal */}
            {selectedBugId && (
                <BugDetail bugId={selectedBugId} onClose={() => setSelectedBugId(null)} />
            )}
        </div>
    );
};

export default MyBugList;
