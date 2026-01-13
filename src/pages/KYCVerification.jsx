import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Webcam from "react-webcam";
import Button from "../components/Button";
import { usePost } from "../hooks/usePost";
import { useToast } from "../contexts/ToastContext"

const KYCVerification = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const webcamRef = useRef(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const { showToast } = useToast();

  // fallback test data
  const merchantData = state?.merchantData || {
    name: "Test Merchant",
  };

  const [recording, setRecording] = useState(false);
  const [videoBlob, setVideoBlob] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [errors, setErrors] = useState("");
  const [currentInstruction, setCurrentInstruction] = useState(0);

  const mediaRecorderRef = useRef(null);
  const [chunks, setChunks] = useState([]);

  const [hasPermission, setHasPermission] = useState(false);
  const [permissionError, setPermissionError] = useState("");

  const requestPermissions = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      console.log("Available devices:", devices);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: true
      });
      setHasPermission(true);
      setPermissionError("");
      stream.getTracks().forEach(track => track.stop());
    } catch (err) {
      console.error("Camera/Mic permission denied:", err);
      setPermissionError(
        err.name === "NotFoundError"
          ? "No camera or microphone found. Please connect a device."
          : "Camera and microphone permissions are required for KYC video."
      );
      setHasPermission(false);
    }
  };


  useEffect(() => {
    requestPermissions();
  }, []);



  const instructions = [
    "Ensure your face is clearly visible.",
    "Hold your PAN and Aadhar cards in front of the camera.",
    "Record in a well-lit environment.",
    "Do not pause or skip steps.",
  ];
  const handlePrevInstruction = () => {
    if (currentInstruction > 0) {
      setCurrentInstruction((p) => p - 1);
    }
  };

  const canRecord = currentInstruction === instructions.length - 1 && acknowledged;

  useEffect(() => {
    return () => {
      mediaRecorderRef.current?.stop();
      if (webcamRef.current?.stream) {
        webcamRef.current.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);


  const startRecording = () => {
    if (!webcamRef.current || !webcamRef.current.stream) {
      setErrors("Webcam stream not available. Please allow camera access.");
      return;
    }

    setRecording(true);
    const localChunks = [];
    const recorder = new MediaRecorder(webcamRef.current.stream, { mimeType: "video/webm" });

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) localChunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(localChunks, { type: "video/webm" });
      setVideoBlob(blob);
    };

    mediaRecorderRef.current = recorder;
    recorder.start(1000);
  };


  const stopRecording = () => {
    setRecording(false);
    mediaRecorderRef.current.stop();
  };

  const { execute, loading } = usePost("/uploadVideo");

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setErrors("File size must be less than 50MB");
      return;
    }
    if (!file.type.startsWith("video/")) {
      setErrors("Please upload a valid video file");
      return;
    }
    setUploadedFile(file);
    setErrors("");
  };

  const handleNextInstruction = () => {
    if (currentInstruction < instructions.length - 1) {
      setCurrentInstruction((p) => p + 1);
    }
  };

  // const handleSubmit = async () => {
  //   if (!videoBlob && !uploadedFile) {
  //     setErrors("Please record or upload a video.");
  //     return;
  //   }

  //   try {
  //     const formData = new FormData();

  //     if (videoBlob) {
  //       formData.append("kycvideo", videoBlob, "kyc_video.webm");
  //     } else {
  //       formData.append("kycvideo", uploadedFile);
  //     }

  //     formData.append("email", merchantData.email);

  //     const res = await execute(formData);

  //     console.log("KYC upload success", res);

  //     // ✅ Decide redirect based on login status
  //     const token = localStorage.getItem("token");

  //     if (res?.status === true && res?.data?.kyc_status === "completed") {
  //       if (token) {
  //         // Logged-in user
  //         showToast("KYC submitted successfully", "success");

  //         // For logged-in user
  //         setTimeout(() => {
  //           navigate("/dashboard", { replace: true });
  //         }, 1500);
  //       } else {
  //         // Registered but not logged in
  //         showToast("KYC submitted successfully", "success");

  //         // For not logged-in user
  //         setTimeout(() => {
  //           navigate("/", { replace: true });
  //         }, 1500);
  //         //navigate("/", { replace: true }); // login page
  //       }
  //     }

  //   } catch (err) {
  //     console.error(err);
  //     setErrors(err?.message || "Video upload failed");
  //   }
  // };
