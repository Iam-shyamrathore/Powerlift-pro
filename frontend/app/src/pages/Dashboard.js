import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLifts } from '../hooks/userLifts';
import { useRankings } from '../hooks/userRankings';
import { format } from 'date-fns/format';
import { Trophy, TrendingUp, Plus, Award, Target, Loader2, ServerCrash, ListPlus } from 'lucide-react';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const { data: lifts, isLoading: isLiftsLoading, isError: isLiftsError } = useLifts();

    // **DEFINITIVE FIX: PARALLEL DATA FETCHING TO ELIMINATE RACE CONDITIONS**

    // Step 1: Determine the user's best single lift type once lifts are loaded.
    const bestSingleLiftType = useMemo(() => {
        if (!lifts || lifts.length === 0) return null;
        const bestLift = lifts.reduce((best, current) => (!best || current.weight > best.weight) ? current : best, null);
        return bestLift?.liftType;
    }, [lifts]);

    // Step 2: Conditionally fetch the user's "Total" ranking.
    // This query will only run if the user has logged all three main lifts.
    const { data: totalRankingData, isLoading: isTotalRankLoading } = useRankings({
        liftType: 'total',
        weightClass: 'all',
    }, {
        enabled: useMemo(() => {
            if (!lifts) return false;
            const liftTypes = new Set(lifts.map(l => l.liftType));
            return liftTypes.has('squat') && liftTypes.has('bench') && liftTypes.has('deadlift');
        }, [lifts]),
    });

    // Step 3: Conditionally fetch the user's ranking for their best single lift.
    // This query will only run if we have determined a best single lift type.
    const { data: singleLiftRankingData, isLoading: isSingleRankLoading } = useRankings({
        liftType: bestSingleLiftType,
        weightClass: 'all',
    }, {
        enabled: !!bestSingleLiftType,
    });

    // Step 4: After all data is fetched, determine the final rank and label to display.
    const { userRanking, bestRankLabel } = useMemo(() => {
        if (!user) return { userRanking: null, bestRankLabel: 'Your Rank' };

        // Prioritize the "Total" rank if it's available.
        const totalRank = totalRankingData?.rankings?.find(rank => String(rank.user._id) === String(user.id));
        if (totalRank) {
            return { userRanking: totalRank, bestRankLabel: 'Your Total Rank' };
        }
        
        // Otherwise, fall back to their best single lift rank.
        const singleRank = singleLiftRankingData?.rankings?.find(rank => String(rank.user._id) === String(user.id));
        if (singleRank) {
            const liftName = bestSingleLiftType.charAt(0).toUpperCase() + bestSingleLiftType.slice(1);
            return { userRanking: singleRank, bestRankLabel: `Your ${liftName} Rank` };
        }

        // If no rank is found, return the default state.
        return { userRanking: null, bestRankLabel: 'Your Rank' };

    }, [user, totalRankingData, singleLiftRankingData, bestSingleLiftType]);
    
    // **END OF FIX**

    const recentLifts = useMemo(() => lifts?.slice(0, 4) || [], [lifts]);
    const totalLifts = useMemo(() => lifts?.length || 0, [lifts]);
    
    const personalBests = useMemo(() => {
        if (!lifts) return [];
        const bests = {};
        for (const lift of lifts) {
            if (!bests[lift.liftType] || lift.weight > bests[lift.liftType].weight) {
                bests[lift.liftType] = lift;
            }
        }
        return Object.values(bests).sort((a, b) => a.liftType.localeCompare(b.liftType));
    }, [lifts]);

    const getStatusInfo = (status) => {
        switch (status) {
            case 'verified': return { color: 'bg-green-500/20 text-green-400', text: 'Verified' };
            case 'pending': return { color: 'bg-yellow-500/20 text-yellow-400', text: 'Pending' };
            case 'rejected': return { color: 'bg-red-500/20 text-red-400', text: 'Rejected' };
            default: return { color: 'bg-gray-500/20 text-gray-400', text: 'N/A' };
        }
    };

    const isLoading = isLiftsLoading || isTotalRankLoading || isSingleRankLoading;

    return (
        <div className="text-white pb-20">
            <div className="max-w-6xl mx-auto px-4">
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/log')}
                        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold py-4 px-6 rounded-xl text-lg hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-500/50 transform hover:-translate-y-0.5 transition-all duration-200 shadow-lg flex items-center justify-center gap-2"
                    >
                        <Plus className="w-6 h-6" />
                        LOG NEW LIFT
                    </button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <StatCard 
                        icon={Trophy} 
                        label={bestRankLabel} 
                        value={isLoading ? <Loader2 className="animate-spin"/> : userRanking ? `#${userRanking.rank}` : 'N/A'}
                        color="text-orange-400"
                    />
                    <StatCard 
                        icon={Target} 
                        label="Total Lifts" 
                        value={isLiftsLoading ? <Loader2 className="animate-spin"/> : totalLifts}
                        color="text-blue-400"
                    />
                     <StatCard 
                        icon={Award} 
                        label="Best Squat" 
                        value={isLiftsLoading ? <Loader2 className="animate-spin"/> : `${personalBests.find(b => b.liftType === 'squat')?.weight || 0}kg`}
                        color="text-green-400"
                    />
                    <StatCard 
                        icon={Award} 
                        label="Best Bench" 
                        value={isLiftsLoading ? <Loader2 className="animate-spin"/> : `${personalBests.find(b => b.liftType === 'bench')?.weight || 0}kg`}
                        color="text-red-400"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Recent Lifts */}
                    <div className="lg:col-span-2">
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <TrendingUp className="w-6 h-6 text-orange-500" />
                                    Recent Lifts
                                </h2>
                                <button onClick={() => navigate('/profile')} className="text-orange-400 hover:text-orange-300 transition-colors text-sm font-semibold">
                                    View All
                                </button>
                            </div>
                            
                            {isLiftsLoading ? (
                                <div className="text-center py-10"><Loader2 className="w-8 h-8 mx-auto animate-spin text-orange-500"/></div>
                            ) : isLiftsError ? (
                                <div className="text-center py-10"><ServerCrash className="w-8 h-8 mx-auto text-red-500"/> <p className="mt-2 text-gray-400">Could not load lifts.</p></div>
                            ) : recentLifts.length > 0 ? (
                                <div className="space-y-4">
                                    {recentLifts.map((lift) => (
                                        <div key={lift._id} className="bg-white/5 rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-200">
                                            <div className="flex items-center justify-between flex-wrap gap-2">
                                                <div className="flex items-center gap-4">
                                                    <div>
                                                        <h3 className="text-white font-semibold capitalize">{lift.liftType}</h3>
                                                        <p className="text-gray-400 text-sm">{format(new Date(lift.createdAt), 'MMMM dd, yyyy')}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <p className="text-white font-bold text-lg">{lift.weight}kg x {lift.reps}</p>
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusInfo(lift.status).color}`}>
                                                        {getStatusInfo(lift.status).text}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                               <div className="text-center py-10">
                                    <ListPlus className="w-12 h-12 mx-auto text-gray-600 mb-2"/>
                                    <h3 className="text-lg font-semibold text-white">No Lifts Logged Yet</h3>
                                    <p className="text-gray-400">Click the "Log New Lift" button to get started.</p>
                               </div>
                            )}
                        </div>
                    </div>

                    {/* Personal Bests */}
                    <div className="space-y-6">
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-2xl">
                            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <Award className="w-6 h-6 text-orange-500" />
                                Personal Bests
                            </h2>
                             {isLiftsLoading ? (
                                 <div className="text-center py-10"><Loader2 className="w-8 h-8 mx-auto animate-spin text-orange-500"/></div>
                             ) : personalBests.length > 0 ? (
                                <div className="space-y-3">
                                    {personalBests.map((pb) => (
                                        <div key={pb._id} className="flex items-center justify-between bg-white/5 rounded-lg p-3">
                                            <div>
                                                <p className="text-white font-semibold capitalize">{pb.liftType}</p>
                                                <p className="text-gray-400 text-sm">{format(new Date(pb.createdAt), 'MMM dd, yyyy')}</p>
                                            </div>
                                            <p className="text-orange-500 font-bold text-lg">{pb.weight}kg</p>
                                        </div>
                                    ))}
                                </div>
                             ) : (
                                <p className="text-gray-400 text-sm text-center py-4">Log a lift to see your personal bests here.</p>
                             )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Helper Components ---

const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/10 shadow-xl">
        <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg bg-white/5 ${color}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <p className="text-gray-400 text-sm">{label}</p>
                <p className="text-xl font-bold text-white">{value}</p>
            </div>
        </div>
    </div>
);

export default Dashboard;

