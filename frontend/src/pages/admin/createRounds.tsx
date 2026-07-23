import React, { useState } from 'react';
import axios from 'axios';
import { useForm, useFieldArray } from 'react-hook-form';
import { base_url } from '../../lib';
import { useNavigate, useParams } from 'react-router-dom';

import 'monaco-python';
import CodeEditor from '../../components/editorComponent';

type FormData = {
  title: string;
  description: string;
  time: string;
  sampleCodes: { title: string; code: string }[];
  tests: { input: string; output: string }[];
};
const languages = ['Javascript', 'Python', 'Java'];
const CreateRounds = () => {
  const { id } = useParams();
  const [step, setStep] = useState(1);
  const [images, setImages] = useState<File[]>([]);
  const [language, setLanguage] = useState<string>('javascript');
  const navigate = useNavigate();
  const [code, setCode] = useState('// write your code');

  const {
    register,
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      sampleCodes: [{ title: '', code: '' }],
      tests: Array.from({ length: 5 }, () => ({
        input: '',
        output: '',
      })),
    },
  });

  // 🔁 Field arrays
  const {
    fields: sampleFields,
    append: addSample,
    remove: removeSample,
  } = useFieldArray({
    control,
    name: 'sampleCodes',
  });

  const {
    fields: testFields,
    append: addTest,
    remove: removeTest,
  } = useFieldArray({
    control,
    name: 'tests',
  });

  // 🔄 Step navigation with validation
  const nextStep = async () => {
    let valid = false;

    if (step === 1) {
      valid = await trigger(['title', 'description', 'time']);
    } else if (step === 3) {
      valid = await trigger('sampleCodes');
    } else if (step === 4) {
      valid = await trigger('tests');
    } else {
      valid = true;
    }

    if (valid) setStep((s) => s + 1);
  };

  const prevStep = () => setStep((s) => s - 1);

  // 🚀 Submit
  const onSubmit = async (data: FormData) => {
    try {
      // Upload images in parallel
      data.sampleCodes[0].code = code;
      const uploadUrls = await Promise.all(
        images.map(async (image) => {
          const urlRes = await axios.post(
            `${base_url}/admin/getPresignedUrl`,
            {
              fileName: image.name,
              fileType: image.type,
            },
            {
              withCredentials: true,
            },
          );
          axios.put(urlRes.data.uploadUrl, image, {
            headers: {
              'Content-Type': image.type,
            },
          });
          return urlRes.data.fileUrl;
        }),
      );
      // Send clean JSON
      console.log('competion id ', id);
      await axios.post(
        `${base_url}/admin/createRound/${id}`,
        {
          title: data.title,
          description: data.description,
          time: data.time,
          sampleCodes: data.sampleCodes,
          tests: data.tests,
          pictures: uploadUrls,
        },
        {
          withCredentials: true,
        },
      );
      alert('Round created successfully!');
      navigate(`/admin/competitionDetails/${id}`);
    } catch (err) {
      console.error(err);
      alert('Error creating round');
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Create Round</h1>

          <p className="text-gray-500 mt-1">
            Create coding rounds, samples and test cases.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/dashboard')}
          className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 transition font-medium"
        >
          ← Go To Dashboard
        </button>
      </div>
      {/* 🔥 STEP PROGRESS BAR */}
      <div className="mb-8">
        <div className="flex items-center justify-between relative">
          {/* Progress line (background) */}
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 z-0" />

          {/* Progress fill */}
          <div
            className="absolute top-1/2 left-0 h-1 bg-blue-600 -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          />

          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="z-10 flex flex-col items-center">
              <div
                className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-all
          ${
            step >= s
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-400 border-gray-300'
          }`}
              >
                {s}
              </div>

              <span className="text-xs mt-2 text-gray-500">
                {s === 1 && 'Details'}
                {s === 2 && 'Images'}
                {s === 3 && 'Samples'}
                {s === 4 && 'Tests'}
              </span>
            </div>
          ))}
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <input
              {...register('title', { required: 'Title is required' })}
              placeholder="Title"
              className="w-full border p-3 rounded"
            />
            {errors.title && (
              <p className="text-red-500">{errors.title.message}</p>
            )}

            <textarea
              {...register('description', { required: 'Description required' })}
              placeholder="Description"
              className="w-full border p-3 rounded"
            />

            <input
              {...register('time', { required: 'Time required' })}
              placeholder="Time (e.g. 30 mins)"
              className="w-full border p-3 rounded"
            />

            <button
              type="button"
              onClick={nextStep}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Next
            </button>
          </div>
        )}

        {/* STEP 2 - IMAGE UPLOAD */}
        {step === 2 && (
          <div className="space-y-4">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => {
                if (e.target.files) {
                  setImages([...images, ...Array.from(e.target.files)]);
                }
              }}
              className="w-full border p-2 rounded"
            />

            {/* Preview */}
            <div className="grid grid-cols-3 gap-4">
              {images.map((img, index) => (
                <div key={index} className="relative">
                  <img
                    src={URL.createObjectURL(img)}
                    className="w-full h-24 object-cover rounded"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setImages(images.filter((_, i) => i !== index))
                    }
                    className="absolute top-1 right-1 bg-red-500 text-white px-2 rounded"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={prevStep}
                className="border px-4 py-2 rounded"
              >
                Back
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Next
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="underline text-gray-500"
              >
                Skip
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 - SAMPLE CODE */}
        {step === 3 && (
          <div className="space-y-6">
            {sampleFields.map((field, index) => (
              <div
                key={field.id}
                className="border bg-white p-6 rounded-2xl relative shadow-sm"
              >
                {sampleFields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSample(index)}
                    className="absolute top-4 right-4 text-red-500 text-lg"
                  >
                    ✕
                  </button>
                )}

                {/* TITLE */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sample Title
                  </label>

                  <input
                    {...register(`sampleCodes.${index}.title`, {
                      required: 'Required',
                    })}
                    placeholder="Enter sample title"
                    className="w-full border p-3 rounded-xl"
                  />
                </div>

                {/* LANGUAGE */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Choose Language
                  </label>

                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="border p-3 rounded-xl"
                  >
                    {languages.map((language) => (
                      <option key={language} value={language.toLowerCase()}>
                        {language}
                      </option>
                    ))}
                  </select>
                </div>

                {/* EDITOR */}
                <div className="overflow-hidden rounded-xl border">
                  <CodeEditor
                    value={code}
                    onChange={setCode}
                    language={language}
                    readOnly={false}
                    height="500px"
                  />
                </div>
              </div>
            ))}

            {/* ACTION BUTTONS */}
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => addSample({ title: '', code: '' })}
                className="bg-green-600 text-white px-5 py-3 rounded-xl hover:bg-green-700 transition"
              >
                Add Sample Code
              </button>

              <button
                type="button"
                onClick={prevStep}
                className="border px-5 py-3 rounded-xl hover:bg-gray-100 transition"
              >
                Back
              </button>

              <button
                type="button"
                onClick={nextStep}
                className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 transition"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* STEP 4 - TEST CASES */}
        {step === 4 && (
          <div className="space-y-4">
            {testFields.map((field, index) => (
              <div key={field.id} className="border p-4 rounded relative">
                {testFields.length > 5 && (
                  <button
                    type="button"
                    onClick={() => removeTest(index)}
                    className="absolute top-2 right-2 text-red-500"
                  >
                    ✕
                  </button>
                )}

                <input
                  {...register(`tests.${index}.input`, {
                    required: 'Required',
                  })}
                  placeholder={`Input ${index + 1}`}
                  className="w-full border p-2 rounded mb-2"
                />

                <input
                  {...register(`tests.${index}.output`, {
                    required: 'Required',
                  })}
                  placeholder={`Output ${index + 1}`}
                  className="w-full border p-2 rounded"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={() => addTest({ input: '', output: '' })}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Add Test Case
            </button>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={prevStep}
                className="border px-4 py-2 rounded"
              >
                Back
              </button>
              <button
                type="submit"
                className="bg-purple-600 text-white px-4 py-2 rounded"
              >
                Submit Round
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default CreateRounds;
