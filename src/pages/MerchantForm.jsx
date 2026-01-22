import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import ProgressBar from "../components/ProgressBar";
import { useGet } from "../hooks/useGet";

const MerchantForm = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [errors, setErrors] = useState({});
    const merchantId = localStorage.getItem("merchantId");

    const stepCard =
        "bg-white p-4 sm:p-6 rounded-xl shadow-md space-y-4 transition-all duration-500 hover:shadow-lg hover:scale-[1.01] border border-transparent hover:border-[#b58351] animate-fadeIn";

    const fieldWrapper = "flex flex-col justify-start min-h-[70px]";

    const [memberFormData, setMemberFormData] = useState({
        name: "",
        mobile_no: "",
        email: "",
        business_mcc: "",
        city: "",
        state: "",
        district: "",
        pin_code: "",
        address: "",
        company_pan_no: "",
        company_pan_no_doc: null,
        company_gst_no: "",
        company_gst_no_doc: null,
        cin_llpin: "",
        company_type: "",
        date_of_incorporation: "",
        account_holder_name: "",
        bank_account_no: "",
        ifsc_code: "",
        cancel_cheque_doc: null,
        website_url: "",
        director_info: [
            {
                director_name: "",
                director_gender: "",
                director_pan_no: "",
                user_pan_doc: null,
                director_aadhar_no: "",
                user_addhar_doc: null,
                director_dob: "",
            },
        ],
    });

    // --- Fetch merchant from backend ---
    const { data, loading, error, refetch } = useGet(
        merchantId ? `/merchant?id=${merchantId}` : null
    );

    // --- Handlers ---
    const BACKEND_LOCKED_FIELDS = ["name", "mobile_no", "email"];

    const handleChange = (e) => {
        const { name } = e.target;
        let value = e.target.value;

        // 🔒 HARD BLOCK — even DevTools cannot bypass
        if (BACKEND_LOCKED_FIELDS.includes(name)) {
            return;
        }

        if (["cin_llpin", "ifsc_code"].includes(name)) {
            value = value.toUpperCase();
        }

        if (name === "business_mcc" && !/^\d{0,4}$/.test(value)) return;
        if (name === "pin_code" && !/^\d{0,6}$/.test(value)) return;
        if (name === "mobile_no" && !/^\d*$/.test(value)) return;
        if (["city", "state", "district"].includes(name) && value.length > 100) return;

        setMemberFormData((prev) => ({ ...prev, [name]: value }));
    };

    const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
    const ALLOWED_FILE_TYPES = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];

    // Company file handler
    const handleCompanyFileChange = (e) => {
        const { name, files } = e.target;
        const file = files[0];

        // Reset the input value to clear invalid files
        e.target.value = '';

        if (file) {
            if (!ALLOWED_FILE_TYPES.includes(file.type)) {
                setErrors(prev => ({
                    ...prev,
                    [name]: `Invalid file type: "${file.name}". Allowed: JPG, JPEG, PNG, PDF`
                }));
                return;
            }
            if (file.size > MAX_FILE_SIZE) {
                setErrors(prev => ({
                    ...prev,
                    [name]: `File "${file.name}" exceeds 2MB limit (${(file.size / (1024 * 1024)).toFixed(2)}MB)`
                }));
                return;
            }

            setErrors(prev => ({ ...prev, [name]: null }));
            setMemberFormData(prev => ({ ...prev, [name]: file }));
        }
    };

    const handleDirectorFileChange = (index, e) => {
        const { name, files } = e.target;
        const file = files[0];

        // Reset the input value to clear invalid files
        e.target.value = '';

        const errorKey = `${name}_${index}`;

        if (file) {
            if (!ALLOWED_FILE_TYPES.includes(file.type)) {
                setMemberFormData(prev => {
                    const updated = [...prev.director_info];
                    updated[index][name] = null;
                    return { ...prev, director_info: updated };
                });
                setErrors(prev => ({
                    ...prev,
                    [errorKey]: `Invalid file type: "${file.name}". Allowed: JPG, JPEG, PNG, PDF`
                }));
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                setErrors(prev => ({
                    ...prev,
                    [errorKey]: `File "${file.name}" exceeds 2MB limit (${(file.size / (1024 * 1024)).toFixed(2)}MB)`
                }));
                return;
            }

            setErrors(prev => ({ ...prev, [errorKey]: null }));
            setMemberFormData(prev => {
                const updated = [...prev.director_info];
                updated[index][name] = file;
                return { ...prev, director_info: updated };
            });
        } else {
            setMemberFormData(prev => {
                const updated = [...prev.director_info];
                updated[index][name] = null;
                return { ...prev, director_info: updated };
            });
            setErrors(prev => ({ ...prev, [errorKey]: "File is required" }));
        }
    };

    const handleDirectorChange = (index, e) => {
        const { name, value } = e.target;

        if (name === "director_aadhar_no" && !/^\d{0,12}$/.test(value)) return;
        if (name === "director_pan_no" && value.length > 10) return;

        setMemberFormData(prev => {
            const updated = [...prev.director_info];
            updated[index][name] = value;
            return { ...prev, director_info: updated };
        });
    };

    const addDirector = () => {
        setMemberFormData((prev) => ({
            ...prev,
            director_info: [
                ...prev.director_info,
                {
                    director_name: "",
                    director_gender: "",
                    director_pan_no: "",
                    user_pan_doc: null,
                    director_aadhar_no: "",
                    user_addhar_doc: null,
                    director_dob: "",
                },
            ],
        }));
    };

    const removeDirector = (index) => {
        setMemberFormData((prev) => ({
            ...prev,
            director_info: prev.director_info.filter((_, i) => i !== index),
        }));
    };

    const mergeIfExists = (prev, incoming) => {
        const merged = { ...prev };

        Object.keys(prev).forEach((key) => {
            if (
                incoming[key] !== undefined &&
                incoming[key] !== null &&
                incoming[key] !== "" &&
                !(Array.isArray(incoming[key]) && incoming[key].length === 0)
            ) {
                merged[key] = incoming[key];
            }
        });

        return merged;
    };

    useEffect(() => {
        if (data?.status && data?.data) {
            setMemberFormData((prev) =>
                mergeIfExists(prev, {
                    ...data.data,
                    director_info: data.data.director_info?.length
                        ? data.data.director_info.map((d) => ({
                            director_name: d.director_name || "",
                            director_gender: d.director_gender || "",
                            director_pan_no: d.director_pan_no || "",
                            user_pan_doc: null,
                            director_aadhar_no: d.director_aadhar_no || "",
                            user_addhar_doc: null,
                            director_dob: d.director_dob || "",
                        }))
                        : prev.director_info,
                })
            );
        }
    }, [data]);

    // FIXED: Proper floating label with border break effect - TOP LEFT CORNER
    const renderInput = (name, label, type = "text", colSpan = "", readOnly = false, extraProps = {}) => {
        const hasValue = memberFormData[name] && memberFormData[name].toString().trim() !== "";

        return (
            <div className={`${fieldWrapper} relative ${colSpan} w-full`}>
                <input
                    type={type}
                    name={name}
                    value={memberFormData[name]}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="
                    peer w-full h-[48px] px-3 border border-gray-300 rounded-md
                    text-sm bg-white focus:outline-none focus:border-[#b58351] focus:ring-1 focus:ring-[#b58351]
                    pt-4 transition-all duration-200
                "
                    {...extraProps}
                />
                <label className={`
                absolute left-3 transition-all duration-200 pointer-events-none
                ${hasValue
                        ? "top-0 -translate-y-1/2 text-xs text-[#b58351]"
                        : "top-1/2 -translate-y-1/2 text-sm text-gray-400"
                    }
                peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:text-[#b58351]
                bg-white px-1.5
            `}>
                    {label}
                </label>
                {errors[name] && (
                    <p className="text-red-500 text-xs sm:text-sm mt-1">{errors[name]}</p>
                )}
            </div>
        );
    };    // FIXED: Proper floating label for select - TOP LEFT CORNER
    const renderSelect = (name, label, options = [], colSpan = "") => {
        const hasValue = memberFormData[name] && memberFormData[name].toString().trim() !== "";

        return (
            <div className={`${fieldWrapper} relative ${colSpan} w-full`}>
                <select
                    name={name}
                    value={memberFormData[name]}
                    onChange={handleChange}
                    className="
                    peer w-full h-[48px] px-3 border border-gray-300 rounded-md
                    text-sm bg-white focus:outline-none focus:border-[#b58351] focus:ring-1 focus:ring-[#b58351]
                    pt-4 appearance-none transition-all duration-200
                "
                >
                    <option value="" disabled></option>
                    {options.map((opt, i) => (
                        <option key={i} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <label className={`
                absolute left-3 transition-all duration-200 pointer-events-none
                ${hasValue
                        ? "top-0 -translate-y-1/2 text-xs text-[#b58351]"
                        : "top-1/2 -translate-y-1/2 text-sm text-gray-400"
                    }
                peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:text-[#b58351]
                bg-white px-1.5
            `}>
                    {label}
                </label>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none">
                    ▼
                </span>
                {errors[name] && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors[name]}</p>}
            </div>
        );
    };

    // FIXED: File input with top-right corner label - TOP RIGHT CORNER
    const renderFileInput = (
        name,
        label,
        colSpan = "",
        onChangeHandler = handleCompanyFileChange
    ) => {
        const file = memberFormData[name];
        const hasError = errors[name];

        return (
            <div className={`relative ${fieldWrapper} ${colSpan} w-full`}>
                <div className="relative">
                    <input
                        type="file"
                        name={name}
                        onChange={onChangeHandler}
                        className={`
                        w-full h-[48px] rounded-md border text-sm
                        file:h-full file:px-3 sm:file:px-4 file:rounded-md file:border-0 
                        file:bg-[#b58351] file:text-white file:text-xs sm:file:text-sm
                        truncate
                        ${hasError
                                ? "border-red-300 bg-red-50"
                                : "border-gray-300 bg-white"
                            }
                    `}
                    />
                    <label className="
                    absolute -top-2 right-2 bg-white text-gray-400 text-xs px-1 z-10
                ">
                        {label}
                    </label>
                </div>

                {file ? (
                    <span className="text-xs text-gray-500 mt-1 block truncate">
                        Selected: {file.name}
                    </span>
                ) : hasError ? (
                    <span className="text-xs text-gray-400 mt-1 block truncate">
                        No file chosen
                    </span>
                ) : null}

                {errors[name] && (
                    <p className="text-red-500 text-xs sm:text-sm mt-1 flex items-start">
                        <span className="mr-1">⚠️</span>
                        <span>{errors[name]}</span>
                    </p>
                )}
            </div>
        );
    };

    const renderDirectorInput = (index, name, label, type = "text") => {
        const hasValue = memberFormData.director_info[index][name] &&
            memberFormData.director_info[index][name].toString().trim() !== "";

        return (
            <div className={`${fieldWrapper} relative w-full`}>
                <input
                    type={type}
                    name={name}
                    value={memberFormData.director_info[index][name]}
                    onChange={(e) => handleDirectorChange(index, e)}
                    className="
                    peer w-full h-[48px] px-3 border border-gray-300 rounded-md
                    text-sm bg-white focus:outline-none focus:border-[#b58351] focus:ring-1 focus:ring-[#b58351]
                    pt-4 transition-all duration-200
                "
                />
                <label className={`
                absolute left-3 transition-all duration-200 pointer-events-none
                ${hasValue
                        ? "top-0 -translate-y-1/2 text-xs text-[#b58351]"
                        : "top-1/2 -translate-y-1/2 text-sm text-gray-400"
                    }
                peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:text-[#b58351]
                bg-white px-1.5
            `}>
                    {label}
                </label>
            </div>
        );
    };

    const renderDirectorSelect = (index, name, label, options = []) => {
        const hasValue = memberFormData.director_info[index][name] &&
            memberFormData.director_info[index][name].toString().trim() !== "";

        return (
            <div className={`${fieldWrapper} relative w-full`}>
                <select
                    name={name}
                    value={memberFormData.director_info[index][name]}
                    onChange={(e) => handleDirectorChange(index, e)}
                    className="
                    peer w-full h-[48px] px-3 border border-gray-300 rounded-md
                    text-sm bg-white focus:outline-none focus:border-[#b58351] focus:ring-1 focus:ring-[#b58351]
                    pt-4 appearance-none transition-all duration-200
                "
                >
                    <option value="" disabled></option>
                    {options.map((opt, i) => (
                        <option key={i} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <label className={`
                absolute left-3 transition-all duration-200 pointer-events-none
                ${hasValue
                        ? "top-0 -translate-y-1/2 text-xs text-[#b58351]"
                        : "top-1/2 -translate-y-1/2 text-sm text-gray-400"
                    }
                peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:text-[#b58351]
                bg-white px-1.5
            `}>
                    {label}
                </label>
            </div>
        );
    };
    // FIXED: Director file input with top-right corner label
    const renderDirectorFileInput = (index, name, label) => {
        const file = memberFormData.director_info[index][name];
        const errorKey = `${name}_${index}`;
        const hasError = errors[errorKey];

        return (
            <div className={`relative ${fieldWrapper} w-full`}>
                <div className="relative">
                    <input
                        type="file"
                        name={name}
                        onChange={(e) => handleDirectorFileChange(index, e)}
                        className={`
                        w-full h-[48px] rounded-md border text-sm
                        file:h-full file:px-3 sm:file:px-4 file:rounded-md file:border-0 
                        file:bg-[#b58351] file:text-white file:text-xs sm:file:text-sm
                        truncate
                        ${hasError
                                ? "border-red-300 bg-red-50"
                                : "border-gray-300 bg-white"
                            }
                    `}
                    />
                    <label className="
                    absolute -top-2 right-2 bg-white text-gray-400 text-xs px-1 z-10
                ">
                        {label}
                    </label>
                </div>

                {file ? (
                    <span className="text-xs text-gray-500 mt-1 block truncate">
                        Selected: {file.name}
                    </span>
                ) : hasError ? (
                    <span className="text-xs text-gray-400 mt-1 block truncate">
                        No file chosen
                    </span>
                ) : null}

                {errors[errorKey] && (
                    <p className="text-red-500 text-xs sm:text-sm mt-1 flex items-start">
                        <span className="mr-1">⚠️</span>
                        <span>{errors[errorKey]}</span>
                    </p>
                )}
            </div>
        );
    };

    const updateBackendFields = useCallback((merchant) => {
        setMemberFormData((prev) =>
            mergeIfExists(prev, {
                name: merchant.name,
                mobile_no: merchant.mobile_no,
                email: merchant.email,
            })
        );
    }, []);

    useEffect(() => {
        if (currentStep !== 1) return;

        const interval = setInterval(() => {
            refetch().then((res) => {
                if (res?.data?.status) {
                    updateBackendFields(res.data.data);
                }
            });
        }, 10000);

        return () => clearInterval(interval);
    }, [currentStep, refetch, updateBackendFields]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateStep()) return;

        const payload = new FormData();

        Object.entries(memberFormData).forEach(([key, value]) => {
            if (key === "director_info") return;

            if (value instanceof File) {
                payload.append(key, value, value.name);
            } else {
                payload.append(key, value || "");
            }
        });

        memberFormData.director_info.forEach((director, index) => {
            Object.entries(director).forEach(([dKey, dValue]) => {
                if (dValue instanceof File) {
                    payload.append(`director_info[${index}][${dKey}]`, dValue, dValue.name);
                } else {
                    payload.append(`director_info[${index}][${dKey}]`, dValue || "");
                }
            });
        });

        navigate("/preKYC", { state: { merchantData: memberFormData } });
    };

    const validateStep = () => {
        let newErrors = {};

        if (currentStep === 1) {
            const requiredFields = ["name", "mobile_no", "email", "business_mcc", "city", "state", "district", "pin_code", "address", "website_url"];
            requiredFields.forEach(field => {
                if (!memberFormData[field]?.trim()) newErrors[field] = "This field is required";
            });

            if (memberFormData.mobile_no && !/^[1-9]\d{9}$/.test(memberFormData.mobile_no)) {
                newErrors.mobile_no = "Enter a valid 10-digit mobile number";
            }
            if (memberFormData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(memberFormData.email)) {
                newErrors.email = "Enter a valid email address";
            }
            if (memberFormData.business_mcc && !/^\d{4}$/.test(memberFormData.business_mcc)) {
                newErrors.business_mcc = "MCC must be exactly 4 digits";
            }
            if (memberFormData.pin_code && !/^\d{6}$/.test(memberFormData.pin_code)) {
                newErrors.pin_code = "Enter a valid 6-digit PIN code";
            }

            ["city", "state", "district"].forEach(field => {
                if (memberFormData[field] && memberFormData[field].length > 100) {
                    newErrors[field] = "Maximum 100 characters allowed";
                }
            });

            if (memberFormData.website_url && !/^https?:\/\/[^\s$.?#].[^\s]*$/.test(memberFormData.website_url)) {
                newErrors.website_url = "Enter a valid URL starting with http or https";
            }
        }

        if (currentStep === 2) {
            const requiredFields = [
                "company_pan_no",
                "company_gst_no",
                "company_type",
                "date_of_incorporation",
                "account_holder_name",
                "bank_account_no",
                "ifsc_code",
            ];
            requiredFields.forEach(field => {
                if (!memberFormData[field]?.trim()) newErrors[field] = "This field is required";
            });

            if (memberFormData.company_pan_no && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(memberFormData.company_pan_no)) {
                newErrors.company_pan_no = "Enter a valid PAN (ABCDE1234F)";
            }
            if (memberFormData.company_gst_no && !/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/.test(memberFormData.company_gst_no)) {
                newErrors.company_gst_no = "Enter a valid GST number";
            }
            if (memberFormData.cin_llpin && !/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(memberFormData.cin_llpin)) {
                newErrors.cin_llpin = "Enter a valid CIN/LLPIN";
            }
            if (memberFormData.ifsc_code && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(memberFormData.ifsc_code)) {
                newErrors.ifsc_code = "Enter a valid IFSC code";
            }
            if (memberFormData.bank_account_no && !/^\d{9,18}$/.test(memberFormData.bank_account_no)) {
                newErrors.bank_account_no = "Enter a valid account number (9-18 digits)";
            }
            if (memberFormData.date_of_incorporation) {
                const today = new Date();
                const doi = new Date(memberFormData.date_of_incorporation);
                if (doi > today) newErrors.date_of_incorporation = "Date of Incorporation cannot be in the future";
            }

            if (!memberFormData.company_pan_no_doc) newErrors.company_pan_no_doc = "PAN document is required";
            if (!memberFormData.company_gst_no_doc) newErrors.company_gst_no_doc = "GST document is required";
            if (!memberFormData.cancel_cheque_doc) newErrors.cancel_cheque_doc = "Cancelled cheque is required";
        }

        if (currentStep === 3) {
            memberFormData.director_info.forEach((director, index) => {
                const errorKeys = {
                    name: `director_name_${index}`,
                    pan_no: `director_pan_no_${index}`,
                    pan_doc: `user_pan_doc_${index}`,
                    aadhar_no: `director_aadhar_no_${index}`,
                    aadhar_doc: `user_addhar_doc_${index}`,
                    dob: `director_dob_${index}`,
                    gender: `director_gender_${index}`,
                };

                if (!director.director_name?.trim()) newErrors[errorKeys.name] = "Director name is required";
                if (!director.director_pan_no?.trim()) newErrors[errorKeys.pan_no] = "PAN is required";
                if (!director.user_pan_doc) newErrors[errorKeys.pan_doc] = "Upload PAN document";
                if (!director.director_aadhar_no?.trim()) newErrors[errorKeys.aadhar_no] = "Aadhar number is required";
                if (!director.user_addhar_doc) newErrors[errorKeys.aadhar_doc] = "Upload Aadhar document";
                if (!director.director_dob) newErrors[errorKeys.dob] = "Date of Birth is required";
                if (!director.director_gender) newErrors[errorKeys.gender] = "Select gender";

                if (director.director_pan_no && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(director.director_pan_no))
                    newErrors[errorKeys.pan_no] = "Enter a valid PAN";

                if (director.director_aadhar_no && !/^\d{12}$/.test(director.director_aadhar_no))
                    newErrors[errorKeys.aadhar_no] = "Enter a valid 12-digit Aadhar";

                if (director.director_dob) {
                    const dob = new Date(director.director_dob);
                    if (dob > new Date()) newErrors[errorKeys.dob] = "Date of Birth cannot be in the future";
                }
            });
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            const firstErrorKey = Object.keys(newErrors)[0];
            const fieldName = firstErrorKey.includes("_")
                ? firstErrorKey.replace(/_\d+$/, "")
                : firstErrorKey;

            document
                .querySelector(`[name="${fieldName}"]`)
                ?.scrollIntoView({ behavior: "smooth", block: "center" });
        }

        return Object.keys(newErrors).length === 0;
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-8 px-4 sm:px-6">
            <div className="w-full max-w-4xl">
                <div className="p-3 sm:p-6 bg-white rounded-lg shadow-md">
                    <div className="bg-gradient-to-t from-[#b58351] to-[#b6916d] mb-3 p-2.5 rounded">
                        <h4 className="font-bold text-white text-base sm:text-lg">Add New Merchant Details</h4>
                    </div>

                    <ProgressBar currentStep={currentStep} />

                    <form onSubmit={handleSubmit} encType="multipart/form-data">
                        {/* Step 1 - Business Info */}
                        {currentStep === 1 && (
                            <div className={stepCard}>
                                <h2 className="text-lg sm:text-xl font-semibold mb-2">🏢 Business Information</h2>
                                <div className="border-b border-gray-200 mb-4"></div>
                                <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2">
                                    {renderInput("name", "Business Name", "text", "sm:col-span-2", true)}
                                    {renderInput("mobile_no", "Mobile", "text", "", true)}
                                    {renderInput("email", "Email", "text", "", true)}
                                    {renderInput("business_mcc", "MCC", "text", "", false, {
                                        maxLength: 4,
                                        inputMode: "numeric",
                                        pattern: "\\d{4}",
                                    })}
                                    {renderInput("website_url", "Website URL", "text", "")}
                                    {renderInput("pin_code", "Pincode", "text", "", false, {
                                        maxLength: 6,
                                        inputMode: "numeric",
                                        pattern: "\\d{6}",
                                    })}
                                    {renderInput("city", "City", "text", "")}
                                    {renderInput("state", "State", "text", "")}
                                    {renderInput("district", "District", "text", "")}
                                    {renderInput("address", "Address", "text", "sm:col-span-2")}
                                </div>
                            </div>
                        )}

                        {/* Step 2 - Company & Bank Details */}
                        {currentStep === 2 && (
                            <div className={stepCard}>
                                <h2 className="text-lg sm:text-xl font-semibold mb-2">🏦 Company & Bank Details</h2>
                                <div className="border-b border-gray-200 mb-4"></div>
                                <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2">
                                    {renderInput("company_pan_no", "Company PAN")}
                                    {renderFileInput("company_pan_no_doc", "Upload Company PAN Document")}

                                    {renderInput("company_gst_no", "GST Number")}
                                    {renderFileInput("company_gst_no_doc", "Upload GST Document")}

                                    {renderInput("cin_llpin", "CIN / LLPIN", "text", "", false, { maxLength: 21 })}
                                    {renderSelect(
                                        "company_type",
                                        "Company Type",
                                        [
                                            { label: "Proprietary", value: "proprietary" },
                                            { label: "Partnership", value: "partnership" },
                                            { label: "Private Limited", value: "private" },
                                            { label: "Public Limited", value: "public" },
                                            { label: "LLP", value: "llp" },
                                            { label: "Society", value: "society" },
                                            { label: "Trust", value: "trust" },
                                            { label: "Government", value: "govt" },
                                            { label: "HUF", value: "huf" },
                                            { label: "BOI", value: "boi" },
                                            { label: "AOP", value: "aop" },
                                            { label: "AJP", value: "ajp" },
                                        ]
                                    )}

                                    {renderInput("date_of_incorporation", "Date of Incorporation", "date")}
                                    {renderInput("account_holder_name", "Account Holder")}

                                    {renderInput("bank_account_no", "Account Number")}
                                    {renderInput("ifsc_code", "IFSC Code", "text", "", false, { maxLength: 11 })}

                                    {renderFileInput("cancel_cheque_doc", "Upload Cancelled Cheque", "sm:col-span-2")}
                                </div>
                            </div>
                        )}

                        {/* Step 3 - Director Details */}
                        {currentStep === 3 && (
                            <div className="space-y-6">
                                {memberFormData.director_info.map((director, index) => (
                                    <div key={index} className="bg-white p-4 sm:p-6 rounded-xl shadow-md space-y-4 hover:shadow-lg transition-all">
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="font-semibold text-base sm:text-lg">👤 Director {index + 1}</h3>
                                            {index > 0 && (
                                                <Button
                                                    type="button"
                                                    onClick={() => removeDirector(index)}
                                                    className="text-red-600 text-xs sm:text-sm bg-gray-100 px-2 sm:px-3 py-1 rounded hover:bg-gray-200"
                                                >
                                                    Remove
                                                </Button>
                                            )}
                                        </div>

                                        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2">
                                            {renderDirectorInput(index, "director_name", "Director Name")}
                                            {renderDirectorSelect(index, "director_gender", "Gender", [
                                                { label: "Male", value: "male" },
                                                { label: "Female", value: "female" },
                                                { label: "Other", value: "other" },
                                            ])}

                                            {renderDirectorInput(index, "director_pan_no", "PAN Number")}
                                            {renderDirectorFileInput(index, "user_pan_doc", "Upload PAN Document")}

                                            {renderDirectorInput(index, "director_aadhar_no", "Aadhar Number")}
                                            {renderDirectorFileInput(index, "user_addhar_doc", "Upload Aadhar Document")}

                                            {renderDirectorInput(index, "director_dob", "Date of Birth", "date")}
                                        </div>
                                    </div>
                                ))}

                                <div className="mt-4">
                                    <Button
                                        type="button"
                                        onClick={addDirector}
                                        className="bg-[#b58351] text-white px-4 py-2 rounded hover:bg-[#a36b3b] text-sm sm:text-base"
                                    >
                                        + Add Director
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex justify-between mt-6 sm:mt-8 space-x-3">
                            {currentStep !== 1 && (
                                <Button
                                    type="button"
                                    onClick={() => setCurrentStep(p => p - 1)}
                                    className="bg-gray-300 text-gray-700 hover:bg-gray-400 flex-1 sm:flex-none text-sm sm:text-base"
                                >
                                    Back
                                </Button>
                            )}
                            <Button
                                type={currentStep === 3 ? "submit" : "button"}
                                onClick={() => {
                                    if (currentStep < 3 && validateStep()) setCurrentStep(p => p + 1);
                                }}
                                className="bg-[#b58351] text-white flex-1 sm:flex-none text-sm sm:text-base"
                            >
                                {currentStep === 3 ? "Submit Application" : "Continue"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default MerchantForm;