import React, { useState, useEffect } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { FiMessageSquare, FiPaperclip, FiCheckSquare } from 'react-icons/fi';
import api from '../../services/api';

export default function CardItem({ card, index, onClick, userDetails }) {
  const [labels, setLabels] = useState([]);

  useEffect(() => {
    let isMounted = true;
    api.get(`/cards/${card.cardId}/labels`)
      .then(data => {
        if (isMounted && Array.isArray(data)) setLabels(data);
      })
      .catch(e => console.error('Failed to load labels for card', card.cardId));
    return () => { isMounted = false; };
  }, [card]);

  return (
    <Draggable draggableId={card.cardId.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          className={`card-item ${snapshot.isDragging ? 'is-dragging' : ''}`}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(card)}
        >
          {card.coverColor && (
            <div 
              style={{ height: '32px', backgroundColor: card.coverColor, margin: '-1rem -1rem 1rem -1rem', borderRadius: '8px 8px 0 0' }} 
            />
          )}
          
          <div className="card-badges" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
            {labels.map(l => (
              <span key={l.labelId} className="badge" style={{ backgroundColor: l.color, color: '#fff' }}>
                {l.name}
              </span>
            ))}
            {card.priority && card.priority !== 'NONE' && (
              <span className={`badge priority-${card.priority.toLowerCase()}`}>
                {card.priority}
              </span>
            )}
          </div>
          
          <div className="card-title">{card.title}</div>
          
          <div className="card-footer">
            <div className="card-footer-icons">
              {card.description && (
                <div className="card-icon" title="This card has a description">
                  <FiMessageSquare />
                </div>
              )}
              {/* These would be populated by actual counts if we fetched full details upfront, but keeping UI placeholders for now */}
            </div>
            
            <div className="card-assignee">
              {card.assigneeId && (
                <div className="avatar-small" title={userDetails?.[card.assigneeId]?.fullName || `User ${card.assigneeId}`}>
                   <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: 'white' }}>
                      {userDetails?.[card.assigneeId]?.fullName?.charAt(0)?.toUpperCase() || card.assigneeId}
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
