import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaExclamationTriangle, FaProjectDiagram, FaUserTie, FaUserCog } from 'react-icons/fa';

const CriticalIssues = () => {
    const [criticalBugs, setCriticalBugs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCriticalBugs = async () => {
            try {
                const { data } = await api.get('/admin/user-critical-bugs');
                setCriticalBugs(data);
            } catch (error) {
                console.error("Failed to fetch critical user bugs", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCriticalBugs();
    }, []);

    if (loading) return <div className="text-white p-6">Loading critical issues...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <FaExclamationTriangle className="text-red-500" />
                        Critical Issues Overview
                    </h1>
                    <p className="text-slate-400 text-sm">Monitor high-priority and critical bugs reported by users that require immediate attention.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {criticalBugs.map((bug) => (
                    <div key={bug.id} className="bg-slate-900 border border-red-500/20 rounded-2xl p-6 relative overflow-hidden group hover:border-red-500/40 transition-all duration-300 shadow-lg shadow-red-900/10">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-red-500">
                            <FaExclamationTriangle size={40} />
                        </div>

                        <div className="relative z-10 space-y-4">
                            <div>
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-xl text-white truncate pr-4">{bug.title}</h3>
                                    <span className={`px-2 py-1 text-xs font-bold rounded-md ${bug.severity === 'Critical' ? 'bg-red-500 text-white shadow-md shadow-red-500/20' : 'bg-orange-500 text-white'}`}>
                                        {bug.severity.toUpperCase()}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-400 flex items-center gap-2">
                                    <FaProjectDiagram /> {bug.Project?.name || 'Unassigned Project'}
                                </div>
                            </div>

                            <p className="text-sm text-slate-300 bg-slate-950/50 p-3 rounded-xl border border-slate-800 line-clamp-3">
                                {bug.description}
                            </p>

                            <div className="grid grid-cols-2 gap-4 text-sm border-t border-slate-800/80 pt-4">
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">Reported By (User)</p>
                                    <p className="font-medium text-white truncate">{bug.reporter?.username || 'Unknown'}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">Status</p>
                                    <p className="font-medium text-white">{bug.status}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 mb-1 flex items-center gap-1"><FaUserTie /> Developer</p>
                                    <p className={`font-medium truncate ${bug.assignee ? 'text-blue-400' : 'text-slate-500 italic'}`}>
                                        {bug.assignee?.username || 'Unassigned'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 mb-1 flex items-center gap-1"><FaUserCog /> Tester</p>
                                    <p className={`font-medium truncate ${bug.tester ? 'text-purple-400' : 'text-slate-500 italic'}`}>
                                        {bug.tester?.username || 'Unassigned'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {criticalBugs.length === 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                    <FaExclamationTriangle className="text-5xl text-green-500/30 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">System is Healthy</h3>
                    <p className="text-slate-400">There are currently no High or Critical severity bugs reported by Users.</p>
                </div>
            )}
        </div>
    );
};

export default CriticalIssues;
