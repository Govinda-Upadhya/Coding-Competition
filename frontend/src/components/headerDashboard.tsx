import React from "react";

type Props = {
  onProfileClick?: () => void;
  profileImage?: string;
  title?: string;
};

const DashboardHeader: React.FC<Props> = ({
  onProfileClick,
  profileImage,
  title = "Code Arena",
}) => {
  return (
    <header className="w-full h-16 px-6 flex items-center justify-between border-b bg-white">
      {/* LEFT: Logo */}
      <div className="flex items-center gap-2 cursor-pointer">
        <span className="text-xl font-bold text-indigo-600">{title}</span>
      </div>

      {/* RIGHT: Profile */}
      <div className="flex items-center">
        <button onClick={onProfileClick} className="focus:outline-none">
          <img
            src={profileImage || "https://i.pravatar.cc/40?img=3"}
            alt="profile"
            className="w-10 h-10 rounded-full object-cover border hover:scale-105 transition"
          />
        </button>
      </div>
    </header>
  );
};

export default DashboardHeader;
