import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FiPlus, FiBriefcase, FiUsers, FiSearch, 
  FiCheckCircle, FiLayout
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getOwnedWorkspaces, getJoinedWorkspaces, getPublicWorkspaces } from '../services/workspaceService';
import { FiGlobe } from 'react-icons/fi';
import boardService from '../services/boardService';
import WorkspaceCard from '../components/Workspaces/WorkspaceCard';
import CreateWorkspaceModal from '../components/Workspaces/CreateWorkspaceModal';
import toast from 'react-hot-toast';
import './Dashboard.css';
import '../components/Workspaces/Workspaces.css';

export default function WorkspaceDashboard() {
  const { user } = useAuth();
  const [ownedWorkspaces, setOwnedWorkspaces] = useState([]);
  const [joinedWorkspaces, setJoinedWorkspaces] = useState([]);
  const [publicWorkspaces, setPublicWorkspaces] = useState([]);
  const [collaborativeBoards, setCollaborativeBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    if (!user?.userId) return;
    setLoading(true);
    try {
      const [owned, joined, publicWs, memberBoards] = await Promise.all([
        getOwnedWorkspaces(user.userId),
        getJoinedWorkspaces(user.userId),
        getPublicWorkspaces().catch(() => []),
        boardService.getBoardsByMember(user.userId).catch(() => [])
      ]);
      setOwnedWorkspaces(owned || []);
      setJoinedWorkspaces(joined || []);
      
      // Filter out public workspaces that are already in owned or joined
      const ownedOrJoinedIds = new Set([
        ...(owned || []).map(w => w.workspaceId),
        ...(joined || []).map(w => w.workspaceId)
      ]);
      setPublicWorkspaces((publicWs || []).filter(w => !ownedOrJoinedIds.has(w.workspaceId)));
      
      setCollaborativeBoards(Array.isArray(memberBoards) ? memberBoards : []);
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
  
  const filteredPublic = publicWorkspaces.filter(w =>
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBoards = collaborativeBoards.filter(b =>
    b.name.toLowerCase().includes(searchQuery.toLowerCase())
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
          {filteredJoined.length > 0 && (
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

          {/* Public Workspaces */}
          {filteredPublic.length > 0 && (
            <section className="workspace-section">
              <div className="section-header">
                <h2 className="section-title">
                  <FiGlobe className="section-title-icon" />
                  Explore Public Workspaces
                </h2>
                <span className="badge">{filteredPublic.length} Total</span>
              </div>
              
              <div className="workspace-grid">
                {filteredPublic.map(workspace => (
                  <WorkspaceCard 
                    key={workspace.workspaceId} 
                    workspace={workspace} 
                  />
                ))}
              </div>
            </section>
          )}

          {/* Boards You Were Invited To (cross-workspace collaboration) */}
          {filteredBoards.length > 0 && (
            <section className="workspace-section">
              <div className="section-header">
                <h2 className="section-title">
                  <FiLayout className="section-title-icon" />
                  Boards You're a Member Of
                </h2>
                <span className="badge">{filteredBoards.length} Total</span>
              </div>
              <div className="workspace-grid">
                {filteredBoards.map(board => (
                  <Link 
                    key={board.boardId}
                    to={`/boards/${board.boardId}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <motion.div
                      className="workspace-card glass"
                      whileHover={{ scale: 1.02, y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      style={{ cursor: 'pointer', padding: '20px', borderRadius: '12px' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <div style={{
                          width: '42px', height: '42px', borderRadius: '10px',
                          background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '1.2rem', fontWeight: 700, color: '#fff', flexShrink: 0
                        }}>
                          {board.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {board.name}
                          </h3>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                            {board.visibility || 'PRIVATE'} • {board.status || 'OPEN'}
                          </span>
                        </div>
                      </div>
                      {board.description && (
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineClamp: 2 }}>
                          {board.description}
                        </p>
                      )}
                    </motion.div>
                  </Link>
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