const handleSubmit = async () => {
  if (!videoBlob && !uploadedFile) {
    setErrors("Please record or upload a video.");
    return;
  }

  try {
    const formData = new FormData();

    if (videoBlob) {
      formData.append("kycvideo", videoBlob, "kyc_video.webm");
    } else {
      formData.append("kycvideo", uploadedFile);
    }

    formData.append("email", merchantData.email);

    const res = await execute(formData);
    console.log("KYC upload success", res);

    if (res?.status === true && res?.data?.kyc_status === "completed") {
      showToast("KYC submitted successfully", "success");

      const token = localStorage.getItem("token"); // Check login status

      setTimeout(() => {
        if (token) {
          // Logged-in user → redirect to dashboard
          navigate("/dashboard", { replace: true });
        } else {
          // Not logged-in → redirect to login page
          navigate("/login", { replace: true });
        }
      }, 1500); // Delay for toast visibility
    }
  } catch (err) {
    console.error(err);
    setErrors(err?.message || "Video upload failed");
  }
};


  useEffect(() => {
    setAcknowledged(false);
  }, [currentInstruction]);


  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold mb-6 text-center text-[#b58351]">
        KYC Verification
      </h2>

      {/* Instructions overlay */}
      {/* KYC Instructions */}
      <div className="bg-white p-6 rounded-2xl shadow-md mb-6 border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            📋 KYC Recording Instructions
          </h3>
          <span className="text-sm text-gray-500">
            Step {currentInstruction + 1} of {instructions.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div
            className="bg-[#b58351] h-2 rounded-full transition-all"
            style={{
              width: `${((currentInstruction + 1) / instructions.length) * 100}%`,
            }}
          ></div>
        </div>

        <div className="bg-[#fdf6ef] border border-[#e8d6bf] p-4 rounded-lg">
          <p className="text-gray-800 text-sm font-medium">
            {instructions[currentInstruction]}
          </p>
        </div>

        <div className="flex justify-between items-center mt-4">
          <button
            onClick={handlePrevInstruction}
            disabled={currentInstruction === 0}
            className={`text-sm font-medium ${currentInstruction === 0
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-600 hover:underline"
              }`}
          >
            ← Previous
          </button>

          <button
            onClick={handleNextInstruction}
            disabled={currentInstruction === instructions.length - 1}
            className={`text-sm font-medium ${currentInstruction === instructions.length - 1
              ? "text-gray-300 cursor-not-allowed"
              : "text-[#b58351] hover:underline"
              }`}
          >
            Next →
          </button>
        </div>


        {/* Acknowledgement */}
        <div className="mt-4 bg-gray-50 p-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={acknowledged}
              disabled={currentInstruction !== instructions.length - 1}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#b58351] disabled:cursor-not-allowed"
            />

            <span className="text-sm text-gray-700 leading-relaxed">
              I confirm that I have read and understood the recording instructions
              and guidelines. I consent to recording my video for KYC verification
              purposes.
            </span>
          </label>
        </div>
      </div>


      {/* Webcam / Video Recording */}
      <div className="bg-white p-6 rounded-2xl shadow-md mb-6 border">
        <h3 className="text-lg font-semibold text-gray-800 mb-1">
          🎥 Live Video Capture
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Align your face inside the frame and follow the instructions carefully
        </p>


        {!videoBlob ? (
          <div className="flex flex-col md:flex-row items-center gap-4">

            <Webcam
              audio
              ref={webcamRef}
              className="rounded-lg border w-full md:w-1/2"
              videoConstraints={{ facingMode: "user" }}
            />

            <div className="flex flex-col gap-2">

              {!recording ? (
                <>
                  <Button
                    onClick={startRecording}
                    disabled={!canRecord || !hasPermission}
                    className={`${canRecord && hasPermission ? "bg-green-500" : "bg-gray-300 cursor-not-allowed"} text-white`}
                  >
                    Start Recording
                  </Button>

                  {/* {permissionError && <p className="text-red-500 mt-2">{permissionError}</p>} */}
                  {!hasPermission && permissionError && <p className="text-red-500 mt-2">{permissionError}</p>}
                </>
              ) : (
                <Button
                  onClick={stopRecording}
                  className="bg-red-500 text-white"
                >
                  Stop Recording
                </Button>
              )}


              <p className="text-xs text-gray-400 mt-2">
                Make sure your face is clearly visible and documents are readable
              </p>


              <p className="text-sm text-gray-500 mt-2">
                {recording ? "Recording in progress..." : "Use webcam to record your KYC video."}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <video
              src={URL.createObjectURL(videoBlob)}
              controls
              className="w-full rounded-lg"
            ></video>
            <Button
              onClick={() => setVideoBlob(null)}
              className="mt-2 bg-yellow-500 text-white"
            >
              Retake Video
            </Button>
          </div>
        )}
      </div>
      <div className="bg-white border rounded-2xl p-6 mb-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <span className="text-lg">🎯</span>
          <h4 className="text-base font-semibold text-gray-800">
            Recording Guidelines
          </h4>
        </div>

        <div className="grid md:grid-cols-2 gap-6 text-sm font-inter">

          {/* DOs */}
          <div className="bg-gradient-to-r from-green-50 to-green-100 border-l-4 border-green-600 rounded-2xl shadow-md p-6 flex flex-col gap-5">
            <h5 className="flex items-center gap-3 text-lg font-semibold text-gray-800">
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-green-200 text-green-700 font-bold">✓</span>
              Do’s
            </h5>
            <ul className="flex flex-col gap-3">
              <li className="flex items-center gap-3">
                <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-lg">💡</span>
                <span className="text-gray-700 leading-tight">Sit in a well-lit room</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-lg">🪪</span>
                <span className="text-gray-700 leading-tight">Keep PAN & Aadhar clearly visible</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-lg">👁️</span>
                <span className="text-gray-700 leading-tight">Look straight into the camera</span>
              </li>
            </ul>
          </div>

          {/* DON’Ts */}
          <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-600 rounded-2xl shadow-md p-6 flex flex-col gap-5">
            <h5 className="flex items-center gap-3 text-lg font-semibold text-gray-800">
              <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-red-200 text-red-700 font-bold">✕</span>
              Don’ts
            </h5>
            <ul className="flex flex-col gap-3">
              <li className="flex items-center gap-3">
                <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-lg">🧢</span>
                <span className="text-gray-700 leading-tight">Do not wear caps or sunglasses</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-lg">🔊</span>
                <span className="text-gray-700 leading-tight">Avoid background noise</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-lg">⏸️</span>
                <span className="text-gray-700 leading-tight">Do not pause or cut the video</span>
              </li>
            </ul>
          </div>

        </div>

      </div>

      {/* File Upload Fallback */}
      <div className="bg-white p-6 rounded-xl shadow-md mb-6">
        <h3 className="font-semibold text-lg mb-4">📁 Upload Recorded Video </h3>
        <input type="file" accept="video/*" onChange={handleFileUpload} className="file-input" />
        {uploadedFile && (
          <p className="text-sm text-gray-700 mt-2">Uploaded: {uploadedFile.name}</p>
        )}
      </div>

      {/* Error */}
      {errors && <p className="text-red-500 mb-4">{errors}</p>}

      <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl mb-6">
        <p className="text-sm text-blue-700">
          🔒 Your video is encrypted and securely submitted for verification.
          It will be used only for regulatory KYC purposes.
        </p>
      </div>


      {/* Submit Button */}
      <div className="text-center">
        <Button
          onClick={handleSubmit}
          disabled={!videoBlob && !uploadedFile}
          className={`bg-[#b58351] text-white px-8 py-3 text-lg rounded-xl hover:bg-[#a5713e] transition shadow-md ${(!videoBlob && !uploadedFile) ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          Submit KYC for Verification
        </Button>

        <p className="text-xs text-gray-400 mt-2">
          Verification usually completes within a few minutes
        </p>
      </div>

    </div>
  );
};

export default KYCVerification;
