import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Table from "../components/Table";
import Toggle from "../components/Toggle";
import Button from "../components/Button";
import { SchemeModal } from "../components/SchemeModal";
import useAutoFetch from "../hooks/useAutoFetch";
import { usePut } from "../hooks/usePut";
import { MONTH_NAMES } from "../constants/Constants";
import { TableSkeleton } from "../components/TableSkeleton";
import { useGet } from "../hooks/useGet";
import { usePost } from "../hooks/usePost";
import { useToast } from "../contexts/ToastContext";

export const Member = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [merchantData, setMerchantData] = useState([]);
  const [initialLoad, setInitialLoad] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // KYC modal states
  const [selectedMerchant, setSelectedMerchant] = useState(null);
  const [kycModalVisible, setKycModalVisible] = useState(false);

  // API hooks
  const { executePut: updateSingle } = usePut("/update-user-statuses");
  const { executePut: updateAll } = usePut("/payin-payout-statuses");
  const { execute: updateCredential } = usePost("/update-credential");
  const { execute: getMerchantDetails } = usePost("/get-merchant-details");
  const { execute: verify } = usePost("/verify");


  const { data: dataOfMerchants, refetch: refetchOfMerchants, loading: merchantLoading } =
    useAutoFetch("/get-merchants", 20000);

  const { data: credentialsData } = useGet("/credentials");

  const initialDataOfMerchants = useMemo(() => dataOfMerchants?.data ?? [], [dataOfMerchants]);


  const BASE_URL = "http://127.0.0.1:8000/storage/";

  useEffect(() => {
    if (!merchantLoading && dataOfMerchants) setInitialLoad(false);
  }, [merchantLoading, dataOfMerchants]);

  const openKycModal = async (merchantId) => {
    try {
      const res = await getMerchantDetails({ user_id: merchantId });
      setSelectedMerchant(res.data);
      setKycModalVisible(true);
    } catch (err) {
      toast.error("Failed to fetch merchant details");
    }
  };

  // Approve KYC
  const handleApprove = async (userId) => {
    try {
      await verify({ user_id: userId, action: "approve" });
      toast.success("KYC Approved");

      // Update UI locally
      setMerchantData((prev) =>
        prev.map((item) =>
          item.id === userId ? { ...item, kyc_status: "approved" } : item
        )
      );
      setSelectedMerchant((prev) => ({ ...prev, kyc_status: "approved" }));
    } catch (err) {
      console.error(err);
      toast.error("Failed to approve KYC");
    }
  };

  const handleReject = async (userId) => {
    const reason = prompt("Reason for rejection:");
    if (!reason) return;
    try {
      await verify({ user_id: userId, action: "reject", reason });
      toast.error("KYC Rejected");

      // Update UI locally
      setMerchantData((prev) =>
        prev.map((item) =>
          item.id === userId ? { ...item, kyc_status: "rejected" } : item
        )
      );
      setSelectedMerchant((prev) => ({ ...prev, kyc_status: "rejected" }));
    } catch (err) {
      console.error(err);
      toast.error("Failed to reject KYC");
    }
  };
  const handleCredentialChange = async (merchantId, credentialId) => {
    try {
      await updateCredential({ id: merchantId, credentials_id: Number(credentialId) });
      toast.success("MID Updated Successfully!");
      refetchOfMerchants();
    } catch (err) {
      console.error(err);
      toast.error("Error updating MID");
    }
  };

  const handlePayinToggle = async (v, rowId, accountStatus) => {
    if (!accountStatus) return;
    try {
      await updateSingle({ user_id: rowId, payin_status: v });
    } catch (err) {
      console.log("Payin Toggle Failed:", err);
    }
  };

  const handlePayoutToggle = async (v, rowId, accountStatus) => {
    if (!accountStatus) return;
    try {
      await updateSingle({ user_id: rowId, payout_status: v });
    } catch (err) {
      console.log("Payout Toggle Failed:", err);
    }
  };

  const handleAccountToggle = async (v, rowId) => {
    try {
      await updateSingle({ user_id: rowId, payin_status: false, payout_status: false, account_status: v });
      refetchOfMerchants();
    } catch (err) {
      console.log("Account Toggle Failed:", err);
    }
  };

  const handleAllPayinToggle = async (v) => {
    try {
      const response = await updateAll({ payin_status: v ? 1 : 0 });
      if (response) setMerchantData((prev) => prev.map((item) => ({ ...item, payin: item.account ? v : false })));
    } catch (err) {
      console.log("All Payin Toggle Failed:", err);
    }
  };

  const handleAllPayoutToggle = async (v) => {
    try {
      const response = await updateAll({ payout_status: v ? 1 : 0 });
      if (response) setMerchantData((prev) => prev.map((item) => ({ ...item, payout: item.account ? v : false })));
    } catch (err) {
      console.log("All Payout Toggle Failed:", err);
    }
  };


  const getMissingKycFields = (merchant) => {
    if (!merchant) return [];
    const missing = [];

    if (!merchant.name) missing.push("Business Name");
    if (!merchant.email) missing.push("Email");
    if (!merchant.mobile_no) missing.push("Mobile");
    if (!merchant.company_type) missing.push("Company Type");
    if (!merchant.address) missing.push("Address");
    if (!merchant.bank_account_no) missing.push("Bank Account");
    if (!merchant.ifsc_code) missing.push("IFSC Code");
    if (!merchant.company_pan_no_doc) missing.push("PAN Document");
    if (!merchant.company_gst_no_doc) missing.push("GST Document");
    if (!merchant.cancel_cheque_doc) missing.push("Cancelled Cheque");
    if (!merchant.kycvideo) missing.push("KYC Video");

    // Directors
    if (!merchant.director_info || merchant.director_info.length === 0) {
      missing.push("Director Info");
    } else {
      merchant.director_info.forEach((d, idx) => {
        if (!d.director_name) missing.push(`Director ${idx + 1} Name`);
        if (!d.director_pan_no) missing.push(`Director ${idx + 1} PAN`);
        if (!d.director_aadhar_no) missing.push(`Director ${idx + 1} Aadhar`);
      });
    }

    return missing;
  };


  // Only compute missingFields if selectedMerchant is not null
  const missingFields = selectedMerchant ? getMissingKycFields(selectedMerchant) : [];

  // const isKycIncomplete = (merchant) => {
  //   if (
  //     !merchant.name ||
  //     !merchant.email ||
  //     !merchant.mobile_no ||
  //     !merchant.company_type ||
  //     !merchant.address ||
  //     !merchant.bank_account_no ||
  //     !merchant.ifsc_code ||
  //     !merchant.company_pan_no_doc ||
  //     !merchant.company_gst_no_doc ||
  //     !merchant.cancel_cheque_doc ||
  //     !merchant.kycvideo // <-- check video
  //   ) {
  //     return true;
  //   }

  //   // Also check directors
  //   if (!merchant.director_info || merchant.director_info.length === 0) return true;

  //   return false;
  // };



  // Format merchant data for table
  useEffect(() => {
    if (!initialDataOfMerchants || !credentialsData) return;

    const credentialsList = Array.isArray(credentialsData) ? credentialsData : credentialsData.data || [];

    const formattedMerchantData = initialDataOfMerchants.map((item, index) => {
      const payinBank =
        item.payin_at_onboard === "Airpay" ? (
          <div className="flex items-center space-x-2">
            <span className="font-medium text-gray-700">Airpay</span>
            <select
              value={item.credentials_id || ""}
              onChange={(e) => handleCredentialChange(item.id, e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-sky-400 focus:outline-none"
            >
              <option value="">Select MID</option>
              {credentialsList.map((cred) => (
                <option key={cred.id} value={cred.id}>{cred.name}</option>
              ))}
            </select>
          </div>
        ) : item.payin_at_onboard;

      const kyc_status = item.kyc_approved
        ? "approved"
        : item.kyc_rejected
          ? "rejected"
          : "pending";

      return {
        sqno: index + 1,
        id: item.id,
        name: (
          <span
            className="text-[#ac7069] cursor-pointer"
            onClick={() => {
              localStorage.setItem("merchantId", item.id);
              navigate(`/MerchantDetails/${item.id}`);
            }}
          >
            {item.name}
          </span>
        ),
        payin_bank: payinBank,
        payin: item.payin_status,
        payout: item.payout_status,
        payincharge: Number(item.total_charge?.UPI || 0).toFixed(2),
        payoutcharge: Number(item.total_charge?.payout || 0).toFixed(2),
        cryptocharge: Number(item.total_charge?.CRYPTO || 0).toFixed(2),
        totalwalletpayin: Number(item.total_amount?.UPI || 0).toFixed(2),
        totalwalletpayout: Number(item.total_amount?.payout || 0).toFixed(2),
        totalwallet: Number(item.total_payout || 0).toFixed(2),
        account: item.account_status,
        walletpayin: item.payin_wallet,
        walletpayout: item.payout_wallet,
        date:
          new Date(item.created_at).getDate() +
          " " +
          MONTH_NAMES[new Date(item.created_at).getMonth()] +
          " " +
          new Date(item.created_at).getFullYear(),
        kyc_status
      };
    });

    setMerchantData(formattedMerchantData);
  }, [initialDataOfMerchants, credentialsData]);

  const memberColumns = [
    { header: "SQNo", accessor: "sqno" },
    { header: "Name", accessor: "name" },
    { header: "Payin", accessor: "payin" },
    { header: "Payout", accessor: "payout" },
    { header: "Payin Wallet", accessor: "walletpayin" },
    { header: "Payout Wallet", accessor: "walletpayout" },
    { header: "Total Payin Wallet", accessor: "totalwalletpayin" },
    { header: "Payin Charge", accessor: "payincharge" },
    { header: "Total Payout Wallet", accessor: "totalwalletpayout" },
    { header: "Payout Charge", accessor: "payoutcharge" },
    { header: "Total Wallet", accessor: "totalwallet" },
    { header: "Payin Onboarded Bank", accessor: "payin_bank" },
    { header: "KYC Details", accessor: "kyc_details" },
  ];

  const tableDataWithActions = merchantData.map((row) => ({
    ...row,
    sqno: (
      <div className="flex flex-col">
        <span className="text-sm font-semibold">{row.sqno}</span>
        <Toggle
          defaultChecked={row.account}
          onChange={(v) => handleAccountToggle(v, row.id)}
          className="mt-1"
        />
        <span className="text-xs text-[#ac7069] font-semibold mt-1">{row.date}</span>
      </div>
    ),
    payin: (
      <Toggle
        defaultChecked={row.payin}
        onChange={(v) => handlePayinToggle(v, row.id, row.account)}
        disabled={!row.account}
      />
    ),
    payout: (
      <Toggle
        defaultChecked={row.payout}
        onChange={(v) => handlePayoutToggle(v, row.id, row.account)}
        disabled={!row.account}
      />
    ),
    kyc_details: (
      <Button
        onClick={() => openKycModal(row.id)}
        className={`px-3 py-1 rounded ${row.kyc_status === "approved"
          ? "bg-green-600 text-white"
          : row.kyc_status === "rejected"
            ? "bg-red-600 text-white"
            : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
      >
        {row.kyc_status === "approved"
          ? "Approved ✅"
          : row.kyc_status === "rejected"
            ? "Rejected ❌"
            : "Verify"}
      </Button>
    ),
  }));

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-t from-[#b58351] to-[#b6916d] rounded-lg flex justify-between items-center p-4 shadow-md">
        <h4 className="font-bold text-white text-xl">Member List</h4>
        <div className="flex items-center space-x-2">
          <span className="font-bold text-white">All Payin ON/OFF</span>
          <Toggle onChange={handleAllPayinToggle} />
        </div>
        <div className="flex items-center space-x-2">
          <span className="font-bold text-white">All Payout ON/OFF</span>
          <Toggle onChange={handleAllPayoutToggle} />
        </div>
        <Button
          onClick={() => navigate("/member-create")}
          className="bg-white border border-[#FFD6A6] text-[#b58c64] font-semibold px-4 py-2 rounded-lg shadow-md hover:bg-sky-50 hover:border-[#b58c64] transition-all duration-200"
        >
          + Create New
        </Button>
      </div>

      {/* Table */}
      {initialLoad ? (
        <TableSkeleton />
      ) : (
        <Table
          columns={memberColumns}
          data={tableDataWithActions}
          className="shadow-lg rounded-lg overflow-hidden border border-gray-200"
          rowClassName={(rowIndex) =>
            rowIndex % 2 === 0 ? "bg-white hover:bg-[#ac7069]" : "bg-gray-50 hover:bg-[#ac7069]"
          }
          paginationClassName="flex justify-end gap-2 mt-4"
          previousClassName="bg-[#b58351] hover:bg-[#615141] text-white px-3 py-1 rounded-md shadow-sm cursor-pointer transition"
          nextClassName="bg-[#b58351] hover:bg-[#615141] text-white px-3 py-1 rounded-md shadow-sm cursor-pointer transition"
          endPoint="/delete-merchant"
          setData={setMerchantData}
        />
      )}

      {/* KYC Modal */}
      {kycModalVisible && selectedMerchant && (
  <div
    className="fixed inset-0 bg-black/40 flex justify-center items-start pt-10 z-50"
    onClick={() => setKycModalVisible(false)}
  >
    <div
      className="bg-[#fff7ef] w-[900px] max-h-[90vh] overflow-y-auto p-6 rounded-lg shadow-lg"
      onClick={(e) => e.stopPropagation()}
    >
      {/* WARNING FOR MISSING FIELDS */}
      {missingFields.length > 0 && (
        <div className="text-red-600 font-semibold mb-4">
          <p>⚠ The following KYC details are missing:</p>
          <ul className="list-disc list-inside">
            {missingFields.map((field, idx) => (
              <li key={idx}>{field}</li>
            ))}
          </ul>
        </div>
      )}

      <h2 className="text-xl font-bold mb-4">KYC Verification</h2>

              <div className="grid grid-cols-2 gap-4 mb-4">
                {/* Personal & Business Info */}
                <div>
                  <p className="font-semibold">Business Name:</p>
                  <p>{selectedMerchant.name}</p>
                </div>
                <div>
                  <p className="font-semibold">Email:</p>
                  <p>{selectedMerchant.email}</p>
                </div>
                <div>
                  <p className="font-semibold">Mobile:</p>
                  <p>{selectedMerchant.mobile_no}</p>
                </div>
                <div>
                  <p className="font-semibold">Company Type:</p>
                  <p>{selectedMerchant.company_type}</p>
                </div>
                <div>
                  <p className="font-semibold">MCC:</p>
                  <p>{selectedMerchant.business_mcc}</p>
                </div>
                <div>
                  <p className="font-semibold">Date of Incorporation:</p>
                  <p>{selectedMerchant.date_of_incorporation}</p>
                </div>
                <div>
                  <p className="font-semibold">Address:</p>
                  <p>{selectedMerchant.address}, {selectedMerchant.city}, {selectedMerchant.district}, {selectedMerchant.state} - {selectedMerchant.pin_code}</p>
                </div>
                <div>
                  <p className="font-semibold">Bank Account:</p>
                  <p>{selectedMerchant.account_holder_name} | {selectedMerchant.bank_account_no} | IFSC: {selectedMerchant.ifsc_code}</p>
                </div>

                {/* Documents */}
                <div>
                  <p className="font-semibold">PAN:</p>
                  {selectedMerchant.company_pan_no_doc ? (
                    <a href={`${BASE_URL}${selectedMerchant.company_pan_no_doc}`} target="_blank" rel="noreferrer" className="text-blue-600 underline">View PAN Doc</a>
                  ) : <p>Not uploaded</p>}
                </div>
                <div>
                  <p className="font-semibold">GST:</p>
                  {selectedMerchant.company_gst_no_doc ? (
                    <a href={`${BASE_URL}${selectedMerchant.company_gst_no_doc}`} target="_blank" rel="noreferrer" className="text-blue-600 underline">View GST Doc</a>
                  ) : <p>Not uploaded</p>}
                </div>
                <div>
                  <p className="font-semibold">Cancelled Cheque:</p>
                  {selectedMerchant.cancel_cheque_doc ? (
                    <a href={`${BASE_URL}${selectedMerchant.cancel_cheque_doc}`} target="_blank" rel="noreferrer" className="text-blue-600 underline">View Cheque</a>
                  ) : <p>Not uploaded</p>}
                </div>

                {/* Directors */}
                {selectedMerchant.director_info?.map((d, idx) => (
                  <div key={idx} className="md:col-span-2 border-t pt-2 mt-2">
                    <p className="font-semibold">Director {idx + 1}:</p>
                    <p>Name: {d.director_name}</p>
                    <p>Gender: {d.director_gender}</p>
                    <p>PAN: {d.director_pan_no} {d.user_pan_doc && <a href={`${BASE_URL}${d.user_pan_doc}`} target="_blank" rel="noreferrer" className="text-blue-600 underline ml-2">View PAN</a>}</p>
                    <p>Aadhar: {d.director_aadhar_no} {d.user_addhar_doc && <a href={`${BASE_URL}${d.user_addhar_doc}`} target="_blank" rel="noreferrer" className="text-blue-600 underline ml-2">View Aadhar</a>}</p>
                    <p>DOB: {d.director_dob}</p>
                  </div>
                ))}

                {/* Website */}
                {selectedMerchant.website_url && (
                  <div className="md:col-span-2">
                    <p className="font-semibold">Website:</p>
                    <p><a href={selectedMerchant.website_url} target="_blank" rel="noreferrer" className="text-blue-600 underline">{selectedMerchant.website_url}</a></p>
                  </div>
                )}

                {/* KYC Video */}
                {selectedMerchant.kycvideo && (
                  <div className="md:col-span-2 mb-4">
                    <p className="font-semibold mb-1">KYC Video:</p>
                    <video src={`${BASE_URL}${selectedMerchant.kycvideo}`} controls className="w-full rounded" />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <Button
                  onClick={() => handleApprove(selectedMerchant.id)}
                  disabled={selectedMerchant.kyc_status !== "pending" || missingFields.length > 0} // <-- add missingFields check
                  className={`px-4 py-2 rounded ${selectedMerchant.kyc_status !== "pending" || missingFields.length > 0
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-700 text-white"
                    }`}
                >
                  Accept
                </Button>

                <Button
                  onClick={() => handleReject(selectedMerchant.id)}
                  disabled={selectedMerchant.kyc_status !== "pending"}
                  className={`px-4 py-2 rounded ${selectedMerchant.kyc_status !== "pending"
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-red-600 hover:bg-red-700 text-white"
                    }`}
                >
                  Reject
                </Button>

                <Button
                  onClick={() => setKycModalVisible(false)}
                  className="bg-gray-300 text-black px-4 py-2 rounded hover:bg-gray-400"
                >
                  Close
                </Button>
              </div>

            </div>
          </div>
        
      )
      }
      <SchemeModal showModal={showModal} handleModal={() => setShowModal(!showModal)} />
    </div >
  );
};
