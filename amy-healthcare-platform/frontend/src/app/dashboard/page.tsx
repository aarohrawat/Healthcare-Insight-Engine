'use client'

import { useEffect, useState } from 'react';
import { 
 Activity, 
 Users, 
 AlertTriangle, 
 TrendingUp, 
 Heart,
 User,
 Calendar,
 BarChart3,
 Shield,
 Clock
} from 'lucide-react';

// Types
interface PatientMetrics {
 total_patients: number;
 active_patients: number;
 new_this_month: number;
}

interface DemographicData {
 age_group: string;
 count: number;
 percentage: number;
}

interface VitalsData {
 date: string;
 avg_systolic: number;
 avg_diastolic: number;
 patient_count: number;
}

interface RiskPatient {
 patient_id: string;
 age: number;
 risk_score: number;
 risk_category: string;
}

interface Insight {
 type: string;
 title: string;
 message: string;
 severity: string;
 timestamp: string;
}

interface Patient {
 patient_id: string;
 name: string;
 age: number;
 last_visit: string;
 risk_score: number;
 status: string;
}

// API Service
const apiService = {
 async getDashboardOverview() {
   // Mock data for demo - replace with real API call
   return {
     patients: { total_patients: 127, active_patients: 98, new_this_month: 15 },
     demographics: [
       { age_group: "18-30", count: 25, percentage: 19.7 },
       { age_group: "31-45", count: 35, percentage: 27.6 },
       { age_group: "46-60", count: 42, percentage: 33.1 },
       { age_group: "61+", count: 25, percentage: 19.7 }
     ],
     risk_analysis: {
       summary: {
         total_patients: 10,
         avg_risk_score: 42.3,
         high_risk_count: 3,
         distribution: { low: 4, medium: 3, high: 2, critical: 1 }
       }
     }
   };
 },

 async getVitalsTrends() {
   return {
     data: [
       { date: "2024-08-10", avg_systolic: 125, avg_diastolic: 82, patient_count: 18 },
       { date: "2024-08-11", avg_systolic: 123, avg_diastolic: 80, patient_count: 20 },
       { date: "2024-08-12", avg_systolic: 127, avg_diastolic: 84, patient_count: 16 },
       { date: "2024-08-13", avg_systolic: 122, avg_diastolic: 79, patient_count: 22 },
       { date: "2024-08-14", avg_systolic: 124, avg_diastolic: 81, patient_count: 19 }
     ],
     metrics: { avg_systolic: 125, avg_diastolic: 82, trend: "stable" }
   };
 },

 async getInsights() {
   return {
     insights: [
       {
         type: "alert",
         title: "High Risk Patients Detected",
         message: "3 patients show elevated readmission risk based on recent vitals",
         severity: "high",
         timestamp: new Date().toISOString()
       },
       {
         type: "trend", 
         title: "Blood Pressure Improvement",
         message: "Average systolic BP decreased by 5mmHg this week across all patients",
         severity: "low",
         timestamp: new Date().toISOString()
       },
       {
         type: "recommendation",
         title: "Medication Adherence",
         message: "Consider follow-up calls for patients with irregular medication patterns",
         severity: "medium",
         timestamp: new Date().toISOString()
       }
     ]
   };
 },

 async getPatients() {
   return {
     patients: [
       { patient_id: "P001", name: "John Smith", age: 65, last_visit: "2024-08-10", risk_score: 85, status: "High Risk" },
       { patient_id: "P002", name: "Mary Johnson", age: 72, last_visit: "2024-08-12", risk_score: 45, status: "Medium Risk" },
       { patient_id: "P003", name: "Robert Brown", age: 58, last_visit: "2024-08-13", risk_score: 25, status: "Low Risk" },
       { patient_id: "P004", name: "Lisa Davis", age: 43, last_visit: "2024-08-14", risk_score: 30, status: "Low Risk" },
       { patient_id: "P005", name: "Michael Wilson", age: 67, last_visit: "2024-08-11", risk_score: 70, status: "High Risk" }
     ]
   };
 }
};

