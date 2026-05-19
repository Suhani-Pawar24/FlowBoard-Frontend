import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiX, FiSettings, FiUsers, FiTrash2, FiSave, 
  FiUserPlus, FiUserMinus, FiShield, FiUser, FiCreditCard
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { 
  updateWorkspace, deleteWorkspace, getWorkspaceMembers, 
  addWorkspaceMember, removeWorkspaceMember, updateMemberRole 
} from '../../services/workspaceService';
import { searchUsers } from '../../services/api';
import WorkspaceBilling from './WorkspaceBilling';
import './Workspaces.css';

export default function WorkspaceManageModal({ workspace, isOpen, onClose, onUpdate, initialTab = 'settings' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    visibility: 'PUBLIC'
  });
  const [members, setMembers] = useState([]);
  const [userDetails, setUserDetails] = useState({}); // Cache for user info
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('flowboard_user') || sessionStorage.getItem('flowboard_user')) || {});

  const isPlatformAdmin = currentUser.role === 'ADMIN';
  const isOwner = String(currentUser.userId) === String(workspace?.ownerId);
  const isWorkspaceAdmin = members.find(m => String(m.userId) === String(currentUser.userId))?.role === 'ADMIN';
  const isAuthorized = isPlatformAdmin || isOwner || isWorkspaceAdmin;

  useEffect(() => {
    if (workspace && isOpen) {
      setFormData({
        name: workspace.name,
        description: workspace.description || '',
        visibility: workspace.visibility || 'PUBLIC'
      });
      setActiveTab(initialTab);
      fetchMembers();
    }
  }, [workspace, isOpen, initialTab]);

  const fetchMembers = async () => {
    try {
      const data = await getWorkspaceMembers(workspace.workspaceId);
      setMembers(data || []);
      // Fetch details for any new users
      const newUserIds = (data || [])
        .map(m => m.userId)
        .filter(id => !userDetails[id]);
      
      if (newUserIds.length > 0) {
        const details = { ...userDetails };
        await Promise.all(newUserIds.map(async (id) => {
          try {
            const user = await searchUsers(id.toString()); // Fallback search or specific get
            // Better: use getUserById
            const fullUser = await (async () => {
              try {
                // If searchUsers(id) works it's fine, but getUserById is more precise
                const res = await fetch(`http://localhost:8080/user/${id}`, {
                   headers: { 'Authorization': `Bearer ${localStorage.getItem('flowboard_token')}` }
                });
                return res.json();
              } catch(e) { return { fullName: `User ${id}` }; }
            })();
            details[id] = fullUser;
          } catch (e) {
            details[id] = { fullName: `User ${id}` };
          }
        }));
        setUserDetails(details);
      }
    } catch (err) {
      console.error('Failed to fetch members');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateWorkspace(workspace.workspaceId, formData);
      toast.success('Workspace updated');
      onUpdate();
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure? This will delete all boards in this workspace!')) return;
    try {
      await deleteWorkspace(workspace.workspaceId);
      toast.success('Workspace deleted');
      onUpdate();
      onClose();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const handleAddMember = async (userId) => {
    try {
      await addWorkspaceMember(workspace.workspaceId, userId);
      toast.success('Member added');
      fetchMembers();
      setSearchQuery('');
      setSearchResults([]);
    } catch (err) {
      toast.error('Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await removeWorkspaceMember(workspace.workspaceId, userId);
      toast.success('Member removed');
      fetchMembers();
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await updateMemberRole(workspace.workspaceId, userId, newRole);
      toast.success(`Role updated to ${newRole}`);
      fetchMembers();
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (q.length > 2) {
      try {
        const users = await searchUsers(q);
        setSearchResults(users || []);
      } catch (err) {}
    } else {
      setSearchResults([]);
    }
  };

  if (!workspace) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay">
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div 
            className="workspace-manage-modal glass-strong"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
          >
            <div className="manage-modal__sidebar">
              <div className="manage-modal__workspace-info">
                <div className="workspace-avatar">
                  {workspace.name.charAt(0)}
                </div>
                <h3>{workspace.name}</h3>
              </div>
              
              <nav className="manage-modal__tabs">
                <button className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
                  <FiSettings /> Settings
                </button>
                <button className={`tab-btn ${activeTab === 'members' ? 'active' : ''}`} onClick={() => setActiveTab('members')}>
                  <FiUsers /> Members
                </button>
                <button className={`tab-btn ${activeTab === 'billing' ? 'active' : ''}`} onClick={() => setActiveTab('billing')}>
                  <FiCreditCard /> Billing
                </button>
                {isAuthorized && (
                  <button className="tab-btn tab-btn--danger" onClick={handleDelete}>
                    <FiTrash2 /> Delete
                  </button>
                )}
              </nav>
              
              <button className="manage-modal__close-circle" onClick={onClose}>
                <FiX />
              </button>
            </div>

            <div className="manage-modal__content">
              {activeTab === 'settings' && (
                <div className="tab-content">
                  <h2>Workspace Settings</h2>
                  <form onSubmit={handleUpdate} className="manage-form">
                    <div className="field">
                      <label>Workspace Name</label>
                      <input 
                        type="text" 
                        value={formData.name} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})} 
                        className="glass-input"
                      />
                    </div>
                    <div className="field">
                      <label>Description</label>
                      <textarea 
                        value={formData.description} 
                        onChange={(e) => setFormData({...formData, description: e.target.value})} 
                        className="glass-input"
                      />
                    </div>
                    <div className="field">
                      <label>Visibility</label>
                      <div className="workspace-modal__visibility-grid">
                        <div 
                          className={`visibility-option ${formData.visibility === 'PUBLIC' ? 'active' : ''}`}
                          onClick={() => setFormData({...formData, visibility: 'PUBLIC'})}
                        >
                          <div className="visibility-option__icon">🌍</div>
                          <div>
                            <span className="visibility-option__title">Public</span>
                            <span className="visibility-option__desc">Anyone can see this workspace</span>
                          </div>
                        </div>
                        <div 
                          className={`visibility-option ${formData.visibility === 'PRIVATE' ? 'active' : ''}`}
                          onClick={() => setFormData({...formData, visibility: 'PRIVATE'})}
                        >
                          <div className="visibility-option__icon">🔒</div>
                          <div>
                            <span className="visibility-option__title">Private</span>
                            <span className="visibility-option__desc">Only invited members can view</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <button type="submit" className="btn-save" disabled={loading || !isAuthorized}>
                      <FiSave /> {isAuthorized ? 'Save Changes' : 'View Only'}
                    </button>
                  </form>
                </div>
              )}

              {activeTab === 'members' && (
                <div className="tab-content">
                  <h2>Manage Team</h2>
                  
                  <div className="member-invite">
                    <div className="search-field glass">
                      <FiUserPlus />
                      <input 
                        type="text" 
                        placeholder="Invite member by name..." 
                        value={searchQuery}
                        onChange={handleSearch}
                        disabled={!isAuthorized}
                      />
                    </div>
                    {searchResults.length > 0 && (
                      <div className="search-results glass">
                        {searchResults.map(user => (
                          <div key={user.userId} className="search-result-item">
                            <span>{user.fullName} ({user.email})</span>
                            <button onClick={() => handleAddMember(user.userId)}>Add</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="members-list">
                    {members.map(member => (
                      <div key={member.memberId} className="member-item glass">
                        <div className="member-info">
                          <div className="member-icon"><FiUser /></div>
                          <div>
                            <span className="member-name">
                              {userDetails[member.userId]?.fullName || `User ${member.userId}`}
                            </span>
                            <span className="member-email" style={{ fontSize: '0.75rem', color: 'var(--text-dim)', display: 'block' }}>
                              {userDetails[member.userId]?.email}
                            </span>
                            <span className="member-role-badge">{member.role}</span>
                          </div>
                        </div>
                        <div className="member-actions">
                          {isAuthorized && (
                            <>
                              {member.role === 'MEMBER' ? (
                                <button onClick={() => handleChangeRole(member.userId, 'ADMIN')} title="Promote to Admin">
                                  <FiShield />
                                </button>
                              ) : (
                                <button onClick={() => handleChangeRole(member.userId, 'MEMBER')} title="Demote to Member">
                                  <FiUser />
                                </button>
                              )}
                              <button 
                                className="btn-remove" 
                                onClick={() => handleRemoveMember(member.userId)}
                                disabled={member.userId === workspace.ownerId}
                              >
                                <FiUserMinus />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'billing' && (
                <motion.div
                  key="billing"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="modal-tab-content"
                >
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#f8fafc', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FiCreditCard /> Billing & Subscription
                  </h2>
                  <WorkspaceBilling workspaceId={workspace.workspaceId} isAuthorized={isAuthorized} onDelete={handleDelete} />
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
