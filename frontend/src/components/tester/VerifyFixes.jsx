import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaCheckCircle, FaTimesCircle, FaBug, FaSearch, FaFilter, FaEye } from 'react-icons/fa';
import { toast } from 'react-toastify';
import BugDetail from '../common/BugDetail';

const VerifyFixes = () => {
    const [bugs, setBugs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [selectedBugId, setSelectedBugId] = useState(null);

    useEffect(() => {
        const fetchAssignments = async () => {
            try {
                const { data } = await api.get('/users/tester-assignments');
                setBugs(data);
            } catch (error) {
                console.error("Failed to fetch assignments", error);
                toast.error("Failed to load assignments");
            } finally {
                setLoading(false);
            }
        };

        fetchAssignments();
    }, []);

    const handleVerify = async (bugId) => {
        try {
            await api.put(`/bugs/${bugId}/status`, { status: 'Fixed' });
            toast.success("Bug marked as Fixed!");
            setBugs(bugs.map(b => b.id === bugId ? { ...b, status: 'Fixed' } : b));
        } catch (error) {
            toast.error("Failed to update bug status");
        }
    };

    const handleReject = async (bugId) => {
        try {
            await api.put(`/bugs/${bugId}/status`, { status: 'To Do' });
            toast.info("Bug moved back to To Do.");
            setBugs(bugs.map(b => b.id === bugId ? { ...b, status: 'To Do' } : b));
        } catch (error) {
            toast.error("Failed to update bug status");
        }
    };

    const filteredBugs = filter === 'All' ? bugs : bugs.filter(b => b.status === filter);

    if (loading) return <div className="text-white p-8">Loading assignments...</div>;

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 min-h-[600px]">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <FaCheckCircle className="text-green-500" />
                        Verify Fixes
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Review and verify bug fixes assigned to you.
                    </p>
                </div>
                <div className="flex gap-3">
                    <select
                        className="bg-slate-800 border border-slate-700 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="In Review">In Review (Ready for QA)</option>
                        <option value="Fixed">Fixed</option>
                        <option value="To Do">To Do</option>
                    </select>
                </div>
            </div>

            {filteredBugs.length === 0 ? (
                <div className="text-center py-20 text-slate-500">
                    <FaCheckCircle className="mx-auto text-4xl mb-4 opacity-20" />
                    <p>No bugs found for verification.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredBugs.map(bug => (
                        <div key={bug.id} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex justify-between items-center hover:bg-slate-800 transition">
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-lg ${bug.priority === 'High' ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/20 text-blue-500'}`}>
                                    <FaBug />
                                </div>
                                <div>
                                    <h3 className="text-white font-medium text-lg">{bug.title}</h3>
                                    <p className="text-slate-400 text-sm mb-1">{bug.Project?.name} • Assigned by {bug.assignee?.username || 'Unknown'}</p>
                                    <span className={`text-xs px-2 py-0.5 rounded-full border ${bug.status === 'In Review' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                                        bug.status === 'Fixed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                            'bg-slate-700 text-slate-300 border-slate-600'
                                        }`}>
                                        {bug.status}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => setSelectedBugId(bug.id)}
                                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition flex items-center gap-2"
                                >
                                    <FaEye /> View Details
                                </button>
                                {bug.status === 'In Review' && (
                                    <>
                                        <button
                                            onClick={() => handleVerify(bug.id)}
                                            className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-sm font-medium transition flex items-center gap-2"
                                        >
                                            <FaCheckCircle /> Pass
                                        </button>
                                        <button
                                            onClick={() => handleReject(bug.id)}
                                            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium transition flex items-center gap-2"
                                        >
                                            <FaTimesCircle /> Fail
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {selectedBugId && (
                <BugDetail
                    bugId={selectedBugId}
                    onClose={() => setSelectedBugId(null)}
                />
            )}
        </div>
    );
};

export default VerifyFixes;