// Components
const MetricCard = ({ title, value, icon, trend, color = "blue" }: {
 title: string;
 value: string | number;
 icon: React.ReactNode;
 trend?: string;
 color?: string;
}) => (
 <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
   <div className="flex items-center justify-between">
     <div>
       <p className="text-sm font-medium text-gray-600">{title}</p>
       <p className="text-2xl font-bold text-gray-900">{value}</p>
       {trend && <p className="text-sm text-green-600">{trend}</p>}
     </div>
     <div className={`text-${color}-500`}>
       {icon}
     </div>
   </div>
 </div>
);

const VitalsChart = ({ data }: { data: VitalsData[] }) => (
 <div className="bg-white rounded-lg shadow-md p-6">
   <h3 className="text-lg font-semibold mb-4 flex items-center">
     <Heart className="mr-2 text-red-500" size={20} />
     Blood Pressure Trends
   </h3>
   <div className="space-y-2">
     {data.slice(-5).map((item, index) => (
       <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
         <span className="text-sm text-gray-600">{item.date}</span>
         <div className="flex space-x-4">
           <span className="text-sm">
             Systolic: <span className="font-medium text-red-600">{item.avg_systolic}</span>
           </span>
           <span className="text-sm">
             Diastolic: <span className="font-medium text-blue-600">{item.avg_diastolic}</span>
           </span>
           <span className="text-sm text-gray-500">{item.patient_count} patients</span>
         </div>
       </div>
     ))}
   </div>
 </div>
);

const DemographicsChart = ({ data }: { data: DemographicData[] }) => (
 <div className="bg-white rounded-lg shadow-md p-6">
   <h3 className="text-lg font-semibold mb-4 flex items-center">
     <BarChart3 className="mr-2 text-purple-500" size={20} />
     Patient Demographics
   </h3>
   <div className="space-y-3">
     {data.map((item, index) => (
       <div key={index} className="flex items-center justify-between">
         <span className="text-sm font-medium text-gray-700">{item.age_group}</span>
         <div className="flex items-center space-x-3 flex-1 ml-4">
           <div className="flex-1 bg-gray-200 rounded-full h-2">
             <div 
               className="bg-purple-500 h-2 rounded-full" 
               style={{ width: `${item.percentage}%` }}
             ></div>
           </div>
           <span className="text-sm text-gray-600 w-12">{item.count}</span>
           <span className="text-sm text-gray-500 w-12">{item.percentage}%</span>
         </div>
       </div>
     ))}
   </div>
 </div>
);

const InsightsPanel = ({ insights }: { insights: Insight[] }) => (
 <div className="bg-white rounded-lg shadow-md p-6">
   <h3 className="text-lg font-semibold mb-4 flex items-center">
     <AlertTriangle className="mr-2 text-yellow-500" size={20} />
     AI Insights & Alerts
   </h3>
   <div className="space-y-3">
     {insights.map((insight, index) => (
       <div key={index} className={`p-3 rounded-lg border-l-4 ${
         insight.severity === 'high' ? 'border-red-500 bg-red-50' :
         insight.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
         'border-green-500 bg-green-50'
       }`}>
         <div className="flex justify-between items-start">
           <div>
             <h4 className="font-medium text-gray-900">{insight.title}</h4>
             <p className="text-sm text-gray-600 mt-1">{insight.message}</p>
           </div>
           <span className={`px-2 py-1 rounded text-xs font-medium ${
             insight.severity === 'high' ? 'bg-red-100 text-red-800' :
             insight.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
             'bg-green-100 text-green-800'
           }`}>
             {insight.severity.toUpperCase()}
           </span>
         </div>
       </div>
     ))}
   </div>
 </div>
);

