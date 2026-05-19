import api from './api';

const boardService = {
  // Boards
  getBoard: async (boardId) => {
    const res = await api.get(`/boards/${boardId}`);
    return res;
  },
  getBoardsByWorkspace: async (workspaceId) => {
    const res = await api.get(`/boards/workspace/${workspaceId}`);
    return res;
  },
  createBoard: async (boardData, creatorId) => {
    const res = await api.post(`/boards?workspaceId=${boardData.workspaceId}&creatorId=${creatorId}`, boardData);
    return res;
  },
  getBoardsByMember: async (userId) => {
    const res = await api.get(`/boards/member/${userId}`);
    return res;
  },
  getBoardMembers: async (boardId) => {
    const res = await api.get(`/boards/${boardId}/members`);
    return res;
  },
  addBoardMember: async (boardId, userId, role = 'MEMBER') => {
    const res = await api.post(`/boards/${boardId}/members?memberUserId=${userId}&memberRole=${role}`);
    return res;
  },
  removeBoardMember: async (boardId, userId) => {
    await api.delete(`/boards/${boardId}/members/${userId}`);
  },
  updateMemberRole: async (boardId, userId, role) => {
    await api.put(`/boards/${boardId}/members/${userId}/role?newRole=${role}`);
  },

  // Lists
  getListsByBoard: async (boardId) => {
    const res = await api.get(`/lists/board/${boardId}`);
    return res;
  },
  createList: async (listData) => {
    const res = await api.post('/lists', listData);
    return res;
  },
  updateList: async (listId, listData) => {
    const res = await api.put(`/lists/${listId}`, listData);
    return res;
  },
  deleteList: async (listId) => {
    await api.delete(`/lists/${listId}`);
  },

  // Cards
  getCardsByBoard: async (boardId) => {
    const res = await api.get(`/cards/board/${boardId}`);
    return res;
  },
  createCard: async (cardData) => {
    const res = await api.post('/cards', cardData);
    return res;
  },
  updateCard: async (cardId, cardData) => {
    const res = await api.put(`/cards/${cardId}`, cardData);
    return res;
  },
  moveCard: async (cardId, newListId, position) => {
    const res = await api.put(`/cards/${cardId}/move?newListId=${newListId}&position=${position}`);
    return res;
  },
  deleteCard: async (cardId) => {
    await api.delete(`/cards/${cardId}`);
  },
  reorderCards: async (listId, cardIds) => {
    await api.put(`/cards/reorder/${listId}`, cardIds);
  },

  // Comments
  getCommentsByCard: async (cardId) => {
    const res = await api.get(`/comments/card/${cardId}`);
    return res;
  },
  addComment: async (commentData) => {
    const res = await api.post('/comments', commentData);
    return res;
  },
  
  // Labels
  getLabelsForCard: async (cardId) => {
    const res = await api.get(`/cards/${cardId}/labels`);
    return res;
  },
  addLabelToCard: async (cardId, labelId) => {
    await api.post(`/cards/${cardId}/labels/${labelId}`);
  },
  
  // Checklists
  getChecklistsByCard: async (cardId) => {
    const res = await api.get(`/cards/${cardId}/checklists`);
    return res;
  },
  addChecklist: async (checklistData) => {
    const res = await api.post('/checklists', checklistData);
    return res;
  },
  addChecklistItem: async (checklistId, itemData) => {
    const res = await api.post(`/checklists/${checklistId}/items`, itemData);
    return res;
  },
  toggleChecklistItem: async (itemId) => {
    const res = await api.put(`/checklists/items/${itemId}/toggle`);
    return res;
  }
};

export default boardService;
