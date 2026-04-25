import { Cloud, Server, Database, Brain, Shield, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

const CLOUD_SERVICES = [
  {
    platform: "AWS",
    color: "from-orange-500 to-yellow-500",
    badgeColor: "bg-orange-50 text-orange-700",
    services: [
      { name: "AWS Lambda", purpose: "Serverless API endpoints", status: "planned" },
      { name: "Amazon DynamoDB", purpose: "NoSQL data storage", status: "planned" },
      { name: "Amazon S3", purpose: "File & asset storage", status: "planned" },
      { name: "Amazon Bedrock / SageMaker", purpose: "AI/ML model hosting", status: "planned" },
      { name: "Amazon CloudWatch", purpose: "Monitoring & logging", status: "planned" },
    ],
  },
  {
    platform: "GCP",
    color: "from-blue-500 to-cyan-500",
    badgeColor: "bg-blue-50 text-blue-700",
    services: [
      { name: "Cloud Functions", purpose: "Event-driven compute", status: "planned" },
      { name: "BigQuery", purpose: "Analytics & data warehouse", status: "planned" },
      { name: "Vertex AI", purpose: "ML model training & serving", status: "planned" },
      { name: "Cloud Storage", purpose: "Backup & data lake", status: "planned" },
    ],
  },
];

const ARCH_LAYERS = [
  { label: "Frontend", desc: "React + Vite SPA", icon: Server, color: "text-indigo-600 bg-indigo-50" },
  { label: "API Gateway", desc: "AWS API Gateway / GCP Cloud Endpoints", icon: ArrowRight, color: "text-blue-600 bg-blue-50" },
  { label: "Backend Services", desc: "Lambda + Cloud Functions (Python)", icon: Cloud, color: "text-emerald-600 bg-emerald-50" },
  { label: "AI/ML Layer", desc: "Bedrock / Vertex AI / Custom Models", icon: Brain, color: "text-purple-600 bg-purple-50" },
  { label: "Data Layer", desc: "DynamoDB + BigQuery", icon: Database, color: "text-amber-600 bg-amber-50" },
  { label: "Security", desc: "IAM, WAF, encryption at rest & transit", icon: Shield, color: "text-red-600 bg-red-50" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 350, damping: 25 } },
};

export default function Architecture() {
  return (
    <motion.div className="space-y-6" variants={containerVariants} initial="hidden" animate="show">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
          <Cloud size={24} className="text-blue-400" /> System Architecture
        </h1>
        <p className="text-white/50 mt-1">Multi-cloud design for TNG Digital FINHACK 2026</p>
      </motion.div>

      {/* Architecture Layers */}
      <motion.div variants={itemVariants} className="glass-medium rounded-3xl p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Architecture Layers</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ARCH_LAYERS.map((layer) => (
            <div key={layer.label} className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 hover:bg-gray-50/50 transition-colors">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${layer.color} shrink-0`}>
                <layer.icon size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">{layer.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{layer.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Cloud Services */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {CLOUD_SERVICES.map((cloud) => (
          <motion.div key={cloud.platform} variants={itemVariants} className="glass-medium rounded-3xl p-6 relative overflow-hidden">
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${cloud.color}`} />
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${cloud.badgeColor}`}>{cloud.platform}</span>
              Cloud Services
            </h2>
            <div className="space-y-3">
              {cloud.services.map((svc) => (
                <div key={svc.name} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50/50 transition-colors">
                  {svc.status === "active" ? (
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  ) : (
                    <AlertCircle size={16} className="text-gray-300 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{svc.name}</p>
                    <p className="text-xs text-gray-500">{svc.purpose}</p>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    svc.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                  }`}>
                    {svc.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
