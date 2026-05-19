import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiX, FiSettings, FiUsers, FiTrash2, FiSave, 
  FiUserPlus, FiUserMinus, FiShield, FiUser, FiBarChart2 
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { searchUsers } from '../../services/api';
import boardService from '../../services/boardService';
import '../Workspaces/Workspaces.css'; // Reusing modal styles

export default function BoardManageModal({ board, isOpen, initialTab = 'settings', onClose, onUpdate }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    visibility: 'PRIVATE'
  });
  const [members, setMembers] = useState([]);
  const [userDetails, setUserDetails] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentUser, setCurrentUser] = useState(JSON.parse((localStorage.getItem('flowboard_user') || sessionStorage.getItem('flowboard_user'))) || {});
  const [boardAnalytics, setBoardAnalytics] = useState(null);

  const isPlatformAdmin = currentUser.role === 'ADMIN';
  const isOwner = currentUser.userId === board?.createdById;
  const isBoardAdmin = members.find(m => m.userId === currentUser.userId)?.role === 'ADMIN';
  const isAuthorized = isPlatformAdmin || isOwner || isBoardAdmin;

  useEffect(() => {
    if (board && isOpen) {
      setActiveTab(initialTab);
      setFormData({
        name: board.name,
        description: board.description || '',
        visibility: board.visibility || 'PRIVATE',
        status: board.status || 'OPEN'
      });
      fetchMembers();
    }
  }, [board, isOpen, initialTab]);

  useEffect(() => {
    if (activeTab === 'analytics' && isOpen) {
      fetchAnalytics();
    }
  }, [activeTab, isOpen]);

  const fetchAnalytics = async () => {
    try {
      const listsRes = await fetch(`http://localhost:8080/lists/board/${board.boardId}`, {headers: {'Authorization': `Bearer ${(localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token'))}`}});
      if (!listsRes.ok) throw new Error();
      const lists = await listsRes.json();
      
      let cardCount = 0;
      for (let list of lists) {
        try {
          const cardsRes = await fetch(`http://localhost:8080/cards/list/${list.listId}`, {headers: {'Authorization': `Bearer ${(localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token'))}`}});
          if (cardsRes.ok) {
            const cards = await cardsRes.json();
            cardCount += cards.length;
          }
        } catch(e) {}
      }
      
      setBoardAnalytics({
        totalLists: lists.length,
        totalCards: cardCount,
        totalMembers: members.length
      });
    } catch(e) {
      setBoardAnalytics({ totalLists: 0, totalCards: 0, totalMembers: members.length });
    }
  };

  const fetchMembers = async () => {
    try {
      const data = await boardService.getBoardMembers(board.boardId);
      setMembers(data || []);
      
      const newUserIds = (data || [])
        .map(m => m.userId)
        .filter(id => !userDetails[id]);
      
      if (newUserIds.length > 0) {
        const details = { ...userDetails };
        await Promise.all(newUserIds.map(async (id) => {
          try {
            const res = await fetch(`http://localhost:8080/user/${id}`, {
               headers: { 'Authorization': `Bearer ${(localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token'))}` }
            });
            if (res.ok) {
              details[id] = await res.json();
            } else {
              details[id] = { fullName: `User ${id}` };
            }
          } catch (e) {
            details[id] = { fullName: `User ${id}` };
          }
        }));
        setUserDetails(details);
      }
    } catch (err) {
      console.error('Failed to fetch members:', err);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...board,
        name: formData.name,
        description: formData.description,
        visibility: formData.visibility,
        status: formData.status
      };
      
      await fetch(`http://localhost:8080/boards/${board.boardId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token'))}`
        },
        body: JSON.stringify(payload)
      });
      toast.success('Board updated');
      if(onUpdate) onUpdate();
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this board?')) return;
    try {
      await fetch(`http://localhost:8080/boards/${board.boardId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${(localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token'))}`
        }
      });
      toast.success('Board deleted');
      window.location.href = '/workspaces';
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const handleAddMember = async (userId) => {
    const token = localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token');
    console.log('[BoardManage] Adding member:', userId, 'to board:', board.boardId);
    try {
      const res = await fetch(`http://localhost:8080/boards/${board.boardId}/members?memberUserId=${userId}&memberRole=MEMBER`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('[BoardManage] Add member response status:', res.status);
      if (!res.ok) {
        const errText = await res.text();
        console.error('[BoardManage] Add member error:', errText);
        throw new Error(errText || `Failed (${res.status})`);
      }
      toast.success('Member added');
      fetchMembers();
      setSearchQuery('');
      setSearchResults([]);
    } catch (err) {
      console.error('[BoardManage] Add member exception:', err);
      toast.error(`Failed to add member: ${err.message}`);
    }
  };

  const handleRemoveMember = async (userId) => {
    const token = localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token');
    try {
      const res = await fetch(`http://localhost:8080/boards/${board.boardId}/members/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || 'Failed to remove member');
      }
      toast.success('Member removed');
      fetchMembers();
    } catch (err) {
      toast.error(`Failed to remove member: ${err.message}`);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    const token = localStorage.getItem('flowboard_token') || sessionStorage.getItem('flowboard_token');
    try {
      const res = await fetch(`http://localhost:8080/boards/${board.boardId}/members/${userId}/role?newRole=${newRole}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || 'Failed to update role');
      }
      toast.success(`Role updated to ${newRole}`);
      fetchMembers();
    } catch (err) {
      toast.error(`Failed to update role: ${err.message}`);
    }
  };

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (q.length >= 2) {
      try {
        const users = await searchUsers(q);
        console.log('[BoardManage] Search results for', q, ':', users);
        // Filter out users who are already members of this board
        const existingUserIds = members.map(m => m.userId);
        const filtered = (users || []).filter(u => !existingUserIds.includes(u.userId));
        console.log('[BoardManage] Filtered (removed existing):', filtered.length, 'of', (users||[]).length);
        setSearchResults(filtered);
      } catch (err) {
        console.error('[BoardManage] Search failed:', err);
        toast.error('Search failed — check console');
      }
    } else {
      setSearchResults([]);
    }
  };

  if (!board) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay">
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div 
            className="workspace-manage-modal glass-strong"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
          >
            <div className="manage-modal__sidebar">
              <div className="manage-modal__workspace-info">
                <div className="workspace-avatar" style={{ background: '#4f46e5' }}>
                  {board.name.charAt(0)}
                </div>
                <h3>{board.name}</h3>
              </div>
              
              <nav className="manage-modal__tabs">
                <button className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
                  <FiSettings /> Settings
                </button>
                <button className={`tab-btn ${activeTab === 'members' ? 'active' : ''}`} onClick={() => setActiveTab('members')}>
                  <FiUsers /> Members
                </button>
                <button className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
                  <FiBarChart2 /> Analytics
                </button>
                {(isPlatformAdmin || isOwner) && (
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
                  <h2>Board Settings</h2>
                  <form onSubmit={handleUpdate} className="manage-form">
                    <div className="field">
                      <label>Board Name</label>
                      <input 
                        type="text" 
                        value={formData.name} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})} 
                        className="glass-input"
                        disabled={!isAuthorized}
                      />
                    </div>
                    <div className="field">
                      <label>Description</label>
                      <textarea 
                        value={formData.description} 
                        onChange={(e) => setFormData({...formData, description: e.target.value})} 
                        className="glass-input"
                        disabled={!isAuthorized}
                      />
                    </div>
                    <div className="field">
                      <label>Visibility</label>
                      <div className="workspace-modal__visibility-grid">
                        <div 
                          className={`visibility-option ${formData.visibility === 'PUBLIC' ? 'active' : ''}`}
                          onClick={() => isAuthorized && setFormData({...formData, visibility: 'PUBLIC'})}
                          style={{ cursor: isAuthorized ? 'pointer' : 'not-allowed' }}
                        >
                          <div className="visibility-option__icon">🌍</div>
                          <div>
                            <span className="visibility-option__title">Public</span>
                            <span className="visibility-option__desc">Anyone can see this board</span>
                          </div>
                        </div>
                        <div 
                          className={`visibility-option ${formData.visibility === 'PRIVATE' ? 'active' : ''}`}
                          onClick={() => isAuthorized && setFormData({...formData, visibility: 'PRIVATE'})}
                          style={{ cursor: isAuthorized ? 'pointer' : 'not-allowed' }}
                        >
                          <div className="visibility-option__icon">🔒</div>
                          <div>
                            <span className="visibility-option__title">Private</span>
                            <span className="visibility-option__desc">Only invited members can view</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="field">
                      <label>Status</label>
                      <div className="workspace-modal__visibility-grid">
                        <div 
                          className={`visibility-option ${formData.status === 'OPEN' ? 'active' : ''}`}
                          onClick={() => isAuthorized && setFormData({...formData, status: 'OPEN'})}
                          style={{ cursor: isAuthorized ? 'pointer' : 'not-allowed' }}
                        >
                          <div className="visibility-option__icon">🟢</div>
                          <div>
                            <span className="visibility-option__title">Open</span>
                            <span className="visibility-option__desc">Board is active</span>
                          </div>
                        </div>
                        <div 
                          className={`visibility-option ${formData.status === 'CLOSED' ? 'active' : ''}`}
                          onClick={() => isAuthorized && setFormData({...formData, status: 'CLOSED'})}
                          style={{ cursor: isAuthorized ? 'pointer' : 'not-allowed' }}
                        >
                          <div className="visibility-option__icon">🔴</div>
                          <div>
                            <span className="visibility-option__title">Closed</span>
                            <span className="visibility-option__desc">Board is archived</span>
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
                                disabled={member.userId === board.createdById}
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

              {activeTab === 'analytics' && (
                <div className="tab-content">
                  <h2>Board Analytics</h2>
                  {!boardAnalytics ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>Loading analytics...</div>
                  ) : (
                    <div className="workspace-modal__visibility-grid">
                      <div className="visibility-option active" style={{ cursor: 'default' }}>
                         <div className="visibility-option__icon" style={{ fontSize: '2rem' }}>📊</div>
                         <div>
                           <span className="visibility-option__title">{boardAnalytics.totalLists} Lists</span>
                           <span className="visibility-option__desc">Total columns in board</span>
                         </div>
                      </div>
                      <div className="visibility-option active" style={{ cursor: 'default' }}>
                         <div className="visibility-option__icon" style={{ fontSize: '2rem' }}>📝</div>
                         <div>
                           <span className="visibility-option__title">{boardAnalytics.totalCards} Tasks</span>
                           <span className="visibility-option__desc">Total cards created</span>
                         </div>
                      </div>
                      <div className="visibility-option active" style={{ cursor: 'default' }}>
                         <div className="visibility-option__icon" style={{ fontSize: '2rem' }}>👥</div>
                         <div>
                           <span className="visibility-option__title">{boardAnalytics.totalMembers} Members</span>
                           <span className="visibility-option__desc">Active collaborators</span>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
