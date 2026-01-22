const MAX_COLUMNS = 4;

/* ---------- SKELETON BLOCK ---------- */
const SkeletonBlock = ({ width = "w-full", height = "h-4" }) => (
  <div
    className={`bg-[#F1E4D8] rounded animate-pulse ${width} ${height}`}
  />
);

/* ---------- CARD ROW SKELETON ---------- */
const CardRowSkeleton = ({
  columnsCount,
  showDelete = false,
}) => {
  const totalColumns = columnsCount + (showDelete ? 1 : 0);

  /* 🔹 SINGLE ROW (≤5) */
  if (totalColumns <= 5) {
    return (
      <div className="bg-[#FFF7EF] border border-[#FFD6A6] rounded-xl shadow-sm p-4 mb-4">
        <div
          className="grid gap-4"
          style={{
            gridTemplateColumns: `repeat(${totalColumns}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: totalColumns }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <SkeletonBlock width="w-1/2" height="h-3" />
              <SkeletonBlock />
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* 🔹 MULTI ROW (>5) */
  const rows = Math.ceil(totalColumns / MAX_COLUMNS);

  return (
    <div className="bg-[#FFF7EF] border border-[#FFD6A6] rounded-xl shadow-sm p-4 mb-4">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid grid-cols-4 gap-4 mb-4 last:mb-0"
        >
          {Array.from({ length: MAX_COLUMNS }).map((_, colIndex) => (
            <div key={colIndex} className="flex flex-col gap-2">
              <SkeletonBlock width="w-1/2" height="h-3" />
              <SkeletonBlock />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default CardRowSkeleton;
