"use client";

import ProjectUploadForm from "@/shared/components/forms/ProjectUploadForm";
import Modal from "@/shared/components/common/Modal";

const ProjectUploadModal = ({ isOpen, onClose, onSubmit }) => {
  const handleSubmit = async (data) => {
    if (onSubmit) {
      await onSubmit(data);
    }
    setTimeout(() => {
      onClose();
    }, 500);
  };

  const handleSuccess = () => {
    // Success handled in form, modal closes after delay
  };
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Project">
      <ProjectUploadForm
        onSubmit={handleSubmit}
        onSuccess={handleSuccess}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default ProjectUploadModal;
