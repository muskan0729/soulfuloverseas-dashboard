const CardRow = ({ row, columns, onDelete, showDelete }) => {
  return (
    <div className="w-full bg-[#FFF7EF] border border-[#FFD6A6] rounded-xl shadow-sm p-4 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {columns.map((col, index) => (
          <div key={index} className="flex flex-col">
            <span className="text-xs font-semibold text-[#A65D2A] uppercase">
              {col.header}
            </span>

            <span className="text-sm text-[#5A3A2A] font-medium break-all">
              {col.Cell
                ? col.Cell({ value: row[col.accessor], row })
                : row[col.accessor]}
            </span>
          </div>
        ))}

        {showDelete && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase text-[#A65D2A]">
              Delete
            </span>

            <button
              onClick={() => onDelete(row.id)}
              className="text-red-600 hover:text-red-800 text-xl"
            >
              <i className="fa-solid fa-trash"></i>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CardRow;
