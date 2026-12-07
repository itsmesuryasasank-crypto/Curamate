import React, { useState } from 'react';
import { 
  Apple, 
  Heart, 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  Flame, 
  Droplet, 
  Moon, 
  Sparkles,
  ChevronRight,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { PatientProfile, MedicalReport, Language } from '../types';
import { getTranslation } from '../i18n/translations';

interface DietLifestyleViewProps {
  patient: PatientProfile;
  reports: MedicalReport[];
  language?: Language;
}

export const DietLifestyleView: React.FC<DietLifestyleViewProps> = ({ patient, reports, language = 'en' }) => {
  const t = getTranslation(language);

  const [activeDay, setActiveDay] = useState<number>(1);
  const patientReports = reports.filter((r) => r.patientId === patient.id);
  const latestReport = patientReports[0] || null;

  const mealPlanDays = [
    {
      day: 1,
      title: 'Monday: Low-Glycemic Foundation',
      breakfast: 'Steel-cut oatmeal with chia seeds, cinnamon, and a handful of blueberries.',
      lunch: 'Mediterranean quinoa bowl with grilled chicken breast, cucumbers, kalamata olives, and olive oil dressing.',
      dinner: 'Baked wild salmon fillet with roasted asparagus and steamed cauliflower mash.',
      snack: 'Raw walnuts and half an avocado with sea salt.',
    },
    {
      day: 2,
      title: 'Tuesday: Heart-Healthy Antioxidants',
      breakfast: 'Two scrambled eggs with sautéed spinach and cherry tomatoes, slice of sprouted rye toast.',
      lunch: 'Lentil and vegetable soup with baby kale and a side of extra virgin olive oil vinaigrette salad.',
      dinner: 'Grilled turkey breast with roasted zucchini, bell peppers, and quinoa pilaf.',
      snack: 'Unsweetened Greek yogurt with ground flaxseeds.',
    },
    {
      day: 3,
      title: 'Wednesday: Soluble Fiber Focus',
      breakfast: 'Overnight chia pudding made with unsweetened almond milk, raspberries, and sliced almonds.',
      lunch: 'Wild-caught canned tuna tossed with dijon mustard, celery, and avocado over mixed greens.',
      dinner: 'Stir-fried tofu or chicken with broccoli florets, snap peas, and ginger garlic tamari sauce.',
      snack: 'Celery sticks with all-natural almond butter.',
    },
    {
      day: 4,
      title: 'Thursday: Anti-Inflammatory Boost',
      breakfast: 'Green smoothie with baby spinach, ginger root, unflavored whey/pea protein, and unsweetened hemp milk.',
      lunch: 'Chickpea and roasted red pepper salad with diced red onions, parsley, and lemon-tahini dressing.',
      dinner: 'Herb-crusted roasted cod with braised green beans and wild rice.',
      snack: 'A small apple with a handful of raw pumpkin seeds.',
    },
    {
      day: 5,
      title: 'Friday: Metabolic Reset',
      breakfast: 'Poached eggs over mashed avocado on high-fiber multigrain seed bread.',
      lunch: 'Grilled salmon salad with mixed dark greens, walnuts, and balsamic reduction.',
      dinner: 'Lean grass-fed beef or tempeh stir-fry with asparagus, mushrooms, and brown rice.',
      snack: 'Sliced cucumbers with homemade garlic hummus.',
    },
    {
      day: 6,
      title: 'Saturday: Weekend Clean Prep',
      breakfast: 'Vegetable frittata with zucchini, bell peppers, onions, and goat cheese.',
      lunch: 'Spiced black bean and avocado wrap with whole-wheat tortilla and fresh pico de gallo.',
      dinner: 'Slow-cooked chicken and vegetable stew with rosemary, carrots, and sweet potato.',
      snack: 'Handful of roasted edamame.',
    },
    {
      day: 7,
      title: 'Sunday: Sustained Balance',
      breakfast: 'Greek yogurt parfait with hemp seeds, unsweetened coconut flakes, and fresh blackberries.',
      lunch: 'Grilled chicken Caesar salad using Greek yogurt dressing and pumpkin seed crunch.',
      dinner: 'Baked rainbow trout with roasted Brussels sprouts and garlic sautéed mushrooms.',
      snack: 'Cup of hot green matcha tea with dark chocolate (85%+ cacao).',
    },
  ];

  const currentDayPlan = mealPlanDays.find((d) => d.day === activeDay) || mealPlanDays[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
          <span>{t.dietTitle}</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {t.dietSubtitle}
        </p>
      </div>

      {/* Target Biomarkers Connection Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4.5 shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-teal-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Dietary Goals Mapped to Your Active Lab Panel
            </h3>
          </div>
          <span className="text-2xs font-semibold px-2 py-0.5 rounded-md bg-teal-50 text-teal-700">
            Personalized for {patient.name}
          </span>
        </div>

        {latestReport ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-xs font-bold text-slate-900">Elevated Glucose & HbA1c</div>
              <div className="text-2xs text-slate-500 mt-0.5">Target: Fasting &lt; 100 mg/dL</div>
              <p className="text-xs text-slate-700 mt-2">
                Focus on low-glycemic carbohydrates (&lt;50 GI) and soluble beta-glucan fibers to slow glucose entry into circulation.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-xs font-bold text-slate-900">Borderline LDL Cholesterol</div>
              <div className="text-2xs text-slate-500 mt-0.5">Target: &lt; 100 mg/dL</div>
              <p className="text-xs text-slate-700 mt-2">
                Increase monounsaturated fats (olive oil, avocado) and plant sterols while limiting saturated fats to &lt;7% of calories.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="text-xs font-bold text-slate-900">Blood Pressure Maintenance</div>
              <div className="text-2xs text-slate-500 mt-0.5">Target: &lt; 120/80 mmHg</div>
              <p className="text-xs text-slate-700 mt-2">
                Adopt DASH-aligned high potassium and magnesium intake (leafy greens, seeds) with sodium capped at 2,000 mg/day.
              </p>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-slate-500">
            <p className="text-xs font-semibold text-slate-700">No Active Lab Panel Recorded for {patient.name}</p>
            <p className="text-2xs text-slate-400 mt-1">
              Upload a medical report to map biomarker-specific dietary targets.
            </p>
          </div>
        )}
      </div>

      {/* Foods to Embrace vs Foods to Limit */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Beneficial Foods */}
        <div className="bg-white rounded-xl border border-emerald-200 p-5 shadow-2xs">
          <div className="flex items-center space-x-2 text-emerald-800 mb-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h3 className="text-sm font-bold">{t.foodsToEmphasizeTitle}</h3>
          </div>
          <div className="space-y-3">
            <div className="text-xs bg-emerald-50/60 p-3 rounded-lg border border-emerald-100 space-y-1">
              <div className="font-bold text-emerald-950">Steel-Cut Oats & Barley</div>
              <p className="text-slate-600">
                Rich in beta-glucan soluble fiber that binds intestinal cholesterol and prevents rapid post-meal glucose spikes.
              </p>
            </div>

            <div className="text-xs bg-emerald-50/60 p-3 rounded-lg border border-emerald-100 space-y-1">
              <div className="font-bold text-emerald-950">Wild Salmon, Sardines & Chia Seeds</div>
              <p className="text-slate-600">
                Abundant in EPA/DHA omega-3 fatty acids, which dramatically reduce blood triglycerides and arterial inflammation.
              </p>
            </div>

            <div className="text-xs bg-emerald-50/60 p-3 rounded-lg border border-emerald-100 space-y-1">
              <div className="font-bold text-emerald-950">Dark Leafy Greens (Spinach, Kale, Swiss Chard)</div>
              <p className="text-slate-600">
                Packed with magnesium and folate which enhance peripheral insulin sensitivity and vascular dilation.
              </p>
            </div>

            <div className="text-xs bg-emerald-50/60 p-3 rounded-lg border border-emerald-100 space-y-1">
              <div className="font-bold text-emerald-950">Extra Virgin Cold-Pressed Olive Oil</div>
              <p className="text-slate-600">
                High in oleic acid and polyphenols that prevent the oxidation of circulating LDL particles.
              </p>
            </div>
          </div>
        </div>

        {/* Foods to Limit */}
        <div className="bg-white rounded-xl border border-rose-200 p-5 shadow-2xs">
          <div className="flex items-center space-x-2 text-rose-800 mb-3">
            <XCircle className="w-5 h-5 text-rose-600" />
            <h3 className="text-sm font-bold">{t.foodsToAvoidTitle}</h3>
          </div>
          <div className="space-y-3">
            <div className="text-xs bg-rose-50/60 p-3 rounded-lg border border-rose-100 space-y-1">
              <div className="font-bold text-rose-950">Refined Sugars & Sweetened Beverages</div>
              <p className="text-slate-600">
                Sodas, sweetened fruit juices, and pastries cause steep glucose excursions and promote hepatic de novo lipogenesis.
              </p>
            </div>

            <div className="text-xs bg-rose-50/60 p-3 rounded-lg border border-rose-100 space-y-1">
              <div className="font-bold text-rose-950">Trans-Fats & Deep-Fried Foods</div>
              <p className="text-slate-600">
                Industrial hydrogenated oils lower beneficial HDL while raising atherogenic small-dense LDL particles.
              </p>
            </div>

            <div className="text-xs bg-rose-50/60 p-3 rounded-lg border border-rose-100 space-y-1">
              <div className="font-bold text-rose-950">Processed High-Sodium Meats</div>
              <p className="text-slate-600">
                Cured bacon, sausages, and hot dogs contain excess sodium and nitrates that exacerbate arterial stiffness and hypertension.
              </p>
            </div>

            <div className="text-xs bg-rose-50/60 p-3 rounded-lg border border-rose-100 space-y-1">
              <div className="font-bold text-rose-950">Refined White Grains</div>
              <p className="text-slate-600">
                White bread, processed crackers, and instant noodles rapidly convert to glucose with minimal nutritional fiber.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Interactive Meal Plan */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">{t.sevenDayPlanTitle}</h3>
            <p className="text-xs text-slate-500">Curated, balanced meal schedules tailored for glucose and lipid management.</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md">
            Day {activeDay} of 7
          </span>
        </div>

        {/* Day Selector Tabs */}
        <div className="flex space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
          {mealPlanDays.map((d) => (
            <button
              key={d.day}
              onClick={() => setActiveDay(d.day)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeDay === d.day
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Day {d.day}
            </button>
          ))}
        </div>

        {/* Selected Day Meal Breakdown */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
          <div className="text-xs font-bold text-teal-800 uppercase tracking-wider">{currentDayPlan.title}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
              <div className="text-2xs font-extrabold uppercase tracking-wider text-teal-600">{t.breakfastLabel}</div>
              <p className="text-slate-700 leading-relaxed">{currentDayPlan.breakfast}</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
              <div className="text-2xs font-extrabold uppercase tracking-wider text-teal-600">{t.lunchLabel}</div>
              <p className="text-slate-700 leading-relaxed">{currentDayPlan.lunch}</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
              <div className="text-2xs font-extrabold uppercase tracking-wider text-teal-600">{t.dinnerLabel}</div>
              <p className="text-slate-700 leading-relaxed">{currentDayPlan.dinner}</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
              <div className="text-2xs font-extrabold uppercase tracking-wider text-teal-600">{t.snackLabel}</div>
              <p className="text-slate-700 leading-relaxed">{currentDayPlan.snack}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Exercise & Recovery Prescription */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4.5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center space-x-2 text-slate-900">
            <Flame className="w-4 h-4 text-orange-500" />
            <h4 className="text-xs font-bold">{t.exerciseAdviceTitle}</h4>
          </div>
          <div className="text-lg font-black text-slate-900">150 min/wk</div>
          <p className="text-xs text-slate-600 leading-relaxed">
            30 minutes of brisk walking or swimming 5 days/week. Directly stimulates muscle GLUT4 glucose uptake without needing insulin.
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center space-x-2 text-slate-900">
            <Moon className="w-4 h-4 text-indigo-500" />
            <h4 className="text-xs font-bold">{t.sleepStressTitle}</h4>
          </div>
          <div className="text-lg font-black text-slate-900">7.5 – 8 hrs</div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Consistent sleep hygiene blunts morning cortisol spikes and restores normal sympathetic vascular tone.
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center space-x-2 text-slate-900">
            <Droplet className="w-4 h-4 text-sky-500" />
            <h4 className="text-xs font-bold">{t.hydrationAdviceTitle}</h4>
          </div>
          <div className="text-lg font-black text-slate-900">2.5 Liters</div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Maintains renal perfusion, enhances metabolic clearance of creatinine, and prevents hemoconcentration.
          </p>
        </div>
      </div>
    </div>
  );
};
