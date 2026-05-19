import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiAlignLeft, FiActivity, FiCheckSquare, FiPlus, FiPaperclip, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';
import boardService from '../../services/boardService';
import api from '../../services/api';
import '../Workspaces/Workspaces.css'; // Reusing modal base styles
import './CardDetailModal.css'; // Will create specific styles
import { useWebSocket } from '../../context/WebSocketContext';

export default function CardDetailModal({ card, listName, boardId, isOpen, onClose, onUpdate }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'NONE',
    status: 'TO_DO',
    startDate: '',
    dueDate: '',
    assigneeId: ''
  });
  
  const [boardMembers, setBoardMembers] = useState([]);
  const [userDetails, setUserDetails] = useState({});
  const [activities, setActivities] = useState([]);
  
  const { comment: commentClient } = useWebSocket() || {};

  // Phase 2: Checklists & Labels
  const [boardLabels, setBoardLabels] = useState([]);
  const [cardLabels, setCardLabels] = useState([]);
  const [checklists, setChecklists] = useState([]);
  const [newChecklistTitle, setNewChecklistTitle] = useState('');
  const [isAddingChecklist, setIsAddingChecklist] = useState(false);
  const [newItemTitles, setNewItemTitles] = useState({});
  const [showLabelsMenu, setShowLabelsMenu] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#7c5cfc');

  // Phase 3: Comments & Attachments
  const [comments, setComments] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [newComment, setNewComment] = useState('');

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (card && isOpen) {
      const formatDt = (dt) => {
        if (!dt) return '';
        if (Array.isArray(dt)) {
          const pad = n => String(n).padStart(2, '0');
          return `${dt[0]}-${pad(dt[1]||1)}-${pad(dt[2]||1)}T${pad(dt[3]||0)}:${pad(dt[4]||0)}`;
        }
        return typeof dt === 'string' ? dt.substring(0, 16) : '';
      };

      setFormData({
        title: card.title || '',
        description: card.description || '',
        priority: card.priority || 'NONE',
        status: card.status || 'TO_DO',
        startDate: formatDt(card.startDate),
        dueDate: formatDt(card.dueDate),
        assigneeId: card.assigneeId || ''
      });
      fetchBoardMembers();
      fetchActivities();
      fetchBoardLabels();
      fetchCardLabels();
      fetchChecklists();
      fetchComments();
      fetchAttachments();

      // Real-time comments update via WebSocket
      let subscription = null;
      if (commentClient) {
        if (commentClient.connected) {
          subscription = commentClient.subscribe(`/topic/card/${card.cardId}`, () => fetchComments());
        } else {
          const prevOnConnect = commentClient.onConnect;
          commentClient.onConnect = (frame) => {
            if (prevOnConnect) prevOnConnect(frame);
            subscription = commentClient.subscribe(`/topic/card/${card.cardId}`, () => fetchComments());
          };
        }
      }
      return () => {
        if (subscription) try { subscription.unsubscribe(); } catch (_) {}
      };
    }
  }, [card, isOpen, commentClient]);

  const fetchActivities = async () => {
    try {
      const data = await api.get(`/cards/${card.cardId}/activity`);
      setActivities(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Failed to load activity');
    }
  };

  const fetchBoardMembers = async () => {
    try {
      const data = await api.get(`/boards/${boardId}/members`);
      const safeData = Array.isArray(data) ? data : [];
      setBoardMembers(safeData);
      
      const details = {};
      await Promise.all(safeData.map(async (m) => {
        try {
          details[m.userId] = await api.get(`/user/${m.userId}`);
        } catch (e) {
          details[m.userId] = { fullName: `User ${m.userId}` };
        }
      }));
      setUserDetails(details);
    } catch (e) {
      console.error('Failed to load members');
    }
  };

  const fetchBoardLabels = async () => {
    try {
      const data = await api.get(`/labels/board/${boardId}`);
      setBoardLabels(Array.isArray(data) ? data : []);
    } catch(e) {}
  };

  const fetchCardLabels = async () => {
    try {
      const data = await api.get(`/cards/${card.cardId}/labels`);
      setCardLabels(Array.isArray(data) ? data : []);
    } catch(e) {}
  };

  const fetchChecklists = async () => {
    try {
      const data = await api.get(`/cards/${card.cardId}/checklists`);
      setChecklists(Array.isArray(data) ? data : []);
    } catch(e) {}
  };

  const fetchComments = async () => {
    try {
      const data = await api.get(`/comments/card/${card.cardId}`);
      const safeData = Array.isArray(data) ? data : [];
      setComments(safeData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch(e) {}
  };

  const fetchAttachments = async () => {
    try {
      const data = await api.get(`/comments/card/${card.cardId}/attachments`);
      setAttachments(Array.isArray(data) ? data : []);
    } catch(e) {}
  };

  const handleToggleLabel = async (label) => {
    const hasLabel = cardLabels.some(l => l.labelId === label.labelId);
    try {
      if (hasLabel) {
        await api.delete(`/cards/${card.cardId}/labels/${label.labelId}`);
        setCardLabels(cardLabels.filter(l => l.labelId !== label.labelId));
      } else {
        await api.post(`/cards/${card.cardId}/labels/${label.labelId}`);
        setCardLabels([...cardLabels, label]);
      }
    } catch(e) { toast.error('Failed to toggle label'); }
  };

  const PRESET_COLORS = [
    '#ef4444', '#f97316', '#f59e0b', '#eab308',
    '#22c55e', '#10b981', '#06b6d4', '#3b82f6',
    '#6366f1', '#8b5cf6', '#7c5cfc', '#ec4899',
  ];

  const handleCreateLabel = async () => {
    if (!newLabelName.trim()) { toast.error('Label name is required'); return; }
    try {
      const newLabel = await api.post(`/labels?boardId=${boardId}`, { name: newLabelName.trim(), color: newLabelColor });
      setBoardLabels([...boardLabels, newLabel]);
      setNewLabelName('');
      setNewLabelColor('#7c5cfc');
      setShowCreateForm(false);
      toast.success('Label created!');
    } catch(e) { toast.error('Failed to create label'); }
  };

  const handleAddChecklist = async () => {
    if (!newChecklistTitle.trim()) return;
    try {
      const newChecklist = await api.post(`/checklists`, { cardId: card.cardId, title: newChecklistTitle, position: checklists.length });
      setChecklists([...checklists, { ...newChecklist, items: [] }]);
      setNewChecklistTitle('');
      setIsAddingChecklist(false);
    } catch(e) { toast.error('Failed to add checklist'); }
  };

  const handleAddItem = async (checklistId) => {
    const text = newItemTitles[checklistId];
    if (!text || !text.trim()) return;
    try {
      const newItem = await api.post(`/checklists/${checklistId}/items`, { checklistId, text: text });
      setChecklists(checklists.map(c => c.checklistId === checklistId ? { ...c, items: [...(c.items || []), newItem] } : c));
      setNewItemTitles({ ...newItemTitles, [checklistId]: '' });
    } catch(e) { toast.error('Failed to add item'); }
  };

  const handleToggleItem = async (checklistId, itemId) => {
    try {
      const updatedItem = await api.put(`/checklists/items/${itemId}/toggle`);
      setChecklists(checklists.map(c => c.checklistId === checklistId ? {
        ...c, items: (c.items || []).map(i => i.itemId === itemId ? updatedItem : i)
      } : c));
    } catch(e) { toast.error('Failed to toggle item'); }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const currentUser = JSON.parse((localStorage.getItem('flowboard_user') || sessionStorage.getItem('flowboard_user')) || '{}');
      const authorId = currentUser.userId || 1;
      
      const savedComment = await api.post(`/comments`, { cardId: card.cardId, authorId, content: newComment });
      setComments([savedComment, ...comments]);
      setNewComment('');
    } catch(e) { toast.error('Failed to post comment'); }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const currentUser = JSON.parse((localStorage.getItem('flowboard_user') || sessionStorage.getItem('flowboard_user')) || '{}');
      const authorId = currentUser.userId || 1;
      await api.delete(`/comments/${commentId}?userId=${authorId}`);
      setComments(comments.filter(c => c.commentId !== commentId));
    } catch(e) { toast.error('Only the author can delete this comment'); }
  };

  const handleAddAttachment = async () => {
    const fileUrl = prompt("Enter file URL:");
    if (!fileUrl) return;
    const fileName = prompt("Enter file name:", "Attachment");
    if (!fileName) return;
    
    try {
      const currentUser = JSON.parse((localStorage.getItem('flowboard_user') || sessionStorage.getItem('flowboard_user')) || '{}');
      const uploaderId = currentUser.userId || 1;
      
      const saved = await api.post(`/comments/attachments`, { cardId: card.cardId, uploaderId, fileName, fileUrl, fileType: 'URL', sizeKb: 0 });
      setAttachments([...attachments, saved]);
    } catch(e) { toast.error('Failed to add attachment'); }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    try {
      await api.delete(`/comments/attachments/${attachmentId}`);
      setAttachments(attachments.filter(a => a.attachmentId !== attachmentId));
    } catch(e) {}
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = {
        cardId:      card.cardId,
        listId:      card.listId,
        boardId:     card.boardId,
        createdById: card.createdById,
        position:    card.position,
        isComplete:  card.isComplete ?? false,
        isArchived:  card.isArchived ?? false,
        coverColor:  card.coverColor ?? null,
        title:       formData.title,
        description: formData.description,
        priority:    formData.priority,
        status:      formData.status,
        assigneeId:  formData.assigneeId || null,
        startDate:   formData.startDate ? formData.startDate + ':00' : null,
        dueDate:     formData.dueDate   ? formData.dueDate   + ':00' : null,
      };

      await boardService.updateCard(card.cardId, payload);

      if (onUpdate) onUpdate();
      toast.success('Card saved successfully');
      onClose();
    } catch (e) {
      console.error('Save failed:', e);
      toast.error('Failed to save card: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!card) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay">
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { if (onUpdate) onUpdate(); onClose(); }} />
          <motion.div 
            className="card-detail-modal glass-strong"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
          >
            <button 
              className="manage-modal__close-circle" 
              onClick={() => { if (onUpdate) onUpdate(); onClose(); }}
              style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 10 }}
            >
              <FiX />
            </button>

            <div className="card-modal-header">
              <input 
                className="card-title-input" 
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                autoComplete="off"
                spellCheck="false"
                data-lpignore="true"
                data-1p-ignore="true"
                data-form-type="other"
                data-ms-editor="true"
              />
              <div className="card-subtitle">List: <strong>{listName}</strong></div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                {cardLabels.map(l => (
                  <span key={l.labelId} style={{ background: l.color, color: '#fff', padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                    {l.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="card-modal-body">
              <div className="card-modal-main">
                <div className="card-section">
                  <h3 className="section-title"><FiAlignLeft /> Description</h3>
                  <textarea 
                    className="glass-input description-input"
                    placeholder="Add a more detailed description..."
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
                
                <div className="card-section">
                  <h3 className="section-title"><FiCheckSquare /> Checklists</h3>
                  {checklists.sort((a,b) => a.position - b.position).map(checklist => {
                    const items = checklist.items || [];
                    const total = items.length;
                    const completed = items.filter(i => i.isCompleted).length;
                    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
                    
                    return (
                      <div key={checklist.checklistId} className="checklist-container" style={{ marginBottom: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <strong style={{ fontSize: '1.1rem' }}>{checklist.title}</strong>
                          <span style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>{percent}%</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '16px', overflow: 'hidden' }}>
                          <div style={{ width: `${percent}%`, height: '100%', background: percent === 100 ? '#10b981' : '#4f46e5', transition: 'width 0.3s ease, background 0.3s ease' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                          {items.map(item => (
                            <div
                                key={item.itemId}
                                className={`checklist-item${item.isCompleted ? ' checklist-item--done' : ''}`}
                                onClick={() => handleToggleItem(checklist.checklistId, item.itemId)}
                              >
                                <div className={`checklist-checkbox${item.isCompleted ? ' checklist-checkbox--checked' : ''}`}>
                                  {item.isCompleted && (
                                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  )}
                                </div>
                                <span className="checklist-item__text">{item.text}</span>
                              </div>
                          ))}
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <input 
                            className="glass-input" 
                            placeholder="Add an item..." 
                            style={{ flex: 1, padding: '8px 12px' }}
                            value={newItemTitles[checklist.checklistId] || ''}
                            onChange={(e) => setNewItemTitles({...newItemTitles, [checklist.checklistId]: e.target.value})}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddItem(checklist.checklistId)}
                          />
                          <button className="btn-primary" onClick={() => handleAddItem(checklist.checklistId)}>Add</button>
                        </div>
                      </div>
                    );
                  })}

                  {isAddingChecklist ? (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                      <input 
                        className="glass-input" 
                        autoFocus
                        placeholder="Checklist title..." 
                        style={{ flex: 1, padding: '8px 12px' }}
                        value={newChecklistTitle}
                        onChange={(e) => setNewChecklistTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddChecklist()}
                      />
                      <button className="btn-primary" onClick={handleAddChecklist}>Add</button>
                      <button className="btn-cancel" onClick={() => setIsAddingChecklist(false)}><FiX /></button>
                    </div>
                  ) : (
                    <button className="btn-outline" style={{ marginTop: '16px' }} onClick={() => setIsAddingChecklist(true)}>
                      <FiPlus /> Add Checklist
                    </button>
                  )}
                </div>
                
                <div className="card-section">
                  <h3 className="section-title"><FiPaperclip /> Attachments</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                    {attachments.map(att => (
                      <div key={att.attachmentId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: '6px' }}>
                        <a href={att.fileUrl} target="_blank" rel="noreferrer" style={{ color: '#60a5fa', textDecoration: 'none' }}>{att.fileName}</a>
                        <button className="btn-cancel" onClick={() => handleDeleteAttachment(att.attachmentId)}><FiX size={14} /></button>
                      </div>
                    ))}
                  </div>
                  <button className="btn-outline" onClick={handleAddAttachment}>Add Attachment</button>
                </div>

                <div className="card-section">
                  <h3 className="section-title"><FiMessageSquare /> Comments</h3>
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                     <textarea 
                       className="glass-input" 
                       placeholder="Write a comment..." 
                       style={{ flex: 1, minHeight: '60px' }}
                       value={newComment}
                       onChange={(e) => setNewComment(e.target.value)}
                     />
                     <button className="btn-primary" style={{ alignSelf: 'flex-end' }} onClick={handleAddComment}>Post</button>
                  </div>
                  <div className="comments-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {comments.map(c => (
                      <div key={c.commentId} style={{ display: 'flex', gap: '12px' }}>
                        <div className="avatar-small" style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {userDetails[c.authorId]?.fullName?.charAt(0) || 'U'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div>
                            <strong>{userDetails[c.authorId]?.fullName || `User ${c.authorId}`}</strong>
                            <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginLeft: '8px' }}>
                              {new Date(c.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '8px', marginTop: '4px', fontSize: '0.95rem' }}>
                            {c.content}
                          </div>
                          <div style={{ marginTop: '4px' }}>
                            <button className="btn-cancel" style={{ fontSize: '0.8rem', padding: 0 }} onClick={() => handleDeleteComment(c.commentId)}>Delete</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="card-section">
                  <h3 className="section-title"><FiActivity /> Activity</h3>
                  <div className="activity-list">
                    {(() => {
                      const GENERIC_PREFIXES = [
                        'Updated card:',
                        'Created card:',
                        'Moved card',
                      ];
                      const meaningful = activities.filter(act =>
                        !GENERIC_PREFIXES.some(p => (act.details || '').startsWith(p))
                      );

                      if (meaningful.length === 0) {
                        return <div className="activity-empty">No specific changes recorded yet.</div>;
                      }

                      return meaningful.map(act => {
                        const actorName = act.userId && userDetails[act.userId]
                          ? userDetails[act.userId].fullName
                          : null;
                        const initial = actorName ? actorName.charAt(0).toUpperCase() : '⚙';
                        const displayName = actorName || 'System';

                        const ts = act.timestamp ? new Date(act.timestamp) : null;
                        let timeLabel = '';
                        if (ts && !isNaN(ts)) {
                          const diffMin = Math.floor((Date.now() - ts.getTime()) / 60000);
                          if (diffMin < 1)    timeLabel = 'just now';
                          else if (diffMin < 60)   timeLabel = `${diffMin}m ago`;
                          else if (diffMin < 1440) timeLabel = `${Math.floor(diffMin / 60)}h ago`;
                          else timeLabel = ts.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                        }

                        return (
                          <div key={act.activityId} className="activity-entry">
                            <div className="activity-avatar" title={displayName}
                              style={{ background: actorName ? '#4f46e5' : '#374151' }}>
                              {initial}
                            </div>
                            <div className="activity-line">
                              <span className="activity-actor">{displayName}</span>
                              {' '}
                              <span className="activity-detail-inline">{act.details}</span>
                              <span className="activity-dot">·</span>
                              <span className="activity-time">{timeLabel}</span>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>

              <div className="card-modal-sidebar">
                <div className="sidebar-module" style={{ position: 'relative' }}>
                  <h4>Labels</h4>
                  <button 
                    className="glass-input" 
                    style={{ textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    onClick={() => setShowLabelsMenu(!showLabelsMenu)}
                  >
                    Manage Labels <FiPlus />
                  </button>
                  {showLabelsMenu && (
                    <div className="glass-strong label-dropdown" style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10, padding: '12px', borderRadius: '8px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                      {boardLabels.map(l => {
                        const isSelected = cardLabels.some(cl => cl.labelId === l.labelId);
                        return (
                          <div 
                            key={l.labelId} 
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '6px 8px', borderRadius: '4px', background: isSelected ? 'rgba(255,255,255,0.1)' : 'transparent' }}
                            onClick={() => handleToggleLabel(l)}
                          >
                            <div style={{ width: '32px', height: '16px', background: l.color, borderRadius: '4px', flexShrink: 0 }} />
                            <span style={{ fontSize: '0.85rem', flex: 1 }}>{l.name}</span>
                            {isSelected && <FiCheckSquare size={14} color="#10b981" />}
                          </div>
                        );
                      })}

                      <hr style={{ borderColor: 'var(--border-light)', margin: '4px 0' }} />

                      {showCreateForm ? (
                        <div className="label-create-form">
                          <input
                            className="glass-input"
                            placeholder="Label name..."
                            value={newLabelName}
                            onChange={(e) => setNewLabelName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateLabel()}
                            autoFocus
                            style={{ padding: '6px 10px', fontSize: '0.85rem', marginBottom: '8px' }}
                          />

                          <div className="label-color-swatches">
                            {PRESET_COLORS.map(c => (
                              <button
                                key={c}
                                className={`label-swatch${newLabelColor === c ? ' label-swatch--active' : ''}`}
                                style={{ background: c }}
                                onClick={() => setNewLabelColor(c)}
                                title={c}
                              />
                            ))}
                            <label className="label-swatch label-swatch--picker" title="Custom colour">
                              <span>+</span>
                              <input
                                type="color"
                                value={newLabelColor}
                                onChange={(e) => setNewLabelColor(e.target.value)}
                                style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                              />
                            </label>
                          </div>

                          <div className="label-preview">
                            <span style={{ background: newLabelColor }}>{ newLabelName || 'Preview' }</span>
                          </div>

                          <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                            <button className="btn-primary" style={{ flex: 1, fontSize: '0.8rem', padding: '6px' }} onClick={handleCreateLabel}>Create</button>
                            <button className="btn-cancel" style={{ fontSize: '0.8rem', padding: '6px' }} onClick={() => { setShowCreateForm(false); setNewLabelName(''); setNewLabelColor('#7c5cfc'); }}><FiX /></button>
                          </div>
                        </div>
                      ) : (
                        <button
                          className="btn-outline"
                          style={{ fontSize: '0.8rem', padding: '6px 4px' }}
                          onClick={() => setShowCreateForm(true)}
                        >
                          <FiPlus size={12} /> Create new label
                        </button>
                      )}
                    </div>
                  )}
                </div>



                <div className="sidebar-module">
                  <h4>Priority</h4>
                  <select 
                    className="glass-input" 
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                  >
                    <option value="NONE">None</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>

                <div className="sidebar-module">
                  <h4>Assignee</h4>
                  <select 
                    className="glass-input" 
                    value={formData.assigneeId || ''}
                    onChange={(e) => setFormData({...formData, assigneeId: e.target.value})}
                  >
                    <option value="">Unassigned</option>
                    {boardMembers.map(m => (
                      <option key={m.userId} value={m.userId}>
                        {userDetails[m.userId]?.fullName || `User ${m.userId}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sidebar-module">
                  <h4>Start Date</h4>
                  <input 
                    type="datetime-local" 
                    className="glass-input" 
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  />
                </div>

                <div className="sidebar-module">
                  <h4>Due Date</h4>
                  <input 
                    type="datetime-local" 
                    className="glass-input" 
                    value={formData.dueDate}
                    onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                  />
                </div>

                <div className="sidebar-module" style={{ marginTop: 'auto' }}>
                  <button 
                    className="btn-primary" 
                    style={{ width: '100%', padding: '12px' }}
                    onClick={handleSave}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>

              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
