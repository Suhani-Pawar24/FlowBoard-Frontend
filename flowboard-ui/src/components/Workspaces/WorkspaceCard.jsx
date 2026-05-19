import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiUsers, FiSettings, FiExternalLink, FiBriefcase, FiGlobe, FiLock } from 'react-icons/fi';
import WorkspaceManageModal from './WorkspaceManageModal';
import './Workspaces.css';

export default function WorkspaceCard({ workspace, onUpdate }) {
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [manageTab, setManageTab] = useState('settings');
  const navigate = useNavigate();

  const handleOpen = () => {
    navigate(`/workspaces/${workspace.workspaceId}`);
  };

  return (
    <motion.div 
      className="workspace-card glass"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      layout
      onClick={handleOpen}
    >
      <div className="workspace-card__banner">
        <div className="workspace-card__icon-box">
          <FiBriefcase />
        </div>
        <div className="workspace-card__badge" data-visibility={workspace.visibility?.toLowerCase()}>
          {workspace.visibility === 'PUBLIC' ? <FiGlobe /> : <FiLock />}
          <span>{workspace.visibility}</span>
        </div>
      </div>

      <div className="workspace-card__body">
        <h3 className="workspace-card__name">{workspace.name}</h3>
        <p className="workspace-card__desc">
          {workspace.description || 'No description provided.'}
        </p>

        <div className="workspace-card__meta">
          <div className="workspace-card__stat" onClick={(e) => {
            e.stopPropagation();
            setManageTab('members');
            setIsManageOpen(true);
          }} style={{ cursor: 'pointer' }}>
            <FiUsers />
            <span>Active Team</span>
          </div>
          
          <div className="workspace-card__actions">
            <button 
              className="workspace-card__action-btn" 
              title="Workspace Settings"
              onClick={(e) => {
                e.stopPropagation();
                setManageTab('settings');
                setIsManageOpen(true);
              }}
            >
              <FiSettings />
            </button>
            <button 
              className="workspace-card__action-btn workspace-card__action-btn--primary" 
              title="Open Workspace"
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
            >
              <FiExternalLink />
            </button>
          </div>
        </div>
      </div>

      <div className="workspace-card__progress">
        <div className="workspace-card__progress-bar" style={{ width: '65%' }} />
      </div>

      <WorkspaceManageModal 
        workspace={workspace}
        isOpen={isManageOpen}
        initialTab={manageTab}
        onClose={() => setIsManageOpen(false)}
        onUpdate={() => {
          if (onUpdate) onUpdate();
        }}
      />
    </motion.div>
  );
}