const PatientsTable = ({ patients }: { patients: Patient[] }) => (
 <div className="bg-white rounded-lg shadow-md p-6">
   <h3 className="text-lg font-semibold mb-4 flex items-center">
     <Users className="mr-2 text-blue-500" size={20} />
     Recent Patients
   </h3>
   <div className="overflow-x-auto">
     <table className="min-w-full">
       <thead>
         <tr className="border-b">
           <th className="text-left py-2 text-sm font-medium text-gray-600">Patient</th>
           <th className="text-left py-2 text-sm font-medium text-gray-600">Age</th>
           <th className="text-left py-2 text-sm font-medium text-gray-600">Last Visit</th>
           <th className="text-left py-2 text-sm font-medium text-gray-600">Risk Score</th>
           <th className="text-left py-2 text-sm font-medium text-gray-600">Status</th>
         </tr>
       </thead>
       <tbody>
         {patients.map((patient, index) => (
           <tr key={index} className="border-b hover:bg-gray-50">
             <td className="py-3">
               <div className="flex items-center">
                 <User className="mr-2 text-gray-400" size={16} />
                 <span className="font-medium text-gray-900">{patient.name}</span>
               </div>
             </td>
             <td className="py-3 text-sm text-gray-600">{patient.age}</td>
             <td className="py-3 text-sm text-gray-600">{patient.last_visit}</td>
             <td className="py-3">
               <span className={`px-2 py-1 rounded text-xs font-medium ${
                 patient.risk_score >= 70 ? 'bg-red-100 text-red-800' :
                 patient.risk_score >= 40 ? 'bg-yellow-100 text-yellow-800' :
                 'bg-green-100 text-green-800'
               }`}>
                 {patient.risk_score}
               </span>
             </td>
             <td className="py-3">
               <span className={`px-2 py-1 rounded text-xs font-medium ${
                 patient.status === 'High Risk' ? 'bg-red-100 text-red-800' :
                 patient.status === 'Medium Risk' ? 'bg-yellow-100 text-yellow-800' :
                 'bg-green-100 text-green-800'
               }`}>
                 {patient.status}
               </span>
             </td>
           </tr>
         ))}
       </tbody>
     </table>
   </div>
 </div>
);

