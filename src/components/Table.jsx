import { useState, useMemo, useEffect, useRef } from "react";
import Button from "./Button";
import { ConfirmModal } from "./ConfirmModal";
import { usePost } from "../hooks/usePost";
import { useToast } from "../contexts/ToastContext";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { CustomSelect } from "./CustomSelect";
import CardRow from "./CardRow";
import CardRowSkeleton from "./CardRowSkeleton";


const Table = ({
  columns,
  data,
  showSearch = true,
  showPagination = true,
  showExport = true,
  showStatusFilter = true,
  showDeleteColumn = true,
  showDateFilter = true,
  showSelectUserFilter = false,
  endPoint = "",
  refreshTable,
  setData,
  statusList,
}) => {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [recordId, setRecordId] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [openExport, setOpenExport] = useState(false);
  const exportRef = useRef(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectData, setSelectData] = useState([]);
  const [selectedMerchant, setSelectedMerchant] = useState(null);

  useEffect(() => {
    const dataForSelect = Array.from(
      new Map(
        data?.map((item) => [
          item.user_id,
          { value: item.user_id, label: item.merchant_details },
        ])
      ).values()
    );
    setSelectData(dataForSelect);
  }, [data]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportRef.current && !exportRef.current.contains(event.target)) {
        setOpenExport(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleConfirmModal = (id) => {
    setRecordId(id);
    setShowConfirmModal(true);
  };

  const modifiedEndpoint =
    endPoint && recordId ? `${endPoint}/${recordId}` : null;
  const { execute: deleteRecord } = usePost(modifiedEndpoint || "");

  const handleDelete = async (e) => {
    e?.preventDefault();
    if (!recordId || !modifiedEndpoint) return;

    try {
      const res = await deleteRecord({});
      if (res) {
        toast.success("Record deleted successfully!");
        if (setData)
          setData((prev) => prev.filter((row) => row.id !== recordId));
        if (refreshTable) refreshTable();
        setShowConfirmModal(false);
        setRecordId(null);
      }
    } catch (err) {
      toast.error("Failed to delete record.");
    }
  };

  const filteredData = useMemo(() => {
    return data?.filter((row) => {
      const matchesSearch = Object.values(row).some((val) =>
        String(val).toLowerCase().includes(search.toLowerCase())
      );

      const matchesStatus =
        !statusFilter ||
        statusFilter === "all" ||
        String(row.status).toLowerCase() === statusFilter.toLowerCase();

      const rowDate = new Date(row.date?.split("-")[0]);
      const matchesDate =
        (!startDate || rowDate >= startDate) &&
        (!endDate || rowDate <= endDate);

      const matchesMerchant =
        !selectedMerchant || row.user_id === selectedMerchant.value;

      setCurrentPage(1);
      return matchesSearch && matchesStatus && matchesDate && matchesMerchant;
    });
  }, [search, statusFilter, startDate, endDate, selectedMerchant, data]);

  const totalSuccessAmount = useMemo(() => {
    if (!filteredData?.length) return 0;
    return filteredData
      .filter((row) => String(row.status).toLowerCase() === "success")
      .reduce(
        (sum, row) => sum + (isNaN(row.numericAmount) ? 0 : row.numericAmount),
        0
      );
  }, [filteredData]);

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const years = Array.from({ length: 20 }, (_, i) => 2020 + i);
  const isLoading = !data;


  const customHeader = ({ date, changeMonth, changeYear }) => (
    <div className="flex justify-between items-center px-2 py-1 bg-gradient-to-r from-[#FFC892] to-[#FECE9D] rounded-t-lg">
      <select
        value={months[date.getMonth()]}
        onChange={(e) => changeMonth(months.indexOf(e.target.value))}
        className="bg-white text-[#5A3A2A] rounded px-2 py-1 border border-[#FFD6A6]"
      >
        {months.map((month) => (
          <option key={month}>{month}</option>
        ))}
      </select>

      <select
        value={date.getFullYear()}
        onChange={(e) => changeYear(Number(e.target.value))}
        className="bg-white text-[#5A3A2A] rounded px-2 py-1 border border-[#FFD6A6]"
      >
        {years.map((year) => (
          <option key={year}>{year}</option>
        ))}
      </select>
    </div>
  );
  // ---------------- CSV EXPORT ----------------
  // const exportCSV = () => {
  //   if (!filteredData || filteredData.length === 0) {
  //     toast.error("No data available to export.");
  //     return;
  //   }

  //   // Extract headers from table columns
  //   const headers = columns.map((col) => col.header);

  //   // Map rows to CSV values
  //   const rows = filteredData.map((row) =>
  //     columns.map((col) => {
  //       let value = row[col.accessor];

  //       // If it's the React element for status, replace with plain text
  //       if (col.accessor === "showstatus" && row.status) {
  //         value = row.status.charAt(0).toUpperCase() + row.status.slice(1);
  //       }

  //       if (value === null || value === undefined) return "";
  //       return `"${String(value).replace(/"/g, '""')}"`;
  //     })
  //   );

  //   console.log(filteredData);

  //   // Convert to CSV format
  //   const csvContent = [
  //     headers.join(","),
  //     ...rows.map((r) => r.join(",")),
  //   ].join("\n");
  //   console.log("csvContent: " + csvContent);
  //   // Create a downloadable CSV file
  //   const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  //   console.log("blob: " + blob);
  //   const url = URL.createObjectURL(blob);
  //   console.log("url: " + blob);
  //   const link = document.createElement("a");
  //   console.log("link: " + link);
  //   link.href = url;
  //   console.log("link href: " + link.href);
  //   link.setAttribute(
  //     "download",
  //     `export_${new Date().toISOString().slice(0, 10)}.csv`
  //   );
  //   console.log("link download: " + link.download);

  //   document.body.appendChild(link);
  //   console.log("appended link to body");
  //   link.click();
  //   console.log("clicked link");
  //   document.body.removeChild(link);
  //   console.log("removed link from body");
  //   toast.success("CSV exported successfully!");
  // };

const extractText = (element) => {
  if (element === null || element === undefined) return "";

  if (typeof element === "string" || typeof element === "number") {
    return String(element);
  }

  if (Array.isArray(element)) {
    return element.map(extractText).join(" | ");
  }

  // Detect React Elements: react elements have $$typeof symbol
  if (typeof element === "object" && element.$$typeof) {
    return extractText(element.props?.children);
  }

  // Generic object -> flatten values
  if (typeof element === "object") {
    return Object.values(element).map(extractText).join(" | ");
  }

  return String(element);
};

// Flatten plain objects only — ignores React elements & circulars
const flattenObject = (obj, prefix = "", seen = new WeakSet()) => {
  const result = {};

  if (obj === null || typeof obj !== "object") return result;

  if (seen.has(obj)) return result; // prevent circular recursion
  seen.add(obj);

  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;

    const value = obj[key];
    const newKey = prefix ? `${prefix}.${key}` : key;

    // Ignore React elements: treat them as text
    if (value?.$$typeof) {
      result[newKey] = extractText(value);
      continue;
    }

    // If value is plain object → recurse
    if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, newKey, seen));
      continue;
    }

    // Arrays → map to text
    if (Array.isArray(value)) {
      result[newKey] = value.map(extractText).join(" | ");
      continue;
    }

    // Primitives
    result[newKey] = extractText(value);
  }

  return result;
};

