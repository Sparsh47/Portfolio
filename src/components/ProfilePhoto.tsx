import Image from "next/image";

const ProfilePhoto = () => {
  return (
    <div className="relative w-full h-auto md:w-[300px] md:h-[300px] lg:w-[400px] lg:h-[400px]">
      {/* Background pulse glow */}
      <div className="absolute inset-0 rounded-full bg-accent/5 blur-3xl animate-[pulseGlow_4s_ease-in-out_infinite]" />

      <svg
        viewBox="0 0 200 200"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-full h-full stroke-accent"
      >
        <defs>
          <clipPath id="circleClip">
            <circle cx="100" cy="100" r="90" />
          </clipPath>
        </defs>

        {/* Outer orbit ring 3 (new — wide dashes, slow reverse) */}
        <circle
          cx="100"
          cy="100"
          r="97"
          strokeWidth="0.6"
          fill="none"
          strokeDasharray="8,30"
          strokeLinecap="round"
          opacity="0.25"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="360 100 100"
            to="0 100 100"
            dur="35s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Orbit ring 1 */}
        <circle
          cx="100"
          cy="100"
          r="90"
          strokeWidth="1.6"
          fill="none"
          strokeDasharray="2,40"
          strokeLinecap="round"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 100 100"
            to="360 100 100"
            dur="20s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Orbit ring 2 */}
        <circle
          cx="100"
          cy="100"
          r="90"
          strokeWidth="1.6"
          fill="none"
          strokeDasharray="20,60"
          strokeLinecap="round"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 100 100"
            to="360 100 100"
            dur="25s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Profile image */}
        <foreignObject
          x="10"
          y="10"
          width="180"
          height="180"
          clipPath="url(#circleClip)"
        >
          <div className="w-full h-full">
            <Image
              src="/profile.jpeg"
              alt="Profile"
              width={1000}
              height={1000}
              className="w-full h-full rounded-full p-1 object-cover"
            />
          </div>
        </foreignObject>
      </svg>
    </div>
  );
};

export default ProfilePhoto;
