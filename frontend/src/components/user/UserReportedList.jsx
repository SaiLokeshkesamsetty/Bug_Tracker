import { useState } from 'react';
import BugDetail from '../common/BugDetail';

const UserReportedList = ({ bugs }) => {
    const [selectedBugId, setSelectedBugId] = useState(null);

    if (!bugs || bugs.length === 0) return <div className="text-gray-500">You haven't reported any issues yet.</div>;

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-950/50 border-b border-slate-800 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                        <th className="px-6 py-4">Subject</th>
                        <th className="px-6 py-4">Project</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Assignee</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                    {bugs.map((bug) => (
                        <tr key={bug.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{bug.title}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-400 font-medium">{bug.Project ? bug.Project.name : '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border whitespace-nowrap
                                    ${bug.status === 'Open' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                        bug.status === 'Closed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                            bug.status === 'In Progress' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                                'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                                    {bug.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-slate-500 uppercase w-16">Tester:</span>
                                        <span className="text-slate-300">{bug.tester ? bug.tester.username : 'Unassigned'}</span>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                                {new Date(bug.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                <button onClick={() => setSelectedBugId(bug.id)} className="text-blue-500 hover:text-blue-400 font-medium hover:underline">
                                    View
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {selectedBugId && (
                <BugDetail bugId={selectedBugId} onClose={() => setSelectedBugId(null)} />
            )}
        </div>
    );
};

export default UserReportedList;
