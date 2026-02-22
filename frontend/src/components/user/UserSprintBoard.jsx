
import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaPlus, FaCalendarAlt, FaUser, FaBug, FaTrash } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

const UserSprintBoard = () => {
    // ... existing state ...

    // ... existing functions ...

    const handleDeleteSprint = async (sprintId) => {
        if (window.confirm('Are you sure you want to delete this sprint? This will unassign all bugs associated with it.')) {
            try {
                await api.delete(`/sprints/${sprintId}`);
                toast.success('Sprint deleted successfully');
                fetchInitialData();
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete sprint');
            }
        }
    };

    // ... rest of component ...

    const [sprints, setSprints] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal States
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showAddIssueModal, setShowAddIssueModal] = useState(false);

    // Data for Modals
    const [selectedSprintId, setSelectedSprintId] = useState(null);
    const [backlogBugs, setBacklogBugs] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]); // All testers

    // Form States
    const [newSprint, setNewSprint] = useState({ name: '', start_date: '', end_date: '', projectId: '' });
    const [issueAssignment, setIssueAssignment] = useState({ bugId: '', testerId: '' });

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [sprintsRes, projectsRes, teamRes] = await Promise.all([
                api.get('/sprints'),
                api.get('/projects'), // Assuming this returns all projects user has access to
                api.get('/auth/team')
            ]);
            setSprints(sprintsRes.data);
            setProjects(projectsRes.data);
            setTeamMembers(teamRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching data", error);
            toast.error("Failed to load sprint board data");
            setLoading(false);
        }
    };

    const handleCreateSprint = async (e) => {
        e.preventDefault();
        try {
            // 1. Create Sprint
            const { data: sprint } = await api.post('/sprints', newSprint);

            // 2. If an issue is selected, add it to the new sprint
            if (issueAssignment.bugId) {
                await api.post('/sprints/add-bug', {
                    sprintId: sprint.id,
                    bugId: issueAssignment.bugId,
                    testerId: issueAssignment.testerId
                });
                toast.success("Sprint created & Issue assigned!");
            } else {
                toast.success("Sprint created successfully!");
            }

            setShowCreateModal(false);
            setNewSprint({ name: '', start_date: '', end_date: '', projectId: '' });
            setIssueAssignment({ bugId: '', testerId: '' }); // Reset assignment
            fetchInitialData(); // Refresh list
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create sprint");
        }
    };

    const openAddIssueModal = async (sprintId, projectId) => {
        setSelectedSprintId(sprintId);
        try {
            const { data } = await api.get(`/sprints/backlog/${projectId}`);
            setBacklogBugs(data);
            setShowAddIssueModal(true);
            setIssueAssignment({ bugId: '', testerId: '' });
        } catch (error) {
            toast.error("Failed to fetch backlog");
        }
    };

    const handleAddIssue = async (e) => {
        e.preventDefault();
        try {
            await api.post('/sprints/add-bug', {
                sprintId: selectedSprintId,
                ...issueAssignment
            });
            toast.success("Issue added to sprint!");
            setShowAddIssueModal(false);
            fetchInitialData(); // Refresh sprints to show new bug
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to add issue");
        }
    };

    const testers = teamMembers.filter(m => m.Role.name === 'Tester');

    if (loading) return <div className="text-white">Loading Sprint Board...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">Sprint Board</h1>
                    <p className="text-slate-400">Manage sprints and assign tasks to testers.</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-500 flex items-center gap-2 shadow-lg shadow-blue-500/20"
                >
                    <FaPlus /> Create Sprint
                </button>
            </div>

            <div className="grid grid-cols-1 gap-6 overflow-x-auto">
                {sprints.map(sprint => (
                    <div key={sprint.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 min-w-[300px]">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-white">{sprint.name}</h3>
                                <p className="text-sm text-blue-400">{sprint.Project?.name}</p>
                                <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                                    <span className="flex items-center gap-1"><FaCalendarAlt /> {sprint.start_date} - {sprint.end_date}</span>
                                    <span className={`px-2 py-0.5 rounded-full border ${sprint.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'
                                        }`}>{sprint.status}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => openAddIssueModal(sprint.id, sprint.projectId)}
                                    className="text-sm bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-lg transition-colors border border-slate-700"
                                >
                                    + Add Issue
                                </button>
                                <button
                                    onClick={() => handleDeleteSprint(sprint.id)}
                                    className="text-sm bg-red-900/20 hover:bg-red-900/40 text-red-400 px-3 py-1.5 rounded-lg transition-colors border border-red-900/30"
                                    title="Delete Sprint"
                                >
                                    <FaTrash size={14} />
                                </button>
                            </div>
                        </div>

                        {/* Bugs List */}
                        <div className="space-y-3">
                            {sprint.Bugs && sprint.Bugs.length > 0 ? (
                                sprint.Bugs.map(bug => (
                                    <div key={bug.id} className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-sm font-medium text-slate-200 line-clamp-1">{bug.title}</span>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${bug.priority === 'High' || bug.priority === 'Critical' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'
                                                }`}>{bug.priority}</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-slate-500">
                                            <div className="flex items-center gap-1" title="Tester">
                                                <FaBug className="text-green-500" /> {bug.tester?.username || 'Unassigned'}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-slate-600 border-2 border-dashed border-slate-800 rounded-xl">
                                    No issues in this sprint
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Create Sprint Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <h2 className="text-xl font-bold text-white mb-4">Create New Sprint</h2>
                        <form onSubmit={handleCreateSprint} className="space-y-6">

                            {/* Sprint Details Section */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wider border-b border-slate-800 pb-2">Sprint Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">Project</label>
                                        <select
                                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={newSprint.projectId}
                                            onChange={(e) => {
                                                setNewSprint({ ...newSprint, projectId: e.target.value });
                                                // Fetch backlog for this project immediately when selected
                                                if (e.target.value) {
                                                    api.get(`/sprints/backlog/${e.target.value}`).then(res => setBacklogBugs(res.data));
                                                } else {
                                                    setBacklogBugs([]);
                                                }
                                            }}
                                            required
                                        >
                                            <option value="">Select Project</option>
                                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">Sprint Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Sprint 1 - Core Features"
                                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={newSprint.name}
                                            onChange={(e) => setNewSprint({ ...newSprint, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">Start Date</label>
                                        <input
                                            type="date"
                                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={newSprint.start_date}
                                            onChange={(e) => setNewSprint({ ...newSprint, start_date: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">End Date</label>
                                        <input
                                            type="date"
                                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={newSprint.end_date}
                                            onChange={(e) => setNewSprint({ ...newSprint, end_date: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Initial Issue Assignment Section */}
                            <div className="space-y-4">

                                <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-slate-400 text-sm mb-1">Select Issue to Add</label>
                                            <select
                                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-green-500 outline-none"
                                                value={issueAssignment.bugId}
                                                onChange={(e) => setIssueAssignment({ ...issueAssignment, bugId: e.target.value })}
                                            >
                                                <option value="">Skip adding issue for now</option>
                                                {backlogBugs.length > 0 ? (
                                                    backlogBugs.map(bug => <option key={bug.id} value={bug.id}>[{bug.type}] {bug.title}</option>)
                                                ) : (
                                                    <option disabled>Select a project to see backlog items</option>
                                                )}
                                            </select>
                                        </div>

                                        {issueAssignment.bugId && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
                                                <div>
                                                    <label className="block text-slate-400 text-sm mb-1">Assign Tester (Optional)</label>
                                                    <select
                                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-green-500 outline-none"
                                                        value={issueAssignment.testerId}
                                                        onChange={(e) => setIssueAssignment({ ...issueAssignment, testerId: e.target.value })}
                                                    >
                                                        <option value="">Select Tester</option>
                                                        {testers.map(tester => <option key={tester.id} value={tester.id}>{tester.username}</option>)}
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancel</button>
                                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-500 font-medium">
                                    {issueAssignment.bugId ? 'Create Sprint & Assign Issue' : 'Create Sprint Only'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Add Issue Modal */}
            {showAddIssueModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <h2 className="text-xl font-bold text-white mb-4">Add Issue to Sprint</h2>
                        <form onSubmit={handleAddIssue} className="space-y-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Select Issue (Backlog)</label>
                                <select
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={issueAssignment.bugId}
                                    onChange={(e) => setIssueAssignment({ ...issueAssignment, bugId: e.target.value })}
                                    required
                                >
                                    <option value="">Select an Issue</option>
                                    {backlogBugs.length > 0 ? (
                                        backlogBugs.map(bug => <option key={bug.id} value={bug.id}>[{bug.type}] {bug.title}</option>)
                                    ) : (
                                        <option disabled>No issues in backlog</option>
                                    )}
                                </select>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Assign Tester (Optional)</label>
                                <select
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={issueAssignment.testerId}
                                    onChange={(e) => setIssueAssignment({ ...issueAssignment, testerId: e.target.value })}
                                >
                                    <option value="">Select Tester</option>
                                    {testers.map(tester => <option key={tester.id} value={tester.id}>{tester.username}</option>)}
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setShowAddIssueModal(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancel</button>
                                <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-500">Add & Assign</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default UserSprintBoard;
