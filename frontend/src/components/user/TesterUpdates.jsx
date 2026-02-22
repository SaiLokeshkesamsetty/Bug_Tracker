import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaCheckCircle, FaDownload, FaStickyNote, FaArchive, FaUserTie, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';

const TesterUpdates = () => {
    const [updates, setUpdates] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUpdates = async () => {
            try {
                const { data } = await api.get('/tester-updates');
                setUpdates(data);
            } catch (error) {
                console.error("Failed to fetch tester updates", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUpdates();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this update?")) return;

        try {
            await api.delete(`/tester-updates/${id}`);
            setUpdates(updates.filter(u => u.id !== id));
            toast.success("Update deleted successfully");
        } catch (error) {
            console.error("Failed to delete tester update", error);
            toast.error("Failed to delete update");
        }
    };

    if (loading) return <div className="text-white">Loading updates...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                    <FaCheckCircle className="text-green-500" />
                    Tester Updates
                </h1>
                <p className="text-slate-400 text-sm">View direct updates and verification notes from the QA team regarding your projects.</p>
            </div>

            {updates.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <div className="text-center py-12">
                        <FaCheckCircle className="text-5xl text-slate-700 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white mb-2">No Recent Updates</h3>
                        <p className="text-slate-400 max-w-sm mx-auto">
                            There are currently no new verified updates from the testing team regarding your reported issues or projects.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {updates.map(update => (
                        <div key={update.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-xl ${update.type === 'Note' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                                        {update.type === 'Note' ? <FaStickyNote className="text-xl" /> : <FaArchive className="text-xl" />}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                            {update.type === 'Note' ? 'Testing Note' : 'Project attached'}
                                            <span className="text-sm font-normal text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                                                Project ID: {update.project?.name || update.projectId}
                                            </span>
                                        </h3>
                                        <p className="text-slate-400 text-sm flex items-center gap-2 mt-1">
                                            <FaUserTie className="text-slate-500" />
                                            From QA Tester: <span className="font-semibold text-slate-300">{update.tester?.username}</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <span className="text-xs text-slate-500">
                                        {new Date(update.createdAt).toLocaleString()}
                                    </span>
                                    <button
                                        onClick={() => handleDelete(update.id)}
                                        className="text-slate-500 hover:text-red-400 p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                                        title="Delete Update"
                                    >
                                        <FaTrash />
                                    </button>
                                </div>
                            </div>

                            <div className="pl-16">
                                <p className="text-slate-300 bg-slate-950 p-4 rounded-xl border border-slate-800 whitespace-pre-wrap">
                                    {update.content}
                                </p>

                                {update.type === 'ProjectFile' && update.fileUrl && (
                                    <div className="mt-4">
                                        <a
                                            href={`http://localhost:5000${update.fileUrl}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-xl shadow-lg shadow-purple-500/20 transition-all hover:-translate-y-0.5"
                                        >
                                            <FaDownload />
                                            Download Completed Solution (.zip)
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default TesterUpdates;
