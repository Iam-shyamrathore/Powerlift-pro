import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRankings } from '../hooks/userRankings';
import { Trophy, Filter, Crown, Medal, Award, Loader2, ServerCrash, Users } from 'lucide-react';

const Rankings = () => {
    const { user } = useAuth();
    const [filters, setFilters] = useState({
        liftType: 'total',
        weightClass: 'all',
    });

    const { data, isLoading, isError } = useRankings(filters);
    const rankings = data?.rankings || [];

    const weightClasses = [
        { value: 'all', label: 'All' },
        { value: '59kg', label: '59kg' },
        { value: '66kg', label: '66kg' },
        { value: '74kg', label: '74kg' },
        { value: '83kg', label: '83kg' },
        { value: '93kg', label: '93kg' },
        { value: '105kg', label: '105kg' },
        { value: '120kg', label: '120kg' },
        { value: '120kg+', label: '120kg+' }
    ];

    const exercises = [
        { value: 'total', label: 'Total' },
        { value: 'squat', label: 'Squat' },
        { value: 'bench', label: 'Bench' },
        { value: 'deadlift', label: 'Deadlift' }
    ];

    const getRankColor = (rank) => {
        if (rank === 1) return 'text-yellow-400';
        if (rank === 2) return 'text-gray-400';
        if (rank === 3) return 'text-orange-500';
        return 'text-gray-200';
    };

    const MainStat = ({ rank }) => {
        const value = rank[filters.liftType] || rank.bestLift;
        return <span className="font-bold text-lg text-white">{value}kg</span>;
    };

    return (
        <div className="text-white pb-20">
            <div className="max-w-6xl mx-auto px-4">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-3">
                        <Trophy className="w-8 h-8 text-orange-500" />
                        Global Rankings
                    </h1>
                    <p className="text-gray-400">See how you stack up against the competition.</p>
                </div>

                {/* Filters */}
                <div className="mb-6 bg-white/5 rounded-2xl p-4 border border-white/10">
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-semibold text-gray-400 mb-2 block">Exercise</label>
                            <div className="flex flex-wrap gap-2">
                                {exercises.map(ex => (
                                    <button
                                        key={ex.value}
                                        onClick={() => setFilters(f => ({ ...f, liftType: ex.value }))}
                                        className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 ${filters.liftType === ex.value ? 'bg-orange-500 text-white' : 'bg-white/10 hover:bg-white/20'}`}
                                    >
                                        {ex.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                         <div>
                            <label className="text-sm font-semibold text-gray-400 mb-2 block">Weight Class</label>
                            <div className="flex flex-wrap gap-2">
                                {weightClasses.map(wc => (
                                    <button
                                        key={wc.value}
                                        onClick={() => setFilters(f => ({ ...f, weightClass: wc.value }))}
                                        className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 ${filters.weightClass === wc.value ? 'bg-orange-500 text-white' : 'bg-white/10 hover:bg-white/20'}`}
                                    >
                                        {wc.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Rankings List */}
                <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
                     {isLoading ? (
                        <div className="text-center py-20"><Loader2 className="w-10 h-10 mx-auto animate-spin text-orange-500"/></div>
                    ) : isError ? (
                        <div className="text-center py-20"><ServerCrash className="w-10 h-10 mx-auto text-red-500"/> <p className="mt-4 text-gray-400">Could not load rankings.</p></div>
                    ) : rankings.length > 0 ? (
                        <div className="divide-y divide-white/10">
                            {rankings.map((rank) => (
                                <div
                                    key={rank.user._id}
                                    className={`p-4 transition-all duration-200 ${rank.user._id === user.id ? 'bg-orange-500/10' : 'hover:bg-white/5'}`}
                                >
                                    <div className="grid grid-cols-12 gap-4 items-center">
                                        {/* --- THIS IS THE FIX --- */}
                                        <div className="col-span-2 flex items-center gap-3">
                                            <span className={`font-bold text-lg w-8 text-center ${getRankColor(rank.rank)}`}>
                                                #{rank.rank}
                                            </span>
                                            {rank.rank === 1 && <Crown className="w-5 h-5 text-yellow-400" />}
                                            {rank.rank === 2 && <Medal className="w-5 h-5 text-gray-400" />}
                                            {rank.rank === 3 && <Award className="w-5 h-5 text-orange-500" />}
                                        </div>

                                        <div className="col-span-4">
                                            <p className="font-semibold text-white truncate">{rank.user.username}</p>
                                            <p className="text-sm text-gray-400">{rank.user.weightClass} Category</p>
                                        </div>

                                        <div className="col-span-3 text-center">
                                            <MainStat rank={rank} />
                                        </div>

                                        <div className="col-span-3 text-center text-sm text-gray-400 hidden sm:block">
                                            {rank.squat || '-'} / {rank.bench || '-'} / {rank.deadlift || '-'}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <Users className="w-10 h-10 mx-auto text-gray-600"/>
                            <p className="mt-4 text-gray-200 font-semibold">No Rankings Found</p>
                            <p className="text-gray-400">No lifts have been logged for these filter criteria.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Rankings;

    