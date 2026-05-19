import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiZap, FiUsers, FiLayers, FiTrello, FiBell, FiShield, FiGlobe } from 'react-icons/fi';
import './Landing.css';

export default function LandingPage() {
  const features = [
    { icon: <FiTrello />, title: 'Kanban Boards', desc: 'Drag-and-drop cards between lists to visualise your workflow.', color: '#7c5cfc' },
    { icon: <FiUsers />, title: 'Team Workspaces', desc: 'Organise boards with role-based access control.', color: '#818cf8' },
    { icon: <FiLayers />, title: 'Rich Task Cards', desc: 'Priority, due dates, checklists, labels, and comments.', color: '#a78bfa' },
    { icon: <FiBell />, title: 'Smart Notifications', desc: 'Real-time alerts for assignments and mentions.', color: '#c4b5fd' },
    { icon: <FiShield />, title: 'Enterprise Security', desc: 'JWT auth, bcrypt hashing, and OAuth2 integration.', color: '#34d399' },
    { icon: <FiGlobe />, title: 'Microservices', desc: 'Independently deployable services with API Gateway.', color: '#60a5fa' },
  ];

  const services = [
    { name: 'Auth Service', port: '8081', icon: '🔐' },
    { name: 'Workspace Service', port: '8082', icon: '🏢' },
    { name: 'Board Service', port: '8083', icon: '📋' },
    { name: 'List Service', port: '8084', icon: '📑' },
    { name: 'Card Service', port: '8085', icon: '🎯' },
    { name: 'Comment Service', port: '8086', icon: '💬' },
    { name: 'Label Service', port: '8087', icon: '🏷️' },
    { name: 'Notification Service', port: '8088', icon: '🔔' },
  ];

  return (
    <div className="landing">
      <div className="bg-orb bg-orb--1" />
      <div className="bg-orb bg-orb--2" />
      <div className="bg-orb bg-orb--3" />

      {/* Nav */}
      <header className="landing-nav glass-strong">
        <div className="landing-nav__logo">
          <svg viewBox="0 0 32 32" fill="none" width="30" height="30">
            <rect x="2" y="2" width="12" height="12" rx="3" fill="#7c5cfc" />
            <rect x="18" y="2" width="12" height="12" rx="3" fill="#a78bfa" opacity="0.7" />
            <rect x="2" y="18" width="12" height="12" rx="3" fill="#818cf8" opacity="0.5" />
            <rect x="18" y="18" width="12" height="12" rx="3" fill="#c4b5fd" opacity="0.3" />
          </svg>
          <span className="landing-nav__logo-text">FlowBoard</span>
        </div>
        <div className="landing-nav__links">
          <a href="#features" className="landing-nav__link">Features</a>
          <a href="#architecture" className="landing-nav__link">Architecture</a>
        </div>
      </header>

      {/* Hero */}
      <section className="landing-hero">
        <motion.div className="landing-hero__badge" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <FiZap /><span>Powered by Spring Boot & React</span>
        </motion.div>
        <motion.h1 className="landing-hero__title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          The Task Management Platform<br />Built for <span className="landing-hero__title--accent">Modern Teams</span>
        </motion.h1>
        <motion.p className="landing-hero__desc" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          Organise work visually with Kanban boards, collaborate in real-time, and deliver projects faster.
        </motion.p>
        <motion.div className="landing-hero__actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Link to="/dashboard" className="landing-btn landing-btn--primary"><span>Go to Dashboard</span><FiArrowRight /></Link>
          <Link to="/login" className="landing-btn landing-btn--ghost">Sign In</Link>
        </motion.div>
      </section>


    </div>
  );
}
