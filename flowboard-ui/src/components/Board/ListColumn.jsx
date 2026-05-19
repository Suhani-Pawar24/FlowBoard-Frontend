import React, { useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { FiMoreHorizontal, FiPlus, FiX } from 'react-icons/fi';
import CardItem from './CardItem';

export default function ListColumn({ list, cards, onCardClick, onAddCard, onUpdateList, onDeleteList, userDetails }) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(list.name);
  const [showMenu, setShowMenu] = useState(false);

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(list.listId, newCardTitle.trim());
      setNewCardTitle('');
      setIsAddingCard(false);
    }
  };

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle.trim() !== list.name) {
      onUpdateList(list.listId, editTitle.trim());
    } else {
      setEditTitle(list.name);
    }
    setIsEditingTitle(false);
  };

  return (
    <div className="list-column" style={{ position: 'relative' }}>
      <div className="list-header" style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {isEditingTitle ? (
          <input 
            autoFocus
            className="form-input"
            style={{ padding: '4px 8px', margin: 0, flex: 1 }}
            value={editTitle}
            onChange={e => setEditTitle(e.target.value)}
            onBlur={handleSaveTitle}
            onKeyDown={e => e.key === 'Enter' && handleSaveTitle()}
          />
        ) : (
          <span 
            onClick={() => setIsEditingTitle(true)}
            style={{ cursor: 'text', flex: 1, padding: '4px 8px', fontWeight: 600 }}
          >
            {list.name}
          </span>
        )}
        
        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => setShowMenu(!showMenu)}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <FiMoreHorizontal />
          </button>
          
          {showMenu && (
            <div className="glass-strong" style={{ 
              position: 'absolute', top: '100%', right: 0, zIndex: 10,
              display: 'flex', flexDirection: 'column',
              minWidth: '150px', borderRadius: '8px', padding: '8px 0',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
            }}>
              <button 
                onClick={() => {
                   setShowMenu(false);
                   setIsEditingTitle(true);
                }}
                style={{ 
                  background: 'transparent', border: 'none', color: 'var(--text-main)', 
                  padding: '8px 16px', textAlign: 'left', cursor: 'pointer',
                  width: '100%', fontSize: '0.9rem'
                }}
              >
                Edit List
              </button>
              <button 
                onClick={() => {
                   setShowMenu(false);
                   onDeleteList(list.listId);
                }}
                style={{ 
                  background: 'transparent', border: 'none', color: '#f87171', 
                  padding: '8px 16px', textAlign: 'left', cursor: 'pointer',
                  width: '100%', fontSize: '0.9rem'
                }}
              >
                Delete List
              </button>
            </div>
          )}
        </div>
      </div>

      <Droppable droppableId={list.listId.toString()} type="card">
        {(provided, snapshot) => (
          <div
            className="list-cards"
            ref={provided.innerRef}
            {...provided.droppableProps}
            style={{ backgroundColor: snapshot.isDraggingOver ? 'rgba(255,255,255,0.02)' : 'transparent' }}
          >
            {cards.map((card, index) => (
              <CardItem key={card.cardId} card={card} index={index} onClick={onCardClick} userDetails={userDetails} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {isAddingCard ? (
        <div className="add-card-form">
          <textarea
            className="form-input"
            autoFocus
            placeholder="Enter a title for this card..."
            value={newCardTitle}
            onChange={(e) => setNewCardTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleAddCard();
              }
            }}
          />
          <div className="form-actions">
            <button className="btn-primary" onClick={handleAddCard}>Add Card</button>
            <button className="btn-cancel" onClick={() => setIsAddingCard(false)}><FiX /></button>
          </div>
        </div>
      ) : (
        <button className="add-card-btn" onClick={() => setIsAddingCard(true)}>
          <FiPlus /> Add a card
        </button>
      )}
    </div>
  );
}
