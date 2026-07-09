"use client";

import useStudentStore from "@/store/studentStore";
import StudentRegistrationForm from "@/shared/components/forms/StudentRegistrationForm";
import Modal from "@/shared/components/common/Modal";

const AddStudentModal = ({ isOpen, onClose, onSubmit }) => {
  const addStudent = useStudentStore((state) => state.addStudent);

  // Handle form submit
  const handleSubmit = async (data) => {
    if (onSubmit) {
      await onSubmit(data);
      return;
    }

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Map data to store format
    addStudent({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      college: data.college,
      course: data.course,
      batch: data.batch,
    });

    // Close modal after success
    setTimeout(() => {
      onClose();
    }, 500);
  };

  // Handle success
  const handleSuccess = () => {
    // Success handled in form, modal closes after delay
  };
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Student">
      <StudentRegistrationForm
        onSubmit={handleSubmit}
        onSuccess={handleSuccess}
        onCancel={onClose}
      />
    </Modal>
  );
};

export default AddStudentModal;
