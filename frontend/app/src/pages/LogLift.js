import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCreateLift } from '../hooks/userLifts';
import { Target, Scale, Repeat, Calendar, Hash, Save, ArrowLeft, Loader2, Minus, Plus, AlertCircle } from 'lucide-react';

// A simple utility to get an icon for each lift type
const getLiftIcon = (liftType) => {
  switch (liftType) {
    case 'squat': return '🏋️'; // Weightlifter emoji
    case 'bench': return '💪'; // Flexed Biceps emoji
    case 'deadlift': return '🏋️‍♀️'; // Woman lifting weights emoji
    default: return <Target className="w-6 h-6" />;
  }
};

const LogLift = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const createLiftMutation = useCreateLift();

  const [formData, setFormData] = useState({
    liftType: '',
    weight: '',
    reps: '1',
    bodyWeightAtTime: '',
    createdAt: new Date().toISOString().split('T')[0],
  });

  const [errors, setErrors] = useState({});
  const [isFormValid, setIsFormValid] = useState(false);

  useEffect(() => {
    if (user?.bodyweight) {
      setFormData(prev => ({ ...prev, bodyWeightAtTime: user.bodyweight.toString() }));
    }
  }, [user]);
  
  // This useEffect hook handles validation whenever the form data changes.
  useEffect(() => {
    const validate = () => {
        const newErrors = {};
        if (!formData.liftType) newErrors.liftType = "Please select an exercise.";
        if (!formData.weight || parseFloat(formData.weight) <= 0) newErrors.weight = "Weight must be greater than 0.";
        if (!formData.reps || parseInt(formData.reps, 10) <= 0) newErrors.reps = "Reps must be at least 1.";
        if (!formData.bodyWeightAtTime || parseFloat(formData.bodyWeightAtTime) <= 0) newErrors.bodyWeightAtTime = "Bodyweight must be greater than 0.";
        
        setErrors(newErrors);
        setIsFormValid(Object.keys(newErrors).length === 0);
    };
    validate();
  }, [formData]);


  const liftOptions = [
    { value: 'squat', label: 'Squat' },
    { value: 'bench', label: 'Bench Press' },
    { value: 'deadlift', label: 'Deadlift' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleStepper = (field, amount) => {
    setFormData(prev => {
        const currentValue = parseFloat(prev[field]) || 0;
        let newValue;
        if (amount.toString().includes('.')) {
            const decimalPlaces = amount.toString().split('.')[1].length;
            newValue = parseFloat((currentValue + amount).toFixed(decimalPlaces));
        } else {
            newValue = currentValue + amount;
        }
        return { ...prev, [field]: Math.max(0, newValue).toString() };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) {
        return;
    }
    const submissionData = {
      ...formData,
      weight: parseFloat(formData.weight),
      reps: parseInt(formData.reps, 10),
      bodyWeightAtTime: parseFloat(formData.bodyWeightAtTime),
    };
    createLiftMutation.mutate(submissionData, {
      onSuccess: () => navigate('/'),
    });
  };

  const inputBaseClasses = "w-full bg-white/5 border-2 border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500 focus:bg-white/10 transition-all duration-200 placeholder:text-gray-500";

  return (
    <div className="text-white pb-20">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Log New Lift</h1>
        </div>

        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/30 backdrop-blur-xl rounded-2xl p-6 sm:p-8 border border-white/10 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            <div>
                 <label className="block text-orange-500 font-semibold mb-3 text-lg">Select Exercise</label>
                 <div className="grid grid-cols-3 gap-3">
                    {liftOptions.map((opt) => (
                        <button
                            type="button"
                            key={opt.value}
                            onClick={() => setFormData(prev => ({...prev, liftType: opt.value}))}
                            className={`p-4 rounded-xl text-center font-semibold transition-all duration-200 border-2 ${
                                formData.liftType === opt.value
                                ? 'bg-orange-500 border-orange-400 text-white shadow-lg shadow-orange-500/20'
                                : 'bg-white/5 border-white/10 hover:border-orange-500/50 hover:bg-orange-500/10'
                            }`}
                        >
                            <span className="text-3xl mb-2 block">{getLiftIcon(opt.value)}</span>
                            {opt.label}
                        </button>
                    ))}
                 </div>
                 {errors.liftType && <FormError message={errors.liftType} />}
            </div>

            <div>
                <label className="block text-gray-400 font-semibold mb-3 text-lg">Metrics</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <InputGroupStepper icon={Scale} label="Weight (kg)" error={errors.weight}>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                      className={`${inputBaseClasses} pr-24 ${errors.weight ? 'border-red-500/50' : ''}`}
                      placeholder="100"
                      step="0.5"
                    />
                    <StepperButtons onStep={handleStepper} field="weight" step={2.5}/>
                  </InputGroupStepper>
                  <InputGroupStepper icon={Repeat} label="Reps" error={errors.reps}>
                    <input
                      type="number"
                      name="reps"
                      value={formData.reps}
                      onChange={handleInputChange}
                      className={`${inputBaseClasses} pr-24 ${errors.reps ? 'border-red-500/50' : ''}`}
                      placeholder="1"
                      min="1"
                    />
                    <StepperButtons onStep={handleStepper} field="reps" step={1}/>
                  </InputGroupStepper>
                </div>
            </div>
            
            <div>
                <label className="block text-gray-400 font-semibold mb-3 text-lg">Details</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <InputGroupStepper icon={Hash} label="Bodyweight (kg)" error={errors.bodyWeightAtTime}>
                    <input
                      type="number"
                      name="bodyWeightAtTime"
                      value={formData.bodyWeightAtTime}
                      onChange={handleInputChange}
                      className={`${inputBaseClasses} pr-24 ${errors.bodyWeightAtTime ? 'border-red-500/50' : ''}`}
                      placeholder="83"
                      step="0.1"
                    />
                     <StepperButtons onStep={handleStepper} field="bodyWeightAtTime" step={0.5}/>
                  </InputGroupStepper>
                  <InputGroup icon={Calendar} label="Date">
                    <input
                      type="date"
                      name="createdAt"
                      value={formData.createdAt}
                      onChange={handleInputChange}
                      className={`${inputBaseClasses} [color-scheme:dark]`}
                    />
                  </InputGroup>
                </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={!isFormValid || createLiftMutation.isLoading}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 font-bold py-4 px-6 rounded-xl text-lg hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-500/50 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 transition-all duration-200 shadow-lg flex items-center justify-center gap-2"
              >
                {createLiftMutation.isLoading ? (
                  <><Loader2 className="animate-spin w-6 h-6" /> SAVING...</>
                ) : (
                  <><Save className="w-6 h-6" /> LOG LIFT</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// --- Helper Components ---
const FormError = ({ message }) => (
    <div className="flex items-center gap-2 text-red-400 text-sm mt-2">
        <AlertCircle className="w-4 h-4" />
        {message}
    </div>
);

const InputGroup = ({ icon: Icon, label, children }) => (
  <div>
    <label className="block text-gray-300 font-medium mb-2 flex items-center gap-2">
      <Icon className="w-4 h-4 text-orange-400" />
      {label}
    </label>
    <div className="relative">{children}</div>
  </div>
);

const InputGroupStepper = ({ icon: Icon, label, children, error }) => (
  <div>
    <label className="block text-gray-300 font-medium mb-2 flex items-center gap-2">
      <Icon className="w-4 h-4 text-orange-400" />
      {label}
    </label>
    <div className="relative flex items-center">{children}</div>
    {error && <FormError message={error} />}
  </div>
);


const StepperButtons = ({ onStep, field, step }) => (
    <div className="absolute right-0 top-0 flex h-full items-center">
        <div className="h-[60%] w-px bg-white/10"></div>
        <button type="button" onClick={() => onStep(field, -step)} className="px-4 h-full text-gray-400 hover:text-white transition-colors">
            <Minus className="w-4 h-4"/>
        </button>
        <div className="h-[60%] w-px bg-white/10"></div>
        <button type="button" onClick={() => onStep(field, step)} className="px-4 h-full text-gray-400 hover:text-white transition-colors">
            <Plus className="w-4 h-4"/>
        </button>
    </div>
);

export default LogLift;

