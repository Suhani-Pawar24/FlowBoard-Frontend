import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FiPlus, FiBriefcase, FiUsers, FiSearch, 
  FiFilter, FiGrid, FiList, FiCheckCircle 
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getOwnedWorkspaces, getJoinedWorkspaces } from '../services/workspaceService';
import WorkspaceCard from '../components/Workspaces/WorkspaceCard';
import CreateWorkspaceModal from '../components/Workspaces/CreateWorkspaceModal';
import toast from 'react-hot-toast';
import './Dashboard.css'; // Reuse core dashboard layout
import '../components/Workspaces/Workspaces.css';

export default function WorkspaceDashboard() {
  const { user } = useAuth();
  const [ownedWorkspaces, setOwnedWorkspaces] = useState([]);
  const [joinedWorkspaces, setJoinedWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    if (!user?.userId) return;
    setLoading(true);
    try {
      const [owned, joined] = await Promise.all([
        getOwnedWorkspaces(user.userId),
        getJoinedWorkspaces(user.userId)
      ]);
      setOwnedWorkspaces(owned || []);
      setJoinedWorkspaces(joined || []);
    } catch (err) {
      toast.error('Failed to load workspaces');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const filteredOwned = ownedWorkspaces.filter(w => 
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const filteredJoined = joinedWorkspaces.filter(w => 
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="dashboard-content">
      <header className="content-header">
        <div className="content-header__left">
          <h1 className="content-title">
            <FiBriefcase className="content-title-icon" />
            Workspaces
          </h1>
          <p className="content-subtitle">Manage your collaborative environments and teams.</p>
        </div>
        <div className="content-header__right">
          <div className="search-bar glass">
            <FiSearch />
            <input 
              type="text" 
              placeholder="Filter workspaces..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <motion.button 
            className="btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsModalOpen(true)}
          >
            <FiPlus /> Create New
          </motion.button>
        </div>
      </header>

      {loading ? (
        <div className="loading-state">
          <div className="spinner-large" />
          <p>Loading workspaces...</p>
        </div>
      ) : (
        <div className="workspace-sections">
          {/* Owned Workspaces */}
          <section className="workspace-section">
            <div className="section-header">
              <h2 className="section-title">
                <FiCheckCircle className="section-title-icon" />
                Workspaces You Own
              </h2>
              <span className="badge">{filteredOwned.length} Total</span>
            </div>
            
            {filteredOwned.length > 0 ? (
              <div className="workspace-grid">
                {filteredOwned.map(workspace => (
                  <WorkspaceCard 
                    key={workspace.workspaceId} 
                    workspace={workspace} 
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state glass">
                <div className="empty-state__icon"><FiBriefcase /></div>
                <h3>No workspaces found</h3>
                <p>You haven't created any workspaces yet.</p>
                <button className="btn-outline" onClick={() => setIsModalOpen(true)}>
                  Create your first workspace
                </button>
              </div>
            )}
          </section>

          {/* Joined Workspaces */}
          {joinedWorkspaces.length > 0 && (
            <section className="workspace-section">
              <div className="section-header">
                <h2 className="section-title">
                  <FiUsers className="section-title-icon" />
                  Collaborative Workspaces
                </h2>
                <span className="badge">{filteredJoined.length} Total</span>
              </div>
              
              <div className="workspace-grid">
                {filteredJoined.map(workspace => (
                  <WorkspaceCard 
                    key={workspace.workspaceId} 
                    workspace={workspace} 
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <CreateWorkspaceModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchData}
      />
    </div>
  );
}
