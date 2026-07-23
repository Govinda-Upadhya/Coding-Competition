import React, { useEffect, useState } from "react";
import axios from "axios";
import { useForm, useFieldArray } from "react-hook-form";
import { base_url } from "../../lib";
import { useNavigate, useParams } from "react-router-dom";
import CodeEditor from "../../components/editorComponent";

type FormData = {
  title: string;
  description: string;
  time: string;
  sampleCodes: { title: string; code: string }[];
  tests: { input: string; output: string }[];
};

const EditRound = () => {
  const { competitionId, roundId } = useParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [images, setImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [language, setLanguage] = useState("javascript");

  // 🔥 KEY FIX: null initially (prevents Monaco bug)
  const [code, setCode] = useState<string | null>(null);

  const { register, control, handleSubmit, setValue, trigger } =
    useForm<FormData>();

  const { fields: sampleFields, replace: replaceSamples } = useFieldArray({
    control,
    name: "sampleCodes",
  });

  const { fields: testFields, replace: replaceTests } = useFieldArray({
    control,
    name: "tests",
  });

  // 🔥 FETCH DATA
  const fetchRound = async () => {
    try {
      const res = await axios.get(
        `${base_url}/admin/fetchRoundDetails/${roundId}`,
        { withCredentials: true },
      );

      const data = res.data.data;
      console.log(data);
      setValue("title", data.title);
      setValue("description", data.description);
      setValue("time", data.time);

      setImages(data.pictures || []);

      // ✅ ensure at least one sample exists
      const samples =
        data.sample?.length > 0
          ? data.sample
          : [{ title: "Sample 1", code: "// write code" }];

      replaceSamples(samples);

      // 🔥 set editor code AFTER samples
      setCode(samples[0].code);
      const tests =
        data.tests?.length > 0 ? data.tests : [{ input: "", output: "" }];

      replaceTests(tests);
      replaceTests(data.tests || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRound();
  }, [roundId]);

  // STEP NAV
  const nextStep = async () => {
    let valid = true;

    if (step === 1) {
      valid = await trigger(["title", "description", "time"]);
    }

    if (valid) setStep((s) => s + 1);
  };

  const prevStep = () => setStep((s) => s - 1);

  // 🚀 SUBMIT
  const onSubmit = async (data: FormData) => {
    try {
      // 🔥 attach latest code
      data.sampleCodes[0].code = code || "";

      const uploadedUrls = await Promise.all(
        newImages.map(async (image) => {
          const urlRes = await axios.post(
            `${base_url}/admin/getPresignedUrl`,
            {
              fileName: image.name,
              fileType: image.type,
            },
            { withCredentials: true },
          );

          await axios.put(urlRes.data.uploadUrl, image, {
            headers: { "Content-Type": image.type },
          });

          return urlRes.data.fileUrl;
        }),
      );

      const finalImages = [...images, ...uploadedUrls];
      const cleanedSampleCodes = data.sampleCodes.map((s) => ({
        title: s.title,
        code: s.code,
      }));
      await axios.put(
        `${base_url}/admin/${competitionId}/updateRoundDetails/${roundId}`,
        {
          title: data.title,
          description: data.description,
          time: data.time,
          sampleCodes: cleanedSampleCodes,
          tests: data.tests,
          pictures: finalImages,
        },
        { withCredentials: true },
      );

      alert("Round updated successfully!");
      navigate(`/admin/competitionDetails/${competitionId}`);
    } catch (err) {
      console.error(err);
      alert("Error updating round");
    }
  };

  // 🔥 IMPORTANT: wait until code is ready
  if (code === null) {
    return <div className="p-6">Loading editor...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Edit Round</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <input
              {...register("title", { required: true })}
              className="w-full border p-3 rounded"
              placeholder="Title"
            />

            <textarea
              {...register("description", { required: true })}
              className="w-full border p-3 rounded"
              placeholder="Description"
            />

            <input
              {...register("time", { required: true })}
              className="w-full border p-3 rounded"
              placeholder="Time"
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

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              {images.map((img, i) => (
                <div key={i} className="relative">
                  <img src={img} className="h-24 w-full object-cover rounded" />
                  <button
                    type="button"
                    onClick={() =>
                      setImages(images.filter((_, idx) => idx !== i))
                    }
                    className="absolute top-1 right-1 bg-red-500 text-white px-2 rounded"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <input
              type="file"
              multiple
              onChange={(e) => {
                if (e.target.files) {
                  setNewImages([...Array.from(e.target.files)]);
                }
              }}
            />

            <div className="flex gap-4">
              <button onClick={prevStep} type="button">
                Back
              </button>
              <button onClick={nextStep} type="button">
                Next
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-4">
            <input
              {...register(`sampleCodes.0.title`)}
              className="w-full border p-2"
              placeholder="Sample Title"
            />

            {/* 🔥 FORCE RERENDER */}
            <div className="h-[400px] border">
              <CodeEditor
                value={code}
                onChange={(val) => setCode(val || "")}
                language={language}
                readOnly={false}
              />
            </div>

            <div className="flex gap-4">
              <button onClick={prevStep}>Back</button>
              <button onClick={nextStep}>Next</button>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-4">
            {testFields.map((field, index) => (
              <div key={field.id}>
                <input
                  {...register(`tests.${index}.input`)}
                  className="w-full border p-2 mb-2"
                  placeholder={`Input ${index + 1}`}
                />
                <input
                  {...register(`tests.${index}.output`)}
                  className="w-full border p-2"
                  placeholder={`Output ${index + 1}`}
                />
              </div>
            ))}

            <div className="flex gap-4">
              <button onClick={prevStep}>Back</button>
              <button
                type="submit"
                className="bg-purple-600 text-white px-4 py-2 rounded"
              >
                Update Round
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default EditRound;
