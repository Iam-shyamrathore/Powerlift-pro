import React, { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLifts, useDeleteLift } from '../hooks/userLifts';
import { format } from 'date-fns/format';
import { User, Weight, Edit, Save, X, Award, Target, Loader2, ServerCrash, Trash2, AlertTriangle } from 'lucide-react';

const Profile = () => {
    const { user, updateProfile } = useAuth();
    const { data: lifts, isLoading: isLiftsLoading } = useLifts();
    const deleteLiftMutation = useDeleteLift();

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        username: user?.username || "",
        bodyweight: user?.bodyweight || "",
    });
    
    // State for the confirmation modal
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [liftToDelete, setLiftToDelete] = useState(null);

    // Memoize calculations for performance
    const personalBests = useMemo(() => {
        if (!lifts) return [];
        const bests = {};
        for (const lift of lifts) {
            if (!bests[lift.liftType] || lift.weight > bests[lift.liftType].weight) {
                bests[lift.liftType] = lift;
            }
        }
        return Object.values(bests);
    }, [lifts]);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSave = async () => {
        // Here you would call an updateProfile function from your AuthContext
        console.log("Saving profile data:", formData);
        setIsEditing(false);
    };

    const handleDeleteClick = (liftId) => {
        setLiftToDelete(liftId);
        setShowConfirmModal(true);
    };
    
    const confirmDelete = () => {
        if (liftToDelete) {
            deleteLiftMutation.mutate(liftToDelete);
            setShowConfirmModal(false);
            setLiftToDelete(null);
        }
    };

    return (
        <div className="text-white pb-20">
            <div className="max-w-4xl mx-auto px-4">
                {/* Profile Header */}
                <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-2xl mb-8">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                {user?.username?.charAt(0).toUpperCase() || "U"}
                            </div>
                            <div>
                                {isEditing ? (
                                    <input
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        className="input-field text-2xl font-bold"
                                    />
                                ) : (
                                    <h1 className="text-2xl font-bold text-white mb-1">{user?.username}</h1>
                                )}
                                <p className="text-gray-400">{user?.email}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            {isEditing ? (
                                <>
                                    <button onClick={handleSave} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-semibold transition-all text-sm">
                                        <Save className="w-4 h-4" /> Save
                                    </button>
                                    <button onClick={() => setIsEditing(false)} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-semibold transition-all text-sm">
                                        <X className="w-4 h-4" /> Cancel
                                    </button>
                                </>
                            ) : (
                                <button onClick={() => setIsEditing(true)} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-semibold transition-all text-sm">
                                    <Edit className="w-4 h-4" /> Edit Profile
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                     <StatCard icon={Weight} label="Bodyweight" value={`${user?.bodyweight}kg`} />
                     <StatCard icon={Target} label="Total Lifts" value={lifts?.length || 0} />
                     <StatCard icon={Award} label="Best Total" value={`${personalBests.reduce((sum, b) => sum + b.weight, 0)}kg`} />
                </div>

                {/* Lift History */}
                <div>
                     <h2 className="text-xl font-bold text-white mb-4">Lift History</h2>
                     <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl">
                         {isLiftsLoading ? (
                             <div className="text-center py-20"><Loader2 className="w-10 h-10 mx-auto animate-spin text-orange-500"/></div>
                         ) : lifts && lifts.length > 0 ? (
                             <div className="divide-y divide-white/10">
                                {lifts.map(lift => (
                                    <div key={lift._id} className="p-4 flex justify-between items-center hover:bg-white/5 transition-colors">
                                        <div>
                                            <p className="font-bold text-white capitalize">{lift.liftType}</p>
                                            <p className="text-sm text-gray-400">{format(new Date(lift.createdAt), 'MMMM dd, yyyy')}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <p className="font-semibold text-orange-400 text-lg">{lift.weight}kg x {lift.reps}</p>
                                            <button onClick={() => handleDeleteClick(lift._id)} className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                             </div>
                         ) : (
                             <p className="text-center text-gray-400 py-10">You haven't logged any lifts yet.</p>
                         )}
                     </div>
                </div>
            </div>
            
            {/* Confirmation Modal */}
            {showConfirmModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-gray-800 rounded-2xl p-8 border border-white/10 shadow-xl max-w-sm w-full mx-4">
                        <div className="text-center">
                            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4"/>
                            <h2 className="text-xl font-bold text-white">Delete Lift?</h2>
                            <p className="text-gray-400 mt-2">This action is permanent and cannot be undone.</p>
                        </div>
                        <div className="mt-6 flex justify-center gap-4">
                            <button onClick={() => setShowConfirmModal(false)} className="px-6 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors">
                                Cancel
                            </button>
                            <button onClick={confirmDelete} className="px-6 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition-colors">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Helper Components ---
const StatCard = ({ icon: Icon, label, value }) => (
    <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/10 shadow-xl text-center">
        <Icon className="w-6 h-6 text-orange-400 mx-auto mb-2" />
        <p className="text-gray-400 text-sm">{label}</p>
        <p className="text-lg font-bold text-white">{value}</p>
    </div>
);

export default Profile;
