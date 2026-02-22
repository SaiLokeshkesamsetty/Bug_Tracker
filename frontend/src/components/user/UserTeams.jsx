
import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaUserTie, FaBug, FaEnvelope } from 'react-icons/fa';
import { motion } from 'framer-motion';

const UserTeams = () => {
    const [teamMembers, setTeamMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTeam = async () => {
            try {
                const { data } = await api.get('/auth/team');
                setTeamMembers(data);
            } catch (error) {
                console.error("Failed to fetch team members", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTeam();
    }, []);

    const testers = teamMembers.filter(m => m.Role.name === 'Tester');

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold text-white">Meet the Team</h1>
                <p className="text-slate-400">Collaborate with testers on your projects.</p>
            </div>

            {loading ? (
                <div className="text-slate-400">Loading team members...</div>
            ) : (
                <>

                    {/* Testers Section */}
                    <section>
                        <h2 className="text-xl font-bold text-green-400 mb-4 flex items-center gap-2">
                            <FaBug /> Testers
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {testers.length > 0 ? (
                                testers.map(tester => (
                                    <TeamMemberCard key={tester.id} member={tester} role="Tester" />
                                ))
                            ) : (
                                <p className="text-slate-500 italic">No testers found.</p>
                            )}
                        </div>
                    </section>
                </>
            )}
        </div>
    );
};

const TeamMemberCard = ({ member, role }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col items-center text-center hover:border-blue-500/30 transition-all shadow-lg"
    >
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mb-4 bg-green-500/10 text-green-500">
            {member.username.charAt(0).toUpperCase()}
        </div>
        <h3 className="text-lg font-bold text-white mb-1">{member.username}</h3>
        <span className="px-3 py-1 rounded-full text-xs font-medium mb-4 bg-green-500/10 text-green-400 border border-green-500/20">
            {role}
        </span>
        <div className="flex items-center gap-2 text-slate-400 text-sm">
            <FaEnvelope />
            {member.email}
        </div>
    </motion.div>
);

export default UserTeams;
