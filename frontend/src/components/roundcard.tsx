import React from "react";

type Round = {
  id: string;
  title: string;
  description: string;
  time: string;
  createdAt?: string;
};

type Props = {
  round: Round;
  onView?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void; // ✅ added
};

const RoundCard: React.FC<Props> = ({ round, onView, onEdit, onDelete }) => {
  // ✂️ get first 10 words
  const shortDescription = round.description?.split(" ").slice(0, 10).join(" ");

  return (
    <div className="p-5 border rounded-xl shadow-sm hover:shadow-md transition bg-white">
      {/* Title */}
      <h2 className="text-lg font-semibold mb-1">
        {round.title || "Unnamed Round"}
      </h2>

      {/* Created At */}
      {round.createdAt && (
        <p className="text-sm text-gray-500 mb-2">
          {new Date(round.createdAt).toLocaleString()}
        </p>
      )}

      {/* Time */}
      <p className="text-sm text-blue-600 font-medium mb-2">⏱ {round.time}</p>

      {/* Description */}
      <p className="text-sm text-gray-700 mb-4">
        {shortDescription}
        {round.description.split(" ").length > 10 && "..."}
      </p>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => onView?.(round.id)}
          className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          View
        </button>

        <button
          onClick={() => onEdit?.(round.id)}
          className="px-4 py-1.5 text-sm border rounded hover:bg-gray-100"
        >
          Edit
        </button>

        {/* ✅ DELETE BUTTON */}
        <button
          onClick={() => onDelete?.(round.id)}
          className="px-4 py-1.5 text-sm bg-red-600 text-white rounded hover:bg-red-700"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default RoundCard;
