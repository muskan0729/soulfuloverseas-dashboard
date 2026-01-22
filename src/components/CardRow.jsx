const MAX_COLUMNS = 4;

/* ---------- UTIL ---------- */
const chunkArray = (arr, size) => {
  const res = [];
  for (let i = 0; i < arr.length; i += size) {
    res.push(arr.slice(i, i + size));
  }
  return res;
};

/* ---------- DELETE COLUMN ---------- */
const DeleteColumn = ({ onDelete, row }) => (
  <div className="flex flex-col">
    <span className="text-xs font-semibold uppercase text-[#A65D2A] mb-1">
      Delete
    </span>
    <button
      onClick={() => onDelete(row.id)}
      className="text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition p-2 w-fit"
    >
      <i className="fa-solid fa-trash text-lg"></i>
    </button>
  </div>
);

/* ---------- CARD ROW ---------- */
const CardRow = ({ row, columns, onDelete, showDelete }) => {
  /* 1️⃣ Build final column list */
  const finalColumns = showDelete
    ? [...columns, { isDelete: true }]
    : [...columns];

  const totalColumns = finalColumns.length;

  /* 2️⃣ SINGLE ROW if total columns <= 5 */
  if (totalColumns <= 5) {
    return (
      <div className="bg-[#FFF7EF] border border-[#FFD6A6] rounded-xl shadow-sm p-4 mb-4 font-['Inter',sans-serif]">
        <div
          className="grid gap-4"
          style={{
            gridTemplateColumns: `repeat(${totalColumns}, minmax(0, 1fr))`,
          }}
        >
          {finalColumns.map((col, index) =>
            col.isDelete ? (
              <DeleteColumn
                key="delete"
                row={row}
                onDelete={onDelete}
              />
            ) : (
              <div key={index} className="flex flex-col">
                <span className="text-xs font-semibold text-[#A65D2A] uppercase tracking-wide mb-1">
                  {col.header}
                </span>
                <div className="text-sm text-[#5A3A2A] font-medium break-words">
                  {col.Cell
                    ? col.Cell({ value: row[col.accessor], row })
                    : row[col.accessor]}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  /* 3️⃣ MULTI ROW if total columns > 5 */
  const columnRows = chunkArray(finalColumns, MAX_COLUMNS);

  return (
    <div className="bg-[#FFF7EF] border border-[#FFD6A6] rounded-xl shadow-sm p-4 mb-4 font-['Inter',sans-serif]">
      {columnRows.map((rowCols, rowIndex) => (
        <div
          key={rowIndex}
          className="grid grid-cols-4 gap-4 mb-4 last:mb-0"
        >
          {rowCols.map((col, colIndex) =>
            col.isDelete ? (
              <DeleteColumn
                key="delete"
                row={row}
                onDelete={onDelete}
              />
            ) : (
              <div key={colIndex} className="flex flex-col">
                <span className="text-xs font-semibold text-[#A65D2A] uppercase tracking-wide mb-1">
                  {col.header}
                </span>
                <div className="text-sm text-[#5A3A2A] font-medium break-words">
                  {col.Cell
                    ? col.Cell({ value: row[col.accessor], row })
                    : row[col.accessor]}
                </div>
              </div>
            )
          )}
        </div>
      ))}
    </div>
  );
};

export default CardRow;
