import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import { usePost } from "../hooks/usePost";


const PreKYCSubmission = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  // if (!state) {
  //   navigate("/register");
  //   return null;
  // }


  //const { merchantData } = state; // assuming you pass merchant form data here

  const openFilePreview = (file) => {
    if (!file) return;
    const fileURL = URL.createObjectURL(file);
    const newTab = window.open(fileURL, "_blank");
    if (newTab) {
      newTab.onload = () => URL.revokeObjectURL(fileURL);
    }
  };



  // Use real data OR fallback test data
  const merchantData = state?.merchantData || {
    name: "Test Merchant",
    mobile_no: "9999999999",
    email: "test@example.com",
    business_mcc: "1234",
    address: "Test Address",
    district: "Test District",
    city: "Test City",
    state: "Test State",
    pin_code: "123456",
    company_pan_no: "ABCDE1234F",
    company_gst_no: "22ABCDE1234F1Z5",
    cin_llpin: "U12345MH2020PTC123456",
    account_holder_name: "Test Merchant",
    bank_account_no: "1234567890",
    ifsc_code: "TEST0001234",
    director_info: [
      {
        director_name: "John Doe",
        director_pan_no: "ABCDE1234F",
        director_aadhar_no: "123412341234",
        director_dob: "1990-01-01",
      },
    ],
  };

  const { execute: updateMerchant, loading } = usePost("/updateMerchant");

  const startKYC = async () => {
    try {
      // Create FormData
      const formData = new FormData();

      // Append merchant fields
      Object.entries(merchantData).forEach(([key, value]) => {
        if (
          key !== "director_info" &&
          value !== null &&
          value !== undefined
        ) {
          formData.append(key, value);
        }
      });

      // Append merchant files
      ["company_pan_no_doc", "company_gst_no_doc", "cancel_cheque_doc"].forEach(
        (fileKey) => {
          if (merchantData[fileKey]) {
            formData.append(fileKey, merchantData[fileKey]);
          }
        }
      );

      // Append directors
      merchantData.director_info.forEach((director, i) => {
        Object.entries(director).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            if (key === "user_pan_doc" || key === "user_addhar_doc") {
              formData.append(`director_info[${i}][${key}]`, value);
            } else {
              formData.append(`director_info[${i}][${key}]`, value);
            }
          }
        });
      });

      // Call API
      const response = await updateMerchant(formData);

      if (response.status) {
        navigate("/verifyKYC", { state: { merchantData } });
      } else {
        alert(response.message || "Failed to update merchant before KYC");
      }
    } catch (err) {
      console.error(err);
      alert(err.message || "Error updating merchant");
    }
  };
  const getFileName = (file) => (file ? file.name || "Uploaded" : "Not Uploaded");
  // Preview files helper


  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold mb-6 text-center text-[#b58351]">Pre-KYC Submission Summary</h2>

      {/* Merchant Info */}
      <div className="bg-white p-6 rounded-xl shadow-md mb-6">
        <h3 className="font-semibold text-lg mb-4">🛍 Merchant Details</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div><b>Name:</b> {merchantData.name}</div>
          <div><b>Mobile:</b> {merchantData.mobile_no}</div>
          <div><b>Email:</b> {merchantData.email}</div>
          <div><b>Business MCC:</b> {merchantData.business_mcc}</div>
          <div><b>Address:</b> {merchantData.address}, {merchantData.district}, {merchantData.city}, {merchantData.state} - {merchantData.pin_code}</div>
        </div>
      </div>

      {/* Company & Bank Info */}
      <div className="bg-white p-6 rounded-xl shadow-md mb-6">
        <h3 className="font-semibold text-lg mb-4">🏦 Company & Bank</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div><b>PAN:</b> {merchantData.company_pan_no}</div>

          <div><b>GST:</b> {merchantData.company_gst_no}</div>
          <div><b>CIN / LLPIN:</b> {merchantData.cin_llpin}</div>
          <div><b>Account Holder:</b> {merchantData.account_holder_name}</div>
          <div><b>Bank Account:</b> {merchantData.bank_account_no}</div>
          <div><b>IFSC:</b> {merchantData.ifsc_code}</div>
          {/* <div><b>PAN Doc:</b> {getFileName(merchantData.company_pan_no_doc)}</div> */}
          <div>
            <b>PAN Doc:</b>{" "}
            {merchantData.company_pan_no_doc ? (
              <button
                onClick={() => openFilePreview(merchantData.company_pan_no_doc)}
                className="text-blue-600 underline hover:text-blue-800"
              >
                {merchantData.company_pan_no_doc.name || "View File"}
              </button>
            ) : (
              "Not Uploaded"
            )}
          </div>
          {/* 
          <div><b>GST Doc:</b> {getFileName(merchantData.company_gst_no_doc)}</div> */}
          <div>
            <b>GST Doc:</b>{" "}
            {merchantData.company_gst_no_doc ? (
              <button
                onClick={() => openFilePreview(merchantData.company_gst_no_doc)}
                className="text-blue-600 underline hover:text-blue-800"
              >
                {merchantData.company_gst_no_doc.name || "View File"}
              </button>
            ) : (
              "Not Uploaded"
            )}
          </div>

          {/* <div className="md:col-span-2"><b>Cancelled Cheque:</b> {getFileName(merchantData.cancel_cheque_doc)}</div> */}
          <div>
            <b>Cancelled Cheque:</b>{" "}
            {merchantData.cancel_cheque_doc ? (
              <button
                onClick={() => openFilePreview(merchantData.cancel_cheque_doc)}
                className="text-blue-600 underline hover:text-blue-800"
              >
                {merchantData.cancel_cheque_doc.name || "View File"}
              </button>
            ) : (
              "Not Uploaded"
            )}
          </div>


        </div>
      </div>

      {/* Directors */}
      {merchantData.director_info?.map((director, index) => (
        <div key={index} className="bg-white p-6 rounded-xl shadow-md mb-6">
          <h3 className="font-semibold text-lg mb-4">👤 Director {index + 1}</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div><b>Name:</b> {director.director_name}</div>
            <div><b>PAN:</b> {director.director_pan_no}</div>
            {/* <div><b>PAN Doc:</b> {getFileName(director.user_pan_doc)}</div> */}
            <div>
              <b>PAN Doc:</b>{" "}
              {director.user_pan_doc ? (
                <button
                  onClick={() => openFilePreview(director.user_pan_doc)}
                  className="text-blue-600 underline hover:text-blue-800"
                >
                  {director.user_pan_doc.name || "View File"}
                </button>
              ) : (
                "Not Uploaded"
              )}
            </div>




            <div><b>Aadhar:</b> {director.director_aadhar_no}</div>
            {/* <div><b>Aadhar Doc:</b> {getFileName(director.user_addhar_doc)}</div> */}
            <div>
              <b>Aadhar Doc:</b>{" "}
              {director.user_addhar_doc ? (
                <button
                  onClick={() => openFilePreview(director.user_addhar_doc)}
                  className="text-blue-600 underline hover:text-blue-800"
                >
                  {director.user_addhar_doc.name || "View File"}
                </button>
              ) : (
                "Not Uploaded"
              )}
            </div>
            <div><b>DOB:</b> {director.director_dob}</div>
          </div>
        </div>
      ))}

      {/* KYC Instructions */}
      <div className="bg-yellow-50 p-6 rounded-xl shadow-md mb-6 border-l-4 border-yellow-400">
        <h3 className="font-semibold text-lg mb-3 text-yellow-700">📌 KYC Instructions</h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700">
          <li>Keep your PAN and Aadhar documents ready in clear format.</li>
          <li>Ensure your face is clearly visible during the KYC video verification.</li>
          <li>Record the video in a well-lit environment with no background noise.</li>
          <li>Show your PAN and Aadhar cards to the camera as instructed in the video prompts.</li>
          <li>Follow on-screen instructions carefully during KYC submission.</li>
          <li>Do not pause or skip steps in the KYC video verification.</li>
        </ul>
      </div>

      {/* Start KYC Button */}
      <div className="text-center">
        <Button
          onClick={startKYC}
          className={`bg-[#b58351] text-white px-6 py-3 text-lg rounded-lg hover:bg-[#a5713e] transition ${loading ? "opacity-70 cursor-wait" : ""}`}
          disabled={loading}
        >
          {loading ? "Updating Merchant..." : "Start KYC Verification"}
        </Button>
      </div>
    </div>
  );
};

export default PreKYCSubmission;
