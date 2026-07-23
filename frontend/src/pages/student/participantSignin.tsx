import axios from "axios";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { base_url } from "../../lib";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
type FormData = {
  email: string;
  password: string;
};

const ParticipantSignIn: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    try {
      const res = await axios.post(`${base_url}/participant/signIn`, data, {
        withCredentials: true,
      });
      localStorage.setItem("token", res.data.jwt);
      alert("Login successful");

      navigate("/participant/dashboard");
    } catch (error: any) {
      alert(
        `Login failed because ${error?.response?.data?.msg || error.message}`,
      );
    }
  };

  const handleGoogleSignin = () => {
    console.log("Google signin clicked");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white shadow-lg rounded-lg p-8">
        <h2 className="text-2xl font-bold text-center mb-6">
          Participant Login
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email */}
          <div>
            <input
              type="email"
              placeholder="Email"
              {...register("email", { required: "Email is required" })}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />

            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              {...register("password", {
                required: "Password is required",
              })}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none pr-10"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? "🙈" : "👁"}
            </button>

            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>

          {/* Sign In Button */}
          <button
            disabled={isSubmitting}
            type="submit"
            className={`w-full p-3 rounded-lg font-semibold transition
              ${
                isSubmitting
                  ? "bg-gray-400 cursor-not-allowed opacity-70"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-grow border-t"></div>
          <span className="mx-4 text-gray-500 text-sm">OR</span>
          <div className="flex-grow border-t"></div>
        </div>

        {/* Google Sign In */}
        <GoogleLogin
          onSuccess={async (credentialResponse) => {
            try {
              const res = await axios.post(
                `${base_url}/participant/auth/google`,
                {
                  credential: credentialResponse.credential,
                },
                { withCredentials: true },
              );

              alert("Google login successful");
              navigate("/participant/dashboard");
            } catch (error) {
              alert("couldnt signin");
              console.log(error);
            }
          }}
          onError={() => {
            console.log("Google Login Failed");
          }}
        />

        {/* Register redirect */}
        <p className="text-center text-sm mt-6">
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/participant/signUp")}
            className="text-blue-600 cursor-pointer hover:underline"
          >
            Sign up
          </span>
        </p>
      </div>
    </div>
  );
};

export default ParticipantSignIn;
