import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { FiMessageSquare, FiPaperclip, FiCheckSquare } from 'react-icons/fi';

export default function CardItem({ card, index, onClick }) {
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
          
          <div className="card-badges">
            <span className={`badge priority-${card.priority?.toLowerCase() || 'medium'}`}>
              {card.priority || 'MEDIUM'}
            </span>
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
                <div className="avatar-small">
                   {/* Avatar Placeholder */}
                   <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: 'white' }}>
                      {card.assigneeId}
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