// Main Dashboard Component
export default function Dashboard() {
 const [loading, setLoading] = useState(true);
 const [dashboardData, setDashboardData] = useState<any>(null);
 const [vitalsData, setVitalsData] = useState<VitalsData[]>([]);
 const [insights, setInsights] = useState<Insight[]>([]);
 const [patients, setPatients] = useState<Patient[]>([]);

 useEffect(() => {
   const loadDashboardData = async () => {
     try {
       setLoading(true);
       
       // Load all dashboard data
       const [overview, vitals, insightsData, patientsData] = await Promise.all([
         apiService.getDashboardOverview(),
         apiService.getVitalsTrends(),
         apiService.getInsights(),
         apiService.getPatients()
       ]);

       setDashboardData(overview);
       setVitalsData(vitals.data);
       setInsights(insightsData.insights);
       setPatients(patientsData.patients);
       
     } catch (error) {
       console.error('Error loading dashboard data:', error);
     } finally {
       setLoading(false);
     }
   };

   loadDashboardData();
 }, []);

 if (loading) {
   return (
     <div className="min-h-screen bg-gray-100 flex items-center justify-center">
       <div className="text-center">
         <Activity className="mx-auto mb-4 text-blue-500 animate-pulse" size={48} />
         <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Dashboard...</h2>
         <p className="text-gray-600">Fetching your healthcare analytics</p>
       </div>
     </div>
   );
 }

 return (
   <div className="min-h-screen bg-gray-100">
     {/* Header */}
     <header className="bg-white shadow-sm border-b">
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <div className="flex justify-between items-center py-4">
           <div className="flex items-center">
             <Activity className="text-blue-500 mr-3" size={32} />
             <div>
               <h1 className="text-2xl font-bold text-gray-900">Amy Healthcare Analytics</h1>
               <p className="text-sm text-gray-600">Dr. Sarah Johnson • Cardiology</p>
             </div>
           </div>
           <div className="flex items-center space-x-4">
             <div className="text-right">
               <p className="text-sm font-medium text-gray-900">Welcome back!</p>
               <p className="text-xs text-gray-500">Last updated: {new Date().toLocaleTimeString()}</p>
             </div>
             <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
               <User className="text-white" size={16} />
             </div>
           </div>
         </div>
       </div>
     </header>

     {/* Main Content */}
     <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
       {/* Key Metrics */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
         <MetricCard
           title="Total Patients"
           value={dashboardData?.patients?.total_patients || 0}
           icon={<Users size={24} />}
           trend="+5% this month"
           color="blue"
         />
         <MetricCard
           title="Active Patients"
           value={dashboardData?.patients?.active_patients || 0}
           icon={<Activity size={24} />}
           trend="98 currently active"
           color="green"
         />
         <MetricCard
           title="High Risk Patients"
           value={dashboardData?.risk_analysis?.summary?.high_risk_count || 0}
           icon={<AlertTriangle size={24} />}
           trend="Requires attention"
           color="red"
         />
         <MetricCard
           title="Avg Risk Score"
           value={dashboardData?.risk_analysis?.summary?.avg_risk_score?.toFixed(1) || "0.0"}
           icon={<Shield size={24} />}
           trend="Stable trend"
           color="yellow"
         />
       </div>

       {/* Charts and Analytics */}
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
         <VitalsChart data={vitalsData} />
         <DemographicsChart data={dashboardData?.demographics || []} />
       </div>

       {/* Insights and Patients */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-1">
           <InsightsPanel insights={insights} />
         </div>
         <div className="lg:col-span-2">
           <PatientsTable patients={patients} />
         </div>
       </div>

       {/* Risk Distribution Chart */}
       <div className="mt-8">
         <div className="bg-white rounded-lg shadow-md p-6">
           <h3 className="text-lg font-semibold mb-4 flex items-center">
             <TrendingUp className="mr-2 text-green-500" size={20} />
             Risk Score Distribution
           </h3>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             {dashboardData?.risk_analysis?.summary?.distribution && Object.entries(dashboardData.risk_analysis.summary.distribution).map(([risk, count]) => (
               <div key={risk} className="text-center p-4 bg-gray-50 rounded-lg">
                 <div className={`text-2xl font-bold mb-1 ${
                   risk === 'critical' ? 'text-red-600' :
                   risk === 'high' ? 'text-orange-500' :
                   risk === 'medium' ? 'text-yellow-500' :
                   'text-green-500'
                 }`}>
                   {count as number}
                 </div>
                 <div className="text-sm text-gray-600 capitalize">{risk} Risk</div>
               </div>
             ))}
           </div>
         </div>
       </div>

       {/* Quick Actions */}
       <div className="mt-8">
         <div className="bg-white rounded-lg shadow-md p-6">
           <h3 className="text-lg font-semibold mb-4 flex items-center">
             <Clock className="mr-2 text-blue-500" size={20} />
             Quick Actions
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <button className="p-4 text-left bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
               <div className="font-medium text-blue-900">Schedule Follow-ups</div>
               <div className="text-sm text-blue-600">3 patients need follow-up calls</div>
             </button>
             <button className="p-4 text-left bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
               <div className="font-medium text-green-900">Review Medications</div>
               <div className="text-sm text-green-600">Check adherence patterns</div>
             </button>
             <button className="p-4 text-left bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
               <div className="font-medium text-purple-900">Generate Report</div>
               <div className="text-sm text-purple-600">Monthly analytics summary</div>
             </button>
           </div>
         </div>
       </div>
     </main>
   </div>
 );
}
