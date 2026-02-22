import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaTimes, FaComment, FaDownload, FaProjectDiagram, FaCalendarAlt, FaFileArchive } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const BugDetail = ({ bugId, onClose }) => {
    const { user } = useAuth();
    const [bug, setBug] = useState(null);
    const [loading, setLoading] = useState(true);
    const [newComment, setNewComment] = useState('');
    // const [comments, setComments] = useState([]); // Assuming backend supports comments

    useEffect(() => {
        const fetchBug = async () => {
            try {
                // We need a specific GET /bugs/:id endpoint. 
                // Currently backend bugController getAllBugs returns all. 
                // Let's implement client-side find for now if backend update is too risky, 
                // OR better, update backend to support GET /bugs/:id.
                // Let's try to fetch all and find, or just update backend.
                // For valid implementation, I'll update backend bugController to include getBugById.
                // But to avoid context switching too much, let's just use what we have in cache or specific endpoint if I added it?
                // I didn't add GET /bugs/:id in backend. 
                // CHECK: Did I? 
                // route: router.get('/', getAllBugs); router.get('/my-bugs', getMyBugs);
                // No GET /:id. 
                // Workaround: Client-side filter from all bugs list is inefficient but works for MVP.
                // BETTER: Add GET /:id to backend. I will add it in the next step. 
                // For now, let's assume I will add it.
                const { data } = await api.get(`/bugs/${bugId}`);
                setBug(data);
            } catch (error) {
                const msg = error.response?.data?.message || error.message;
                const detail = error.response?.data?.error || '';
                const url = error.config?.url || '';
                toast.error(`Failed to load bug details: ${msg} | URL: ${url}`);
            } finally {
                setLoading(false);
            }
        };
        if (bugId) fetchBug();
    }, [bugId]);

    const handleStatusChange = async (e) => {
        const newStatus = e.target.value;
        try {
            await api.put(`/bugs/${bug.id}/status`, { status: newStatus });
            setBug({ ...bug, status: newStatus });
            toast.success('Status updated');
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    if (loading) return <div className="p-4">Loading...</div>;
    if (!bug) return <div className="p-4">Bug not found</div>;

    const canEditStatus = ['Admin', 'Developer', 'Tester'].includes(user.role);

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex justify-center items-center">
            <div className="relative mx-auto p-6 border border-slate-700 w-3/4 max-w-4xl shadow-2xl rounded-2xl bg-slate-800 max-h-[90vh] overflow-y-auto custom-scrollbar">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors bg-slate-700/50 hover:bg-slate-700 p-2 rounded-full">
                    <FaTimes size={18} />
                </button>

                <div className="mt-2">
                    <div className="flex justify-between items-start mb-6 border-b border-slate-700 pb-4">
                        <h3 className="text-2xl font-bold text-white">#{bug.id} {bug.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border 
                            ${bug.priority === 'Critical' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                            {bug.priority}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
                        <div className="col-span-2 space-y-6">
                            <div>
                                <h4 className="font-semibold text-slate-300 mb-2 uppercase text-xs tracking-wider">Description</h4>
                                <p className="text-slate-300 bg-slate-900/50 border border-slate-700 p-4 rounded-xl whitespace-pre-wrap leading-relaxed">{bug.description}</p>
                            </div>
                        </div>
                        <div className="space-y-5 bg-slate-900/50 border border-slate-700 p-5 rounded-xl">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Project</label>
                                <p className="text-white font-medium">{bug.Project ? bug.Project.name : '-'}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Sprint</label>
                                <p className="text-white font-medium">{bug.Sprint ? bug.Sprint.name : '-'}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Assigned To</label>
                                <p className="text-white font-medium">{bug.assignee ? bug.assignee.username : 'Unassigned'}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Reported By</label>
                                <p className="text-white font-medium">{bug.reporter ? bug.reporter.username : 'Unknown'}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Status</label>
                                {canEditStatus ? (
                                    <select
                                        value={bug.status}
                                        onChange={handleStatusChange}
                                        className="mt-1 block w-full pl-3 pr-10 py-2 text-sm bg-slate-800 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    >
                                        <option value="To Do">To Do</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="In Review">In Review</option>
                                        <option value="Fixed">Fixed</option>
                                        <option value="Closed">Closed</option>
                                    </select>
                                ) : (
                                    <span className={`inline-flex px-3 py-1 text-xs leading-5 font-bold rounded-full border
                                        ${bug.status === 'Closed' || bug.status === 'Fixed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                            bug.status === 'In Review' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                                                'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                                        {bug.status}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Project & Files Section */}
                    {bug.Project && (
                        <div className="mt-8 border-t border-slate-700 pt-6">
                            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                                <FaProjectDiagram className="text-blue-500" /> Project Details
                            </h4>
                            <div className="bg-slate-900/50 rounded-xl p-5 space-y-4 border border-slate-700">
                                <div>
                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description</h5>
                                    <p className="text-slate-300 text-sm leading-relaxed">{bug.Project.description || 'No description provided.'}</p>
                                </div>
                                <div className="flex flex-wrap gap-8 pt-4 border-t border-slate-700/50">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
                                            <FaCalendarAlt size={14} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">Start Date</p>
                                            <p className="text-sm font-medium text-white">{bug.Project.start_date || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400 border border-purple-500/20">
                                            <FaCalendarAlt size={14} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">End Date</p>
                                            <p className="text-sm font-medium text-white">{bug.Project.end_date || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                {bug.Project.file_url && (
                                    <div className="mt-4 pt-4 border-t border-slate-700/50">
                                        <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Project Files</h5>
                                        <div className="flex items-center justify-between p-3 bg-slate-800 border border-slate-600 rounded-lg group hover:border-blue-500 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-lg">
                                                    <FaFileArchive />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-white">Source_Code.zip</p>
                                                    <p className="text-[10px] text-slate-400 italic">Project reference files</p>
                                                </div>
                                            </div>
                                            <a
                                                href={`http://localhost:5000/${bug.Project.file_url}`}
                                                download
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-all shadow-lg shadow-blue-500/20"
                                            >
                                                <FaDownload /> Download
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Comments Section */}
                    <div className="mt-8 border-t border-slate-700 pt-6">
                        <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                            <FaComment className="text-blue-500" /> Comments
                        </h4>
                        <div className="text-slate-500 text-sm italic py-6 bg-slate-900/30 rounded-xl text-center border border-dashed border-slate-700">
                            No comments yet. Be the first to start the discussion!
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BugDetail;
