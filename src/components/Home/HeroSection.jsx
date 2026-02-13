import React from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ArrowRight, Zap, Shield, Droplets, Wind, Trophy, Activity } from "lucide-react";
import { motion } from "framer-motion";

const HeroSection = () => {
  const navigate = useNavigate();

  const handleAuthRedirect = () => {
    navigate("/signup");
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center overflow-hidden bg-[#0a0a0a]">
      {/* 1. Background Video Element */}
      <video
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-40 brightness-50"
        src="https://videos.pexels.com/video-files/19096560/19096560-uhd_2560_1440_60fps.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      
      {/* Animated Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
            y: [0, -50, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-indigo-600/20 rounded-full blur-[120px]"
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            x: [0, -100, 0],
            y: [0, 50, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-purple-600/20 rounded-full blur-[120px]"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a0a0a]/50 to-[#0a0a0a] z-0"></div>

      {/* --- Main Content Area --- */}
      <div className="relative text-center text-white max-w-4xl mx-auto px-6 z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8 flex justify-center"
        >
          <div className="bg-indigo-500/20 backdrop-blur-xl p-3 rounded-2xl border border-indigo-500/30">
            <Heart className="w-8 h-8 text-indigo-400 fill-indigo-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter">
            Guardian of their <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Future.</span>
          </h1>
          
          <p className="text-lg md:text-xl mb-12 text-gray-300 max-w-2xl mx-auto font-medium leading-relaxed">
            AI-powered environmental intelligence protecting the next generation. 
            Track air, water, and health metrics in real-time.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-24"
        >
          <button
            className="group relative flex items-center bg-white text-indigo-900 font-bold py-4 px-8 rounded-2xl shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 transition-all duration-300"
            onClick={handleAuthRedirect}
          >
            Start Protecting Now
            <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button
            className="flex items-center bg-white/5 backdrop-blur-md border border-white/10 text-white font-bold py-4 px-8 rounded-2xl hover:bg-white/10 transition-all duration-300"
            onClick={() => navigate("/login")}
          >
            Sign In to Dashboard
          </button>
        </motion.div>

        {/* Gamification Teaser */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 p-8 mb-20 shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Trophy size={120} className="rotate-12" />
          </div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-left">
              <div className="flex items-center gap-2 text-indigo-400 font-bold mb-2 uppercase tracking-widest text-xs">
                <Zap size={14} fill="currentColor" />
                <span>Gamified Experience</span>
              </div>
              <h3 className="text-2xl font-bold mb-2 text-white">Join the Eco-Warriors</h3>
              <p className="text-gray-400 text-sm max-w-md">
                Earn XP, unlock badges, and level up as you take steps to ensure a safer environment for your family.
              </p>
            </div>
            
            <div className="flex gap-4">
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 mb-2">
                  <Shield className="text-indigo-400" />
                </div>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Protect</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-500/30 mb-2">
                  <Trophy className="text-purple-400" />
                </div>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Level Up</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center border border-pink-500/30 mb-2">
                  <Zap className="text-pink-400" />
                </div>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Earn XP</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* --- Feature Grid --- */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full px-6 pb-20">
        <FeatureCard
          icon={<Wind className="text-teal-400" />}
          title="AI Air Quality"
          description="Hyper-local PM2.5 and PM10 tracking with AI-driven health recommendations."
          delay={0.8}
        />
        <FeatureCard
          icon={<Droplets className="text-blue-400" />}
          title="Water Safety"
          description="Comprehensive water quality index monitoring for tap and ground water."
          delay={0.9}
        />
        <FeatureCard
          icon={<Activity className="text-rose-400" />}
          title="Health Radar"
          description="Predictive health snapshots based on your environment and vital signs."
          delay={1.0}
        />
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    whileHover={{ y: -5, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
    className="bg-white/5 p-8 rounded-[2rem] backdrop-blur-md text-white border border-white/10 shadow-xl transition-all duration-300"
  >
    <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 border border-white/10 shadow-inner">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-3">{title}</h3>
    <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
  </motion.div>
);

export default HeroSection;

