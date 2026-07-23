import axios from "axios";
import React from "react";
import { useForm } from "react-hook-form";
import { base_url } from "../lib";

type CompetitionFormData = {
  title: string;
  type: "DSA" | "CP" | "DEV";
  startTime: string;
  endTime: string;
};

const CreateCompetition: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setError,
  } = useForm<CompetitionFormData>({
    defaultValues: {
      type: "DSA",
    },
  });

  const onSubmit = async (data: CompetitionFormData) => {
    try {
      const start = new Date(data.startTime);
      const end = new Date(data.endTime);

      if (start >= end) {
        setError("endTime", {
          message: "End time must be after start time",
        });
        return;
      }

      // ✅ Convert to ISO format (UTC)
      const payload = {
        ...data,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      };

      console.log("Sending to backend:", payload);

      const res = await axios.post(
        `${base_url}/admin/createCompetiton`,
        payload,
        { withCredentials: true },
      );

      reset();
      alert("Competition created 🚀");
    } catch (err) {
      console.error(err);
      alert("Something went wrong ❌");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white shadow-lg rounded-xl p-6">
      <h2 className="text-xl font-semibold mb-4">Create Competition</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Title */}
        <div>
          <input
            type="text"
            placeholder="Competition Title"
            {...register("title", { required: "Title is required" })}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
          )}
        </div>

        {/* Type */}
        <div>
          <select
            {...register("type")}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="DSA">DSA</option>
            <option value="CP">CP</option>
            <option value="DEV">DEV</option>
          </select>
        </div>

        {/* Start Time */}
        <div>
          <input
            type="datetime-local"
            {...register("startTime", {
              required: "Start time is required",
            })}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.startTime && (
            <p className="text-red-500 text-sm mt-1">
              {errors.startTime.message}
            </p>
          )}
        </div>

        {/* End Time */}
        <div>
          <input
            type="datetime-local"
            {...register("endTime", {
              required: "End time is required",
            })}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.endTime && (
            <p className="text-red-500 text-sm mt-1">
              {errors.endTime.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-2 rounded-lg text-white font-medium transition-all ${
            isSubmitting
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 active:scale-95"
          }`}
        >
          {isSubmitting ? "Creating..." : "Create Competition"}
        </button>
      </form>
    </div>
  );
};

export default CreateCompetition;
