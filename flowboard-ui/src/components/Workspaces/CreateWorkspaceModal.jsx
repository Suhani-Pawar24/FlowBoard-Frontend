import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiBriefcase, FiType, FiLock, FiGlobe, FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { createWorkspace } from '../../services/workspaceService';
import './Workspaces.css';

export default function CreateWorkspaceModal({ isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    visibility: 'PUBLIC'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Workspace name is required');
      return;
    }

    setLoading(true);
    try {
      await createWorkspace(formData);
      toast.success('Workspace created successfully!');
      onSuccess();
      onClose();
      setFormData({ name: '', description: '', visibility: 'PUBLIC' });
    } catch (err) {
      toast.error(err.message || 'Failed to create workspace');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay">
          <motion.div 
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div 
            className="workspace-modal glass-strong"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
          >
            <div className="workspace-modal__header">
              <div className="workspace-modal__title-group">
                <div className="workspace-modal__icon">
                  <FiBriefcase />
                </div>
                <div>
                  <h2 className="workspace-modal__title">Create Workspace</h2>
                  <p className="workspace-modal__subtitle">Collaborate with your team in a dedicated space.</p>
                </div>
              </div>
              <button className="workspace-modal__close" onClick={onClose}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="workspace-modal__form">
              <div className="workspace-modal__field">
                <label className="workspace-modal__label">
                  <FiType /> Workspace Name
                </label>
                <input
                  type="text"
                  className="workspace-modal__input"
                  placeholder="e.g. Engineering Team, Marketing 2024"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="workspace-modal__field">
                <label className="workspace-modal__label">
                  <FiBriefcase /> Description (Optional)
                </label>
                <textarea
                  className="workspace-modal__input workspace-modal__input--textarea"
                  placeholder="What is this workspace about?"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="workspace-modal__field">
                <label className="workspace-modal__label">Visibility</label>
                <div className="workspace-modal__visibility-grid">
                  <div 
                    className={`visibility-option ${formData.visibility === 'PUBLIC' ? 'active' : ''}`}
                    onClick={() => setFormData({ ...formData, visibility: 'PUBLIC' })}
                  >
                    <FiGlobe className="visibility-option__icon" />
                    <div className="visibility-option__text">
                      <span className="visibility-option__title">Public</span>
                      <span className="visibility-option__desc">Anyone in the organization can join.</span>
                    </div>
                  </div>
                  <div 
                    className={`visibility-option ${formData.visibility === 'PRIVATE' ? 'active' : ''}`}
                    onClick={() => setFormData({ ...formData, visibility: 'PRIVATE' })}
                  >
                    <FiLock className="visibility-option__icon" />
                    <div className="visibility-option__text">
                      <span className="visibility-option__title">Private</span>
                      <span className="visibility-option__desc">Only invited members can access.</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="workspace-modal__footer">
                <button type="button" className="workspace-modal__btn workspace-modal__btn--cancel" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="workspace-modal__btn workspace-modal__btn--submit" disabled={loading}>
                  {loading ? (
                    <div className="spinner" />
                  ) : (
                    <>
                      <FiPlus /> Create Workspace
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
