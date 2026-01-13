// import { useState } from "react";
// import { Header } from "./Header";
// import { Sidebar } from "./Sidebar";
// import { Outlet } from "react-router-dom";

// const Layout = () => {
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   return (
//     <div>
//       {/* Sidebar — visible fixed on desktop, overlay on mobile */}
//       <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

//       {/* Main Content */}
//       <div
//         className={`flex-1 flex flex-col min-h-screen transition-all duration-300 
//         ${sidebarOpen ? "md:ml-64" : "ml-0 md:ml-64"}`}
//       >
//         {/* Header */}
//         <div className="sticky top-0 z-20 bg-white">
//           <Header onMenuClick={() => setSidebarOpen(true)} />
//         </div>

//         {/* Main Body */}
//         {/* <main className="flex-1 px-6 py-6 fixed md:relative top-[80px] w-full  md:h-auto md:static md:overflow-y-visible overflow-y-auto overflow-x-hidden md:overflow-x-visible">
//           <div className="bg-white shadow-md rounded-lg w-full max-w-5xl  mx-auto">
//             <Outlet />
//           </div>
//         </main> */}
//         <main className="flex-1 px-6 py-6 overflow-y-auto overflow-x-hidden">
//   <div className="bg-white shadow-md rounded-lg w-full max-w-5xl mx-auto">
//     <Outlet />
//   </div>
// </main>

//       </div>
//     </div>
//   );
// };

// export default Layout;

import { useState } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { Outlet } from "react-router-dom";

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      {/* Right side (Header + Main) */}
      <div
        className={`
          flex flex-col min-h-screen transition-all duration-300
          md:ml-60
        `}
      >
        {/* Header (STICKY) */}
        <div className="sticky top-0 z-30 bg-white">
          <Header onMenuClick={() => setSidebarOpen(true)} />
        </div>

        {/* Main content (ONLY scroll here) */}
        <main className="flex-1 overflow-y-auto px-6 py-6">
          <div className="bg-white shadow-md rounded-lg w-full max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
