import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiPlus, FiBriefcase, FiLock, FiGlobe, FiLayout } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getWorkspace } from '../services/workspaceService';
import boardService from '../services/boardService';
import './Dashboard.css';

export default function WorkspaceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [workspace, setWorkspace] = useState(null);
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isCreatingBoard, setIsCreatingBoard] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardDesc, setNewBoardDesc] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [workspaceData, boardsData] = await Promise.all([
        getWorkspace(id),
        boardService.getBoardsByWorkspace(id)
      ]);
      setWorkspace(workspaceData);
      setBoards(boardsData || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load workspace details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    
    try {
      const newBoard = await boardService.createBoard({
        workspaceId: parseInt(id),
        name: newBoardName.trim(),
        description: newBoardDesc.trim(),
        visibility: 'PRIVATE',
        status: 'OPEN'
      }, user.userId);
      
      setBoards([...boards, newBoard]);
      setIsCreatingBoard(false);
      setNewBoardName('');
      setNewBoardDesc('');
      toast.success('Board created successfully!');
    } catch (error) {
      toast.error('Failed to create board');
      console.error(error);
    }
  };

  if (loading) {
    return <div className="dashboard-content"><div className="loading-state"><div className="spinner-large" /></div></div>;
  }

  if (!workspace) {
    return <div className="dashboard-content"><div className="empty-state"><h3>Workspace not found</h3></div></div>;
  }

  return (
    <div className="dashboard-content">
      <header className="content-header">
        <div className="content-header__left">
          <h1 className="content-title">
            <FiBriefcase className="content-title-icon" />
            {workspace.name}
          </h1>
          <p className="content-subtitle">{workspace.description || 'No description provided.'}</p>
        </div>
        <div className="content-header__right">
          <div className="badge">
            {workspace.visibility === 'PUBLIC' ? <FiGlobe /> : <FiLock />}
            {workspace.visibility}
          </div>
          <button className="btn-primary" onClick={() => setIsCreatingBoard(true)}>
            <FiPlus /> Create Board
          </button>
        </div>
      </header>

      {isCreatingBoard && (
        <div className="glass" style={{ padding: '1.5rem', marginBottom: '2rem', borderRadius: '12px' }}>
          <h3>Create New Board</h3>
          <form onSubmit={handleCreateBoard} style={{ display: 'flex', gap: '1rem', marginTop: '1rem', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <input 
                className="form-input" 
                placeholder="Board Name" 
                value={newBoardName} 
                onChange={e => setNewBoardName(e.target.value)}
                autoFocus
                required
              />
              <input 
                className="form-input" 
                placeholder="Description (Optional)" 
                value={newBoardDesc} 
                onChange={e => setNewBoardDesc(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn-primary">Create</button>
              <button type="button" className="btn-cancel" onClick={() => setIsCreatingBoard(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="workspace-section">
        <h2 className="section-title">
          <FiLayout className="section-title-icon" />
          Boards
        </h2>
        
        {boards.length > 0 ? (
          <div className="workspace-grid">
            {boards.map(board => (
              <div 
                key={board.boardId} 
                className="workspace-card glass" 
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/boards/${board.boardId}`)}
              >
                <div className="workspace-card__banner" style={{ background: board.background || '#4f46e5' }}>
                  <h3 style={{ margin: '1rem', color: 'white' }}>{board.name}</h3>
                </div>
                <div className="workspace-card__body">
                  <p className="workspace-card__desc">{board.description || 'No description.'}</p>
                  <div className="workspace-card__meta" style={{ marginTop: '1rem', color: '#94a3b8', fontSize: '0.85rem' }}>
                    Status: {board.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state glass">
            <FiLayout size={48} color="#4f46e5" />
            <h3>No boards yet</h3>
            <p>Create a board to start tracking your work.</p>
            <button className="btn-outline" onClick={() => setIsCreatingBoard(true)}>
              Create your first board
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
