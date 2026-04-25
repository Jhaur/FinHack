// Shared utility functions

export const formatPrice = (price) => `RM ${price.toFixed(2)}`;

export const generatePlaceholderColor = (id) => {
  const colors = [
    "from-violet-400 to-purple-500",
    "from-blue-400 to-cyan-500",
    "from-emerald-400 to-teal-500",
    "from-orange-400 to-red-500",
    "from-pink-400 to-rose-500",
    "from-indigo-400 to-blue-500",
    "from-amber-400 to-yellow-500",
    "from-lime-400 to-green-500",
    "from-sky-400 to-blue-500",
    "from-fuchsia-400 to-pink-500",
  ];
  return colors[id % colors.length];
};
