import FrogCharacter from "./FrogCharacter";
import {
  SunCloudIcon,
  PlantingIcon,
  SowingIcon,
  FishingIcon,
  ForagingIcon,
  CheckCircle,
  WaterDropIcon,
  PruneIcon,
  CartIcon,
} from "./Icons";

const bestFor = [
  { label: "Planting", icon: <PlantingIcon /> },
  { label: "Sowing", icon: <SowingIcon /> },
];

const maybeSkip = [
  { label: "Fishing", icon: <FishingIcon /> },
  { label: "Foraging", icon: <ForagingIcon /> },
];

const todaysCare = [
  { label: "Water yellow pear tomatoes", icon: <WaterDropIcon /> },
  { label: "Prune apricot tree", icon: <PruneIcon /> },
  { label: "Buy fertilizer", icon: <CartIcon /> },
];

export default function GreetingPage() {
  const now = new Date();
  const month = now.toLocaleString("en-US", { month: "short" });
  const day = now.getDate();

  return (
    <div className="min-h-screen bg-[#F5EFE0] flex items-center justify-center p-4">
      <div className="w-full max-w-sm mx-auto flex flex-col items-center">
        {/* Date */}
        <div className="text-center mb-2">
          <p className="text-sm text-[#A8A08C] tracking-widest uppercase font-medium">
            {month}
          </p>
          <p className="text-5xl font-bold text-[#3D3929]">{day}</p>
        </div>

        {/* Frog character */}
        <div className="my-2">
          <FrogCharacter />
        </div>

        {/* Lucky badge */}
        <div className="flex items-center gap-2 mb-5">
          <SunCloudIcon />
          <span className="text-lg font-semibold text-[#3D3929]">
            Super Lucky
          </span>
        </div>

        {/* Card */}
        <div className="w-full bg-white rounded-3xl shadow-sm p-5">
          {/* Best For / Maybe Skip row */}
          <div className="flex gap-4 mb-4">
            {/* Best For */}
            <div className="flex-1">
              <h3 className="text-xs font-semibold text-[#A8A08C] uppercase tracking-wide mb-2">
                Best For
              </h3>
              <div className="flex flex-col gap-2">
                {bestFor.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 bg-[#F0FAF0] rounded-xl px-3 py-2"
                  >
                    {item.icon}
                    <span className="text-sm font-medium text-[#2D6A2E]">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Maybe Skip */}
            <div className="flex-1">
              <h3 className="text-xs font-semibold text-[#A8A08C] uppercase tracking-wide mb-2">
                Maybe Skip
              </h3>
              <div className="flex flex-col gap-2">
                {maybeSkip.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 bg-[#F5F5F5] rounded-xl px-3 py-2"
                  >
                    {item.icon}
                    <span className="text-sm font-medium text-[#9CA3AF]">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Divider */}
          <hr className="border-[#F0EDE4] mb-4" />

          {/* Today's Care */}
          <div>
            <h3 className="text-xs font-semibold text-[#A8A08C] uppercase tracking-wide mb-3">
              Today's Care
            </h3>
            <div className="flex flex-col gap-3">
              {todaysCare.map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <CheckCircle />
                  <div className="flex items-center gap-2">
                    {item.icon}
                    <span className="text-sm text-[#3D3929]">{item.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Swipe to begin */}
          <div className="mt-6 text-center">
            <p className="text-xs text-[#C4BFA8] tracking-wide">
              Swipe to begin &rarr;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
