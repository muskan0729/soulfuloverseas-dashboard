// import React from "react";

// const DashboardSkeleton = () => {
//   return (
//     <div className="w-full flex justify-center py-8 bg-[#FFF7EF] animate-pulse">
//       <div className="w-full max-w-[1140px] px-4 lg:px-6 space-y-8">

//         {/* ===== CARDS SECTION ===== */}
//         <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(230px,1fr))]">
//           {[...Array(4)].map((_, i) => (
//             <div
//               key={i}
//               className="h-44 rounded-xl bg-[#FFE8CC] shadow-md overflow-hidden"
//             >
//               {/* Header */}
//               <div className="flex items-center gap-4 px-5 py-4 bg-[#FFD6A6]">
//                 <div className="h-12 w-12 rounded-full bg-gray-300" />
//                 <div className="h-5 w-32 bg-gray-300 rounded" />
//               </div>

//               {/* Body */}
//               <div className="flex items-center justify-center h-full">
//                 <div className="h-6 w-24 bg-gray-300 rounded" />
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* ===== TOGGLE BUTTONS ===== */}
//         <div className="flex gap-3">
//           <div className="h-10 w-28 bg-gray-300 rounded-lg" />
//           <div className="h-10 w-40 bg-gray-300 rounded-lg" />
//         </div>

//         {/* ===== CHARTS SECTION ===== */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

//           {/* Left: Pie / Large Transactions */}
//           <div className="p-6 rounded-xl bg-[#FFEED9] shadow-md flex justify-center items-center">
//             <div className="h-64 w-64 bg-gray-300 rounded-full" />
//           </div>

//           {/* Right: Line Chart */}
//           <div className="lg:col-span-2 p-6 rounded-xl bg-[#FFEED9] shadow-md">
//             <div className="h-72 bg-gray-300 rounded" />
//           </div>
//         </div>

//         {/* ===== TABLE SECTION ===== */}
//         <div className="bg-[#FFEED9] rounded-xl shadow-md p-6 space-y-4">
//           <div className="h-6 w-40 bg-gray-300 rounded" />

//           {[...Array(6)].map((_, i) => (
//             <div
//               key={i}
//               className="grid grid-cols-7 gap-4 border-b border-gray-200 pb-3"
//             >
//               {[...Array(7)].map((__, j) => (
//                 <div key={j} className="h-4 bg-gray-300 rounded" />
//               ))}
//             </div>
//           ))}
//         </div>

//       </div>
//     </div>
//   );
// };

// export default DashboardSkeleton;


import React from "react";
import CardRowSkeleton from "./CardRowSkeleton";

const DashboardSkeleton = () => {
  return (
    <div className="w-full flex justify-center py-8 bg-[#FFF7EF] animate-pulse">
      <div className="w-full max-w-[1140px] px-4 lg:px-6 space-y-8">
{/* ===== CARDS SECTION ===== */}
<div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(230px,1fr))]">
  {[...Array(4)].map((_, i) => (
    <div
      key={i}
      className="h-44 rounded-xl bg-[#FFE8CC] shadow-md overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-4 px-5 py-4 bg-[#FFD6A6]">
        <div className="h-12 w-12 rounded-full bg-gray-300" />
        <div className="h-5 w-32 bg-gray-300 rounded" />
      </div>

      {/* Body - plain, no gaps */}
      <div className="h-[calc(100%-64px)] bg-gray-300 rounded" />
    </div>
  ))}
</div>


        {/* ===== TOGGLE BUTTONS ===== */}
        <div className="flex gap-3">
          <div className="h-10 w-28 bg-gray-300 rounded-lg" />
          <div className="h-10 w-40 bg-gray-300 rounded-lg" />
        </div>

        {/* ===== CHARTS SECTION ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left: Pie / Large Transactions */}
          <div className="p-6 rounded-xl bg-[#FFEED9] shadow-md flex justify-center items-center">
            <div className="h-64 w-64 bg-gray-300 rounded-full" />
          </div>

          {/* Right: Line Chart */}
          <div className="lg:col-span-2 p-6 rounded-xl bg-[#FFEED9] shadow-md">
            <div className="h-72 bg-gray-300 rounded" />
          </div>
        </div>

        {/* ===== TABLE SECTION ===== */}
        <div className="space-y-4">
          {/* Table Header Skeleton */}
          <div className="h-6 w-40 bg-gray-300 rounded" />

          {/* Table Rows Skeleton using CardRowSkeleton */}
          {[...Array(6)].map((_, i) => (
            <CardRowSkeleton key={i} columnsCount={7} />
          ))}
        </div>

      </div>
    </div>
  );
};

export default DashboardSkeleton;

