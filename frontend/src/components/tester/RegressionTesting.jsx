import { useState, useEffect } from 'react';
import { FaSyncAlt, FaRobot, FaSpinner, FaBoxOpen, FaCheckCircle, FaTimesCircle, FaTerminal } from 'react-icons/fa';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const RegressionTesting = () => {
    const [linkedProject, setLinkedProject] = useState(null);
    const [isTesting, setIsTesting] = useState(false);
    const [testResult, setTestResult] = useState(null); // { status: 'Passed' | 'Failed', logs: string }

    useEffect(() => {
        const fetchLatestProject = async () => {
            try {
                const { data } = await api.get('/tests/latest-project');
                if (data.projectName) {
                    setLinkedProject(data.projectName);
                }
            } catch (error) {
                console.error('Error fetching linked project:', error);
            }
        };
        fetchLatestProject();
    }, []);

    const handleRunAutomation = async () => {
        if (!linkedProject) {
            toast.warning('No linked project found. Please upload and test a project in the Test Cases tab first.');
            return;
        }

        setIsTesting(true);
        setTestResult(null);
        toast.info('Running regression suite...');

        try {
            const { data } = await api.post('/tests/run-regression', {}, {
                timeout: 300000 // 5 minutes
            });

            setTestResult({
                status: data.status,
                logs: data.logs
            });

            if (data.status === 'Passed') {
                toast.success('Regression testing passed successfully!');
            } else {
                toast.error('Regression testing failed. Check logs for details.');
            }
        } catch (error) {
            console.error('Regression execution error:', error);
            const msg = error.response?.data?.message || 'Failed to execute regression suite.';
            toast.error(msg);
            setTestResult({
                status: 'Error',
                logs: error.response?.data?.logs || error.message
            });
        } finally {
            setIsTesting(false);
        }
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 min-h-[600px] flex flex-col">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <FaSyncAlt className="text-orange-500" />
                        Regression Testing
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Run complete automated regression suites against the latest uploaded application.
                    </p>
                </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 mb-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center border border-slate-600">
                        <FaBoxOpen className={linkedProject ? "text-orange-400 text-xl" : "text-slate-500 text-xl"} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Linked Test Project</p>
                        <h3 className="text-white font-medium text-lg">
                            {linkedProject ? linkedProject : <span className="text-slate-500 italic">No project currently linked. Upload one in Test Cases.</span>}
                        </h3>
                    </div>
                </div>

                <button
                    onClick={handleRunAutomation}
                    disabled={!linkedProject || isTesting}
                    className={`px-6 py-3 rounded-lg text-sm font-bold flex items-center gap-2 shadow transition-all duration-300
                        ${!linkedProject ? 'bg-slate-800 text-slate-500 cursor-not-allowed' :
                            isTesting ? 'bg-orange-600/50 text-white cursor-wait animate-pulse' :
                                'bg-orange-600 hover:bg-orange-500 text-white hover:-translate-y-1 hover:shadow-orange-500/25'}
                    `}
                >
                    {isTesting ? (
                        <>
                            <FaSpinner className="animate-spin" /> EXECUTING SUITE
                        </>
                    ) : (
                        <>
                            <FaRobot /> RUN AUTOMATION
                        </>
                    )}
                </button>
            </div>

            {/* Test Results Area */}
            {testResult ? (
                <div className="flex-1 flex flex-col min-h-0 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner mt-4">
                    <div className={`px-6 py-4 border-b flex items-center gap-3 font-bold text-lg
                        ${testResult.status === 'Passed' ? 'border-green-500/30 bg-green-500/10 text-green-400' :
                            testResult.status === 'Error' ? 'border-orange-500/30 bg-orange-500/10 text-orange-400' :
                                'border-red-500/30 bg-red-500/10 text-red-400'}
                    `}>
                        {testResult.status === 'Passed' ? <FaCheckCircle size={24} /> : <FaTimesCircle size={24} />}
                        REGRESSION SUITE {testResult.status.toUpperCase()}
                    </div>

                    <div className="p-4 bg-slate-950 flex-1 overflow-hidden flex flex-col">
                        <div className="flex items-center gap-2 text-slate-500 text-xs mb-3 font-mono uppercase tracking-wider">
                            <FaTerminal /> Terminal Output
                        </div>
                        <div className="flex-1 bg-black rounded-lg p-4 overflow-y-auto font-mono text-sm text-slate-300 border border-slate-800 custom-scrollbar whitespace-pre-wrap">
                            {testResult.logs || 'No output generated.'}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 border-2 border-dashed border-slate-700/50 rounded-xl flex items-center justify-center bg-slate-900/50">
                    <div className="text-center text-slate-500 max-w-sm">
                        <FaSyncAlt className="mx-auto text-4xl mb-4 opacity-20" />
                        <p>Click "Run Automation" to begin regression testing on the interconnected test suite.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RegressionTesting;
