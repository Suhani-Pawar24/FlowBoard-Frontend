import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext } from '@hello-pangea/dnd';
import { FiPlus, FiSettings, FiUsers } from 'react-icons/fi';
import toast from 'react-hot-toast';
import boardService from '../services/boardService';
import ListColumn from '../components/Board/ListColumn';
import './Board.css';

import BoardManageModal from '../components/Board/BoardManageModal';

export default function BoardPage() {
  const { id } = useParams();
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  
  // Modal states
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [initialModalTab, setInitialModalTab] = useState('settings');

  useEffect(() => {
    fetchBoardData();
  }, [id]);

  const fetchBoardData = async () => {
    try {
      setLoading(true);
      const [boardData, listsData, cardsData] = await Promise.all([
        boardService.getBoard(id),
        boardService.getListsByBoard(id),
        boardService.getCardsByBoard(id)
      ]);
      setBoard(boardData);
      setLists(listsData || []);
      setCards(cardsData || []);
    } catch (error) {
      console.error('Error fetching board:', error);
      toast.error('Failed to load board data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddList = async () => {
    if (!newListTitle.trim()) return;
    try {
      const newList = await boardService.createList({
        boardId: id,
        name: newListTitle.trim(),
        position: lists.length
      });
      setLists([...lists, newList]);
      setNewListTitle('');
      setIsAddingList(false);
      toast.success('List created');
    } catch (error) {
      toast.error('Failed to create list');
    }
  };

  const handleUpdateList = async (listId, newName) => {
    try {
      await boardService.updateList(listId, { name: newName });
      setLists(lists.map(l => l.listId === listId ? { ...l, name: newName } : l));
    } catch (error) {
      toast.error('Failed to rename list');
    }
  };

  const handleDeleteList = async (listId) => {
    if (!window.confirm('Are you sure you want to delete this list? All cards in it will be lost.')) return;
    try {
      await boardService.deleteList(listId);
      setLists(lists.filter(l => l.listId !== listId));
      toast.success('List deleted');
    } catch (error) {
      toast.error('Failed to delete list');
    }
  };

  const handleAddCard = async (listId, title) => {
    try {
      const newCard = await boardService.createCard({
        boardId: id,
        listId: listId,
        title: title,
        position: cards.filter(c => c.listId === listId).length
      });
      setCards([...cards, newCard]);
    } catch (error) {
      toast.error('Failed to create card');
    }
  };

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const sourceListId = parseInt(source.droppableId);
    const destListId = parseInt(destination.droppableId);
    const cardId = parseInt(draggableId);

    // Optimistic UI update
    const newCards = Array.from(cards);
    const movedCard = newCards.find(c => c.cardId === cardId);
    
    // Remove from old
    const sourceCards = newCards.filter(c => c.listId === sourceListId).sort((a,b) => a.position - b.position);
    sourceCards.splice(source.index, 1);
    
    // Add to new
    const destCards = sourceListId === destListId ? sourceCards : newCards.filter(c => c.listId === destListId).sort((a,b) => a.position - b.position);
    destCards.splice(destination.index, 0, movedCard);

    // Update positions & listId
    movedCard.listId = destListId;
    movedCard.position = destination.index;

    // Update positions for others in dest list
    destCards.forEach((c, i) => { c.position = i; });
    if(sourceListId !== destListId) {
       sourceCards.forEach((c, i) => { c.position = i; });
    }

    setCards(newCards); // Re-render

    try {
      if (sourceListId !== destListId) {
        // Moved to new list
        await boardService.moveCard(cardId, destListId, destination.index);
        await boardService.reorderCards(destListId, destCards.map(c => c.cardId));
      } else {
        // Reordered in same list
        await boardService.reorderCards(destListId, destCards.map(c => c.cardId));
      }
    } catch (error) {
      toast.error('Failed to move card');
      fetchBoardData(); // Revert on failure
    }
  };

  const handleCardClick = (card) => {
    // Show modal placeholder for now
    toast.success(`Clicked card: ${card.title}. Detail modal coming soon.`);
  };

  const openModal = (tab) => {
    setInitialModalTab(tab);
    setIsManageModalOpen(true);
  };

  if (loading) return <div className="board-container" style={{ padding: '2rem', color: 'white' }}>Loading board...</div>;
  if (!board) return <div className="board-container" style={{ padding: '2rem', color: 'white' }}>Board not found</div>;

  return (
    <div className="board-container">
      <div className="board-header">
        <h1>{board.name}</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn-cancel" title="Members" onClick={() => openModal('members')}><FiUsers /></button>
          <button className="btn-cancel" title="Settings" onClick={() => openModal('settings')}><FiSettings /></button>
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board-canvas">
          {lists.sort((a, b) => a.position - b.position).map(list => (
            <ListColumn
              key={list.listId}
              list={list}
              cards={cards.filter(c => c.listId === list.listId).sort((a, b) => a.position - b.position)}
              onAddCard={handleAddCard}
              onCardClick={handleCardClick}
              onUpdateList={handleUpdateList}
              onDeleteList={handleDeleteList}
            />
          ))}

          {isAddingList ? (
            <div className="add-list-form">
              <input
                className="form-input"
                autoFocus
                placeholder="Enter list title..."
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddList()}
              />
              <div className="form-actions">
                <button className="btn-primary" onClick={handleAddList}>Add List</button>
                <button className="btn-cancel" onClick={() => setIsAddingList(false)}>✕</button>
              </div>
            </div>
          ) : (
            <button className="add-list-btn" onClick={() => setIsAddingList(true)}>
              <FiPlus /> Add another list
            </button>
          )}
        </div>
      </DragDropContext>

      <BoardManageModal 
        board={board}
        isOpen={isManageModalOpen}
        initialTab={initialModalTab}
        onClose={() => setIsManageModalOpen(false)}
        onUpdate={fetchBoardData}
      />
    </div>
  );
}
