import { useEffect, useMemo, useState } from "react";
import { PieChart } from "../components/PieChart";
import { LineChart } from "../components/LineChart";
import Table from "../components/Table";
import useAutoFetch from "../hooks/useAutoFetch";
import { MONTH_NAMES } from "../constants/Constants";
import DashboardSkeleton from "../components/DashboardSkeleton";

export const Dashboard = () => {
  const [role] = useState(atob(localStorage.getItem("role")) || "admin");

  const [transactionData, setTransactionData] = useState([]);
  const [largeTransactionData, setLargeTransactionData] = useState([]);
  const [initialLoad, setInitialLoad] = useState(true);
  const [showPie, setShowPie] = useState(true);

  const { data: cardData, loading: recordLoading } =
    useAutoFetch("/collection-record");
  const { data: tableData } = useAutoFetch(
    "/reportrecords-List?status=success"
  );
  const { data: cryptotableData } = useAutoFetch(
    "/crypto-reportrecords-list?status=success"
  );

  const initialDataOfTransactions = tableData?.data;
  const cryptoinitialDataOfTransactions = cryptotableData?.data;

  const processTableData = useMemo(() => {
    if (!initialDataOfTransactions) return [];
    return [...initialDataOfTransactions].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }, [initialDataOfTransactions]);

  const cryptoprocessTableData = useMemo(() => {
    if (!cryptoinitialDataOfTransactions) return [];
    return [...cryptoinitialDataOfTransactions].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }, [cryptoinitialDataOfTransactions]);

  const processLargeTransactionData = useMemo(() => {
    if (!initialDataOfTransactions) return [];
    return [...initialDataOfTransactions]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);
  }, [initialDataOfTransactions]);

  const cryptoprocessLargeTransactionData = useMemo(() => {
    if (!cryptoinitialDataOfTransactions) return [];
    return [...cryptoinitialDataOfTransactions]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);
  }, [cryptoinitialDataOfTransactions]);

  useEffect(() => {
    const tableSource =
      role === "crypto" ? cryptoprocessTableData : processTableData;
    const largeSource =
      role === "crypto"
        ? cryptoprocessLargeTransactionData
        : processLargeTransactionData;

    const formattedTableData = tableSource.map((item, index) => {
      const date = new Date(item.created_at);
      const formattedDate = `${date.getDate()} ${
        MONTH_NAMES[date.getMonth()]
      } ${date.getFullYear()}`;
      const formattedTime = date.toLocaleTimeString();

      return {
        sqno: index + 1,
        txnid: item.txnid,
        name: item.user.name,
        type: item.product,
        amount: item.amount,
        status: (
          <span className="px-2 py-1 rounded-full text-sm font-medium bg-[#FFEDCC] text-[#A65D2A]">
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </span>
        ),
        time: (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#5A3A2A]">
              {formattedDate}
            </span>
            <span className="text-sm text-[#A65D2A]">{formattedTime}</span>
          </div>
        ),
      };
    });
    setTransactionData(formattedTableData);

    const formattedLargeTransactionData = largeSource.map((item) => ({
      name: item.user.name,
      amount: item.amount,
    }));
    setLargeTransactionData(formattedLargeTransactionData);
  }, [
    role,
    processTableData,
    processLargeTransactionData,
    cryptoprocessTableData,
    cryptoprocessLargeTransactionData,
  ]);

  const transactioncolumn = [
    { header: "SQ No.", accessor: "sqno" },
    { header: "TXN Id", accessor: "txnid" },
    { header: "Name", accessor: "name" },
    { header: "Type", accessor: "type" },
    { header: "Amount", accessor: "amount" },
    { header: "Status", accessor: "status" },
    { header: "Date/Time", accessor: "time" },
  ];

  useEffect(() => {
    if (!recordLoading && cardData) setInitialLoad(false);
  }, [recordLoading, cardData]);

  const normalCards = [
    {
      title: "Total Payin",
      icon: "fa-wallet",
      values: [{ label: "Payin", value: cardData?.total_payin_amount ?? 0 }],
    },
    {
      title: "Today Payin",
      icon: "fa-arrow-trend-up",
      values: [{ label: "Payin", value: cardData?.today_payin ?? 0 }],
    },
    {
      title: "Total Payout",
      icon: "fa-wallet",
      values: [{ label: "Payout", value: cardData?.total_payout_amount ?? 0 }],
    },
    {
      title: "Today Payout",
      icon: "fa-arrow-trend-up",
      values: [{ label: "Payout", value: cardData?.today_payout ?? 0 }],
    },
  ];

  let cardsToShow = [];
  if (role === "admin") cardsToShow = [...normalCards];
  else cardsToShow = [...normalCards];

  return (
    <>
      {initialLoad ? (
        <DashboardSkeleton />
      ) : (
        <div className="w-full flex justify-center py-8 bg-[#FFF7EF]">
          <div className="w-full max-w-[1140px] px-4 lg:px-6">
            {/* Cards */}
            <div className="lg:col-span-2 grid grid-flow-col auto-cols-[230px] gap-4 overflow-x-auto text-sm pb-2">
              {cardsToShow.map((card, i) => (
                <div
                  key={i}
                  className="relative rounded-xl overflow-hidden bg-gradient-to-b from-[#FFD6A6] to-[#FFF1E0] shadow-md flex flex-col h-44 transition-all duration-300 hover:shadow-lg"
                >
                  {/* Card Header */}
                  <div className="flex items-center px-5 py-4 bg-gradient-to-r from-[#FFC892] to-[#FECE9D] text-[#5A3A2A] gap-4">
                    <div className="bg-white rounded-full p-3 shadow-sm">
                      <i
                        className={`fa-solid ${card.icon} text-[#E39E74] text-xl`}
                      ></i>
                    </div>
                    <h5 className="text-base font-semibold truncate">
                      {card.title}
                    </h5>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1">
                    <div className="flex-1 flex flex-col items-center justify-center p-4">
                      {/* <span className="text-[#362b21] text-sm font-medium tracking-wide">
                        {card.values[0].label}
                      </span> */}
                      <span className="text-lg font-bold text-[#5A3A2A]">
                        ₹ {card.values[0].value}
                      </span>
                    </div>
                    {/* <div className="w-[2px] bg-gradient-to-b from-[#FECE9D] via-transparent to-[#FFD700]"></div> */}
                    {/* <div className="flex-1 flex flex-col items-center justify-center p-4">
                      <span className="text-[#FFC892] text-sm font-medium tracking-wide">
                        {card.values[1].label}
                      </span>
                      <span className="text-base font-bold text-[#5A3A2A]">
                        ₹ {card.values[1].value}
                      </span>
                    </div> */}
                  </div>
                </div>
              ))}
            </div>
            {/* -------- CHARTS & LARGE TRANSACTIONS -------- */}
            <div className="flex justify-start mb-4 gap-2">
              <button
                onClick={() => setShowPie(true)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  showPie
                    ? "bg-[#FFC892] text-[#5A3A2A]"
                    : "bg-white border text-[#5A3A2A]"
                }`}
              >
                Pie Chart
              </button>

              <button
                onClick={() => setShowPie(false)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  !showPie
                    ? "bg-[#FFC892] text-[#5A3A2A]"
                    : "bg-white border text-[#5A3A2A]"
                }`}
              >
                Large Transactions
              </button>
            </div>
            {/* -------- DONUT/LINE CHART -------- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* LEFT SIDE → Flip between Pie Chart and Large Transactions */}
              <div className="flex justify-center items-start">
                <div className="w-full max-w-[380px] p-6 rounded-xl bg-[#FFF7EF] shadow-md">
                  {showPie ? (
                    <PieChart data={cardData?.transactionStatusCounts} />
                  ) : (
                    <div className="p-2">
                      <h5 className="text-xl font-bold mb-5 text-[#E39E74]">
                        {role === "crypto"
                          ? "Crypto Large Transactions"
                          : "Large Transactions"}
                      </h5>

                      <ul className="divide-y divide-[#FFD700]/30 max-h-[360px] overflow-y-auto">
                        {largeTransactionData.length > 0 ? (
                          largeTransactionData.map((item, index) => (
                            <li
                              key={index}
                              className="py-3 px-3 mb-2 rounded-xl bg-white/20 hover:bg-white/30 transition flex justify-between items-center shadow-sm"
                            >
                              <p className="text-sm font-medium text-[#5A3A2A] truncate">
                                {item.name}
                              </p>
                              <div className="text-base font-bold text-[#FFC892]">
                                ₹{item.amount}
                              </div>
                            </li>
                          ))
                        ) : (
                          <li className="py-3 px-3 rounded-xl bg-white/20 flex justify-between items-center">
                            <p className="text-sm font-medium text-[#5A3A2A] truncate">
                              No Transactions
                            </p>
                            <div className="text-base font-bold text-[#FFC892]">
                              ₹0
                            </div>
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT SIDE → Line Chart always visible */}
              <div className="lg:col-span-2 p-6 rounded-xl bg-[#FFF7EF] shadow-md">
                <LineChart
                  data={
                    cardData?.monthWiseStatusCounts?.length > 0
                      ? cardData.monthWiseStatusCounts
                      : [
                          { month: "Jan", count: 0 },
                          { month: "Feb", count: 0 },
                          { month: "Mar", count: 0 },
                          { month: "Apr", count: 0 },
                        ]
                  }
                  className="h-[260px]"
                />
              </div>
            </div>

            {/* -------- TABLE -------- */}
            <div className="mt-8 mb-4">
              <Table
                columns={transactioncolumn}
                data={transactionData}
                showSearch={false}
                showPagination={true}
                showExport={false}
                showStatusFilter={false}
                showDeleteColumn={false}
                showDateFilter={false}
                tableHeaderClassName="bg-[#FFD6A6] text-[#5A3A2A]"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
