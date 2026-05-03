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
          <Link to="/login" className="landing-nav__link">Sign In</Link>
          <Link to="/register" className="landing-nav__cta"><span>Get Started</span><FiArrowRight /></Link>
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
          <Link to="/register" className="landing-btn landing-btn--primary"><span>Start Free</span><FiArrowRight /></Link>
          <Link to="/login" className="landing-btn landing-btn--ghost">Sign In</Link>
        </motion.div>

        {/* Stats */}
        <motion.div className="landing-hero__stats" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          {[{ value: '8', label: 'Microservices' }, { value: '50+', label: 'Endpoints' }, { value: '24h', label: 'JWT Expiry' }, { value: '99.9%', label: 'Uptime' }].map((s) => (
            <div className="landing-hero__stat" key={s.label}><span className="landing-hero__stat-value">{s.value}</span><span className="landing-hero__stat-label">{s.label}</span></div>
          ))}
        </motion.div>

        {/* Kanban Preview */}
        <motion.div className="landing-kanban-preview glass" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6 }}>
          <div className="landing-kanban__header">
            <div className="landing-kanban__dots"><span style={{ background: '#f87171' }} /><span style={{ background: '#fbbf24' }} /><span style={{ background: '#34d399' }} /></div>
            <span className="landing-kanban__title">Sprint Planning Board</span>
          </div>
          <div className="landing-kanban__board">
            {[
              { name: 'To Do', color: '#a78bfa', cards: ['Setup Auth Service', 'Design User Entity', 'Create JWT Util'] },
              { name: 'In Progress', color: '#818cf8', cards: ['Build Login API', 'Register Endpoint'] },
              { name: 'In Review', color: '#60a5fa', cards: ['Token Validation'] },
              { name: 'Done', color: '#34d399', cards: ['Project Setup', 'Database Config', 'Eureka Server'] },
            ].map((col) => (
              <div className="landing-kanban__col" key={col.name}>
                <div className="landing-kanban__col-header"><div className="landing-kanban__col-dot" style={{ background: col.color }} /><span>{col.name}</span><span className="landing-kanban__col-count">{col.cards.length}</span></div>
                {col.cards.map((c) => (<div className="landing-kanban__card" key={c}>{c}</div>))}
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="landing-features" id="features">
        <motion.div className="landing-features__header" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="landing-features__badge">Features</span>
          <h2>Everything You Need to Ship Faster</h2>
          <p>A comprehensive task management platform with enterprise-grade features.</p>
        </motion.div>
        <div className="landing-features__grid">
          {features.map((f, i) => (
            <motion.div className="landing-feature-card glass" key={f.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ y: -6 }}>
              <div className="landing-feature-card__icon" style={{ color: f.color, background: `${f.color}20` }}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Architecture */}
      <section className="landing-arch" id="architecture">
        <motion.div className="landing-arch__header" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="landing-features__badge">Architecture</span>
          <h2>Built on Proven Microservices</h2>
          <p>Each service is independently deployable, scalable, and maintainable.</p>
        </motion.div>
        <motion.div className="landing-arch__grid" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
          {services.map((svc, i) => (
            <motion.div className="landing-arch__card glass" key={svc.name} whileHover={{ y: -4 }}>
              <span className="landing-arch__card-icon">{svc.icon}</span>
              <h4>{svc.name}</h4>
              <span className="landing-arch__card-port">:{svc.port}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="landing-cta">
        <motion.div className="landing-cta__inner glass" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2>Ready to Streamline Your Workflow?</h2>
          <p>Join FlowBoard and start organising your projects with beautiful Kanban boards.</p>
          <Link to="/register" className="landing-btn landing-btn--primary landing-btn--lg"><span>Get Started — It's Free</span><FiArrowRight /></Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <p>© 2026 FlowBoard. Organise Work. Collaborate Seamlessly. Deliver Faster.</p>
        </div>
      </footer>
    </div>
  );
}
