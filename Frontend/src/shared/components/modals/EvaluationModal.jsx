"use client";

import React, { useState } from "react";
import { Check, Award } from "lucide-react";
import Button from "@/shared/components/common/Button";
import Input from "@/shared/components/common/Input";
import Modal from "@/shared/components/common/Modal";

const defaultCriteria = [
  {
    id: "functionality",
    name: "Functionality",
    maxScore: 30,
    description: "Does the project work as intended?",
  },
  {
    id: "codeQuality",
    name: "Code Quality",
    maxScore: 25,
    description: "Clean, maintainable, well-organized code?",
  },
  {
    id: "uiUx",
    name: "UI/UX",
    maxScore: 20,
    description: "User-friendly interface and good design?",
  },
  {
    id: "documentation",
    name: "Documentation",
    maxScore: 15,
    description: "Well-documented project?",
  },
  {
    id: "presentation",
    name: "Presentation",
    maxScore: 10,
    description: "Presentation quality and communication?",
  },
];

const EvaluationModal = ({
  isOpen,
  onClose,
  onSave,
  projectName,
  studentName,
  initialScores = {},
  initialFeedback = "",
}) => {
  const [scores, setScores] = useState(initialScores);
  const [feedback, setFeedback] = useState(initialFeedback);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const calculateTotal = () => {
    return Object.values(scores).reduce((sum, score) => sum + score, 0);
  };

  const calculateMaxScore = () => {
    return defaultCriteria.reduce(
      (sum, criteria) => sum + criteria.maxScore,
      0,
    );
  };

  const handleScoreChange = (criteriaId, value) => {
    const score = parseInt(value) || 0;
    const criteria = defaultCriteria.find((c) => c.id === criteriaId);
    if (criteria && score >= 0 && score <= criteria.maxScore) {
      setScores({ ...scores, [criteriaId]: score });
      if (errors[criteriaId]) {
        setErrors({ ...errors, [criteriaId]: "" });
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    defaultCriteria.forEach((criteria) => {
      const score = scores[criteria.id];
      if (score === undefined || score < 0 || score > criteria.maxScore) {
        newErrors[criteria.id] =
          `Score must be between 0 and ${criteria.maxScore}`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        scores,
        feedback,
        totalScore: calculateTotal(),
        maxScore: calculateMaxScore(),
      });
      onClose();
    } catch (error) {
      console.error("Error saving evaluation:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const getGradeClass = (totalScore, maxScore) => {
    const percentage = (totalScore / maxScore) * 100;
    if (percentage >= 90) return "text-green-600 bg-green-100";
    if (percentage >= 75) return "text-blue-600 bg-blue-100";
    if (percentage >= 60) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const getGradeLetter = (totalScore, maxScore) => {
    const percentage = (totalScore / maxScore) * 100;
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    return "D";
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Project Evaluation
            </h2>
            <p className="text-gray-600 mt-1">
              {projectName} - {studentName}
            </p>
          </div>
          {/* Total Score */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-gray-600 font-medium">Total Score</p>
              <p className="text-3xl font-bold text-gray-900">
                {calculateTotal()}{" "}
                <span className="text-lg text-gray-500">
                  / {calculateMaxScore()}
                </span>
              </p>
            </div>
            <div
              className={`p-3 rounded-xl font-bold text-2xl ${getGradeClass(calculateTotal(), calculateMaxScore())}`}
            >
              {getGradeLetter(calculateTotal(), calculateMaxScore())}
            </div>
          </div>
        </div>

        {/* Evaluation Criteria */}
        <div className="space-y-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Award size={20} className="text-blue-600" />
            Evaluation Criteria
          </h3>

          {defaultCriteria.map((criteria) => (
            <div
              key={criteria.id}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {criteria.name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {criteria.description}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    Max {criteria.maxScore}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <input
                    type="range"
                    min="0"
                    max={criteria.maxScore}
                    value={scores[criteria.id] || 0}
                    onChange={(e) =>
                      handleScoreChange(criteria.id, e.target.value)
                    }
                    className="w-full accent-blue-600"
                  />
                </div>
                <Input
                  type="number"
                  value={scores[criteria.id] || 0}
                  onChange={(e) =>
                    handleScoreChange(criteria.id, e.target.value)
                  }
                  min="0"
                  max={criteria.maxScore}
                  className="w-24 text-center"
                  error={errors[criteria.id]}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Feedback */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Feedback</h3>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={4}
            className="input-field w-full resize-y"
            placeholder="Provide detailed feedback to the student..."
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            isLoading={isSaving}
            leftIcon={<Check size={16} />}
          >
            {isSaving ? "Saving..." : "Save Evaluation"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default EvaluationModal;
