import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLayout, FiGlobe, FiLock } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import boardService from '../services/boardService';
import './Dashboard.css';

export default function MyBoardsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.userId) {
      fetchBoards();
    }
  }, [user]);

  const fetchBoards = async () => {
    try {
      setLoading(true);
      const data = await boardService.getBoardsByMember(user.userId);
      setBoards(data || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load your boards');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dashboard-content"><div className="loading-state"><div className="spinner-large" /></div></div>;
  }

  return (
    <div className="dashboard-content">
      <header className="content-header">
        <div className="content-header__left">
          <h1 className="content-title">
            <FiLayout className="content-title-icon" />
            My Boards
          </h1>
          <p className="content-subtitle">All the boards you are a member of across all your workspaces.</p>
        </div>
      </header>

      <div className="workspace-section">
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
                  <div className="workspace-card__badge" data-visibility={board.visibility?.toLowerCase()}>
                    {board.visibility === 'PUBLIC' ? <FiGlobe /> : <FiLock />}
                    <span>{board.visibility}</span>
                  </div>
                </div>
                <div className="workspace-card__body">
                  <h3 className="workspace-card__name">{board.name}</h3>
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
            <p>You haven't joined any boards yet. Go to your workspaces to create one!</p>
            <button className="btn-outline" onClick={() => navigate('/workspaces')}>
              View Workspaces
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
