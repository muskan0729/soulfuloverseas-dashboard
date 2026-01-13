// const CardRow = ({ row, columns, onDelete, showDelete }) => {
//   return (
//     <div className="w-full bg-[#FFF7EF] border border-[#FFD6A6] rounded-xl shadow-sm p-4 mb-4">
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         {columns.map((col, index) => (
//           <div key={index} className="flex flex-col">
//             <span className="text-xs font-semibold text-[#A65D2A] uppercase">
//               {col.header}
//             </span>

//             <span className="text-sm text-[#5A3A2A] font-medium break-all">
//               {col.Cell
//                 ? col.Cell({ value: row[col.accessor], row })
//                 : row[col.accessor]}
//             </span>
//           </div>
//         ))}

//         {showDelete && (
//           <div className="flex items-center gap-2">
//             <span className="text-xs font-semibold uppercase text-[#A65D2A]">
//               Delete
//             </span>

//             <button
//               onClick={() => onDelete(row.id)}
//               className="text-red-600 hover:text-red-800 text-xl"
//             >
//               <i className="fa-solid fa-trash"></i>
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default CardRow;

// Dynamically create a CSS grid with equal-width columns
// CardRow.js


const MAX_COLUMNS = 4;

const chunkArray = (arr, size) => {
  const res = [];
  for (let i = 0; i < arr.length; i += size) {
    res.push(arr.slice(i, i + size));
  }
  return res;
};

const CardRow = ({ row, columns, onDelete, showDelete }) => {
  const deleteCol = showDelete ? { header: "Delete", isDelete: true } : null;
  const allColumns = [...columns];

  const totalCols = allColumns.length + (deleteCol ? 1 : 0);

  let columnChunks;

  if (totalCols <= 5) {
    // <=5 columns → everything in one row
    columnChunks = [deleteCol ? [...allColumns, deleteCol] : allColumns];
  } else {
    // >5 columns → split normal columns
    const normalChunks = chunkArray(allColumns, MAX_COLUMNS);

    // Put Delete column in its own "slot" in the last row
    if (deleteCol) {
      const lastChunk = normalChunks[normalChunks.length - 1];
      lastChunk.push(deleteCol);
    }

    columnChunks = normalChunks;
  }

  return (
    <div className="bg-[#FFF7EF] border border-[#FFD6A6] rounded-xl shadow-sm p-4 mb-4 font-['Inter',sans-serif] space-y-6">
      {columnChunks.map((chunk, rowIndex) => {
        // Determine grid template: normal columns = 1fr, Delete = auto
        const gridTemplate = chunk.map(col => (col?.isDelete ? "auto" : "1fr")).join(" ");

        return (
          <div
            key={rowIndex}
            className="grid gap-x-4 gap-y-4"
            style={{ gridTemplateColumns: gridTemplate }}
          >
            {chunk.map((col, index) => {
              if (col.isDelete) {
                return (
                  <div
                    key="delete"
                    className="flex flex-col items-center justify-center text-center"
                  >
                    <span className="text-xs font-semibold uppercase text-[#A65D2A] mb-1">
                      Delete
                    </span>
                    <button
                      onClick={() => onDelete(row.id)}
                      className="text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition p-1"
                      aria-label="Delete"
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                );
              }

              return (
                <div key={index} className="flex flex-col w-full min-w-0 px-2">
                  <span className="text-xs font-semibold text-[#A65D2A] uppercase tracking-wide mb-1">
                    {col.header}
                  </span>
                  <div className="text-sm text-[#5A3A2A] font-medium break-words whitespace-normal">
                    {col.Cell
                      ? col.Cell({ value: row[col.accessor], row })
                      : row[col.accessor]}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export default CardRow;