// Escape CSV values safely
const escapeCSVValue = (val) => {
  if (val === null || val === undefined) return "";
  let str = String(val);
  if (str.includes('"')) str = str.replace(/"/g, '""');
  if (str.includes(",") || str.includes("\n") || str.includes('"')) str = `"${str}"`;
  return str;
};

// Normalize row (you can keep your custom logic)
const normalizeRow = (row) => flattenObject(row);

// Export CSV
const exportCSV = () => {
  if (!filteredData.length) return;

  const normalizedRows = filteredData.map(normalizeRow);
  const headers = Array.from(new Set(normalizedRows.flatMap(row => Object.keys(row))));

  const csvRows = normalizedRows.map(row =>
    headers.map(header => escapeCSVValue(row[header])).join(",")
  );

  const csvContent = "data:text/csv;charset=utf-8," +
    [headers.join(","), ...csvRows].join("\n");

  const link = document.createElement("a");
  link.href = encodeURI(csvContent);
  link.download = "table_export.csv";
  link.click();
};

  return (
    <div className="w-full">
      {/* FILTER BAR */}
      {(showSearch ||
        showStatusFilter ||
        showExport ||
        showDateFilter ||
        showSelectUserFilter) && (
          <div className="w-full bg-[#FFF7EF] shadow-md border border-[#FFD6A6] rounded-xl p-4 mb-4">
            {/* TOP FLEX ROW */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 w-full">
              <div className="flex flex-wrap items-center gap-4 lg:max-w-[65%]">
                {showSearch && (
                  <div className="relative w-56">
                    <i className="fa-solid fa-magnifying-glass absolute left-3 top-2.5 text-gray-400"></i>
                    <input
                      type="text"
                      placeholder="Search..."
                      className="w-full pl-10 pr-3 py-2 rounded-lg border border-[#FFD6A6] shadow-sm focus:ring-2 focus:ring-[#FFC892] focus:bg-[#FFF1E0] outline-none"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                )}

                {showSelectUserFilter && (
                  <div className="w-56">
                    <CustomSelect
                      options={selectData}
                      placeholder="Select Merchant"
                      value={selectedMerchant}
                      onChange={(option) => setSelectedMerchant(option)}
                    />
                  </div>
                )}

                {showDateFilter && (
                  <div className="flex items-center gap-2">
                    <DatePicker
                      selected={startDate}
                      onChange={(date) => setStartDate(date)}
                      selectsStart
                      startDate={startDate}
                      endDate={endDate}
                      placeholderText="Start Date"
                      className="border border-[#FFD6A6] rounded-lg px-3 py-2 shadow-sm w-40"
                    />

                    <span className="text-[#A65D2A] font-medium">→</span>

                    <DatePicker
                      selected={endDate}
                      onChange={(date) => setEndDate(date)}
                      selectsEnd
                      startDate={startDate}
                      endDate={endDate}
                      minDate={startDate}
                      placeholderText="End Date"
                      className="border border-[#FFD6A6] rounded-lg px-3 py-2 shadow-sm w-40"
                    />
                  </div>
                )}

                {showStatusFilter && (
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-[#FFD6A6]  bg-white rounded-lg px-3 py-2 shadow-sm font-medium"
                  >
                    <option value="all">All</option>
                    {statusList?.map((item, index) => (
                      <option key={index} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* RIGHT BUTTONS */}
              <div className="flex items-center gap-3 ml-auto">
                {showExport && (
                  <div className="relative">
                    <button
                      onClick={() => setOpenExport(!openExport)}
                      className="bg-gradient-to-r from-[#FFC892] to-[#FECE9D] text-[#5A3A2A] px-4 py-2 rounded-lg shadow-md hover:from-[#FFD6A6] hover:to-[#FFF1E0] transition flex items-center gap-2 min-w-[110px] h-[42px] justify-center"
                    >
                      <i className="fa-solid fa-download"></i> Export
                    </button>
                    {openExport && (
                      <div className="absolute right-0 mt-2 bg-white border border-[#FFD6A6] rounded-lg shadow-lg p-2 w-40 z-50">
                        <button
                          onClick={exportCSV}
                          className="w-full text-left px-3 py-2 hover:bg-[#FFF1E0] rounded-md"
                        >
                          CSV
                        </button>
                        {/* <button
                        onClick={exportJSON}
                        className="w-full text-left px-3 py-2 hover:bg-[#FFF1E0] rounded-md"
                      >
                        JSON
                      </button> */}
                        {/* <button
                        onClick={exportTXT}
                        className="w-full text-left px-3 py-2 hover:bg-[#FFF1E0] rounded-md"
                      >
                        TEXT
                      </button> */}
                        {/* <button
                        onClick={exportSQL}
                        className="w-full text-left px-3 py-2 hover:bg-[#FFF1E0] rounded-md"
                      >
                        SQL
                      </button> */}
                      </div>
                    )}
                  </div>
                )}

                <Button
                  className="bg-[#b58351] hover:bg-[#FECE9D] text-white px-4 py-2 rounded-lg shadow-md transition min-w-[110px] h-[42px] flex items-center justify-center"
                  onClick={() => {
                    setStartDate(null);
                    setEndDate(null);
                    setStatusFilter("all");
                    setSearch("");
                    setSelectedMerchant(null);
                  }}
                >
                  Clear All
                </Button>
              </div>
            </div>

            {/* TOTAL SUCCESSFUL */}
            <div className="flex justify-end w-full mt-2">
              {showSelectUserFilter && (
                <div className="flex items-center gap-2 text-sm md:text-base font-semibold text-[#5A3A2A] bg-[#FFF1E0] px-3 py-2 rounded-lg shadow-sm">
                  <i className="fa-solid fa-circle-check text-[#A65D2A]"></i>
                  <span>Total Successful: ₹{totalSuccessAmount.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>
        )}



      <div className="w-full overflow-x-hidden">
  {isLoading ? (
    Array.from({ length: entriesPerPage }).map((_, i) => (
      <CardRowSkeleton
        key={i}
        columnsCount={columns.length}
        showDelete={showDeleteColumn}
      />
    ))
  ) : filteredData.length > 0 ? (
    filteredData
      .slice(
        (currentPage - 1) * entriesPerPage,
        currentPage * entriesPerPage
      )
      .map((row) => (
        <CardRow
          key={row.id}
          row={row}
          columns={columns}
          showDelete={showDeleteColumn}
          onDelete={handleConfirmModal}
        />
      ))
  ) : (
    <div className="text-center text-[#5A3A2A] py-6 font-medium bg-[#FFF7EF] border border-[#FFD6A6] rounded-lg">
      No data found
    </div>
  )}
</div>


      {/* PAGINATION */}
      {showPagination && filteredData.length > 0 && (
        <div className="flex flex-col md:flex-row justify-between items-center mt-4 bg-[#FFF7EF] border border-[#FFD6A6] rounded-lg p-3 shadow-sm">
          {/* Left: Entries per page */}
          <div className="flex items-center gap-2">
            <span className="text-[#5A3A2A] text-sm font-medium">Show</span>

            <select
              className="border border-[#FFD6A6] bg-white rounded px-2 py-1"
              value={entriesPerPage}
              onChange={(e) => {
                setEntriesPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              {[5, 10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>

            <span className="text-[#5A3A2A] text-sm font-medium">entries</span>
          </div>

          {/* Right: Page navigation */}
          <div className="flex items-center gap-3 mt-3 md:mt-0">
            <button
              onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
              className={`px-3 py-1 rounded-lg border border-[#FFD6A6] shadow-sm ${currentPage === 1
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-white hover:bg-[#FFF1E0] text-[#5A3A2A]"
                }`}
              disabled={currentPage === 1}
            >
              Prev
            </button>

            <span className="text-[#5A3A2A] text-sm font-semibold">
              Page {currentPage} of{" "}
              {Math.ceil(filteredData.length / entriesPerPage)}
            </span>

            <button
              onClick={() =>
                currentPage < Math.ceil(filteredData.length / entriesPerPage) &&
                setCurrentPage(currentPage + 1)
              }
              className={`px-3 py-1 rounded-lg border border-[#FFD6A6] shadow-sm ${currentPage >= Math.ceil(filteredData.length / entriesPerPage)
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-white hover:bg-[#FFF1E0] text-[#5A3A2A]"
                }`}
              disabled={
                currentPage >= Math.ceil(filteredData.length / entriesPerPage)
              }
            >
              Next
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        showConfirmModal={showConfirmModal}
        handleConfirmModal={() => setShowConfirmModal(false)}
        action={handleDelete}
        heading="Confirm Delete"
        body="Are you sure you want to delete this record?"
      />

    </div>
  );
};

export default Table;
