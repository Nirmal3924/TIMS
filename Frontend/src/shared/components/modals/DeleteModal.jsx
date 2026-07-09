"use client";

import React from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import Button from "@/shared/components/common/Button";
import Modal from "@/shared/components/common/Modal";

const DeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete Item",
  description = "Are you sure you want to delete this item? This action cannot be undone.",
  itemName,
  isDeleting = false,
}) => {
  const handleConfirm = async () => {
    await onConfirm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6">
        {/* Warning Icon */}
        <div className="flex items-start gap-4 mb-6">
          <div className="p-4 bg-red-100 rounded-full flex-shrink-0">
            <AlertTriangle size={28} className="text-red-600" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
            <p className="text-gray-600 leading-relaxed">
              {itemName
                ? `Are you sure you want to delete "${itemName}"? This action cannot be undone and will permanently remove the item from our system.`
                : description}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
          <Button variant="secondary" onClick={onClose} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            isLoading={isDeleting}
            leftIcon={<Trash2 size={16} />}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteModal;
