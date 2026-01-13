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

    // const stepCard =
    //     "bg-white p-6 rounded-xl shadow-md space-y-4 transition-all duration-500 animate-fadeIn hover:shadow-lg";

    const stepCard =
        "bg-white p-6 rounded-xl shadow-md space-y-4 transition-all duration-500 hover:shadow-lg hover:scale-[1.01] border border-transparent hover:border-[#b58351] animate-fadeIn";

    const fieldWrapper = "flex flex-col justify-start min-h-[45px]";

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

    const handleChange = (e) => {
        const { name } = e.target;
        let value = e.target.value; // use let instead of const

        if (["cin_llpin", "ifsc_code"].includes(name)) {
            value = value.toUpperCase();
        }

        // MCC → only 4 digits
        if (name === "business_mcc" && !/^\d{0,4}$/.test(value)) return;

        // Pincode → only 6 digits
        if (name === "pin_code" && !/^\d{0,6}$/.test(value)) return;

        // Mobile → only digits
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

        if (file) {

            if (!ALLOWED_FILE_TYPES.includes(file.type)) {
                setErrors(prev => ({ ...prev, [name]: "Invalid file type (allowed: JPG, JPEG, PNG, PDF)" }));
                return;
            }
            if (file.size > MAX_FILE_SIZE) {
                setErrors(prev => ({ ...prev, [name]: "File size exceeds 2MB" }));
                return;
            }

            setErrors(prev => ({ ...prev, [name]: null }));
            setMemberFormData(prev => ({ ...prev, [name]: file }));
        }
    };

    const handleDirectorFileChange = (index, e) => {
        const { name, files } = e.target;
        const file = files[0];

        const errorKey = `${name}_${index}`;

        if (file) {
            if (!ALLOWED_FILE_TYPES.includes(file.type)) {
                setMemberFormData(prev => {
                    const updated = [...prev.director_info];
                    updated[index][name] = null; // clear invalid file
                    return { ...prev, director_info: updated };
                });
                setErrors(prev => ({ ...prev, [errorKey]: "Invalid file type (allowed: JPG, JPEG, PNG, PDF)" }));
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                setErrors(prev => ({ ...prev, [errorKey]: "File size exceeds 2MB" }));
                return;
            }

            setErrors(prev => ({ ...prev, [errorKey]: null }));
            setMemberFormData(prev => {
                const updated = [...prev.director_info];
                updated[index][name] = file;
                return { ...prev, director_info: updated };
            });
        } else {
            // file cleared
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
        if (name === "director_pan_no" && value.length > 10) return; // PAN max 10 chars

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

    const renderInput = (name, label, type = "text", colSpan = "", readOnly = false, extraProps = {}) => (
        <div className={`${fieldWrapper} relative ${colSpan} w-full`}>
            <input
                type={type}
                name={name}
                value={memberFormData[name]}
                onChange={handleChange}
                readOnly={readOnly}
                placeholder=" "
                {...extraProps}
                className="
        peer w-full border border-gray-300 rounded-md px-3 pt-5 pb-2 text-sm 
        focus:outline-none focus:ring-1 focus:ring-[#b58351] focus:border-[#b58351] 
        bg-white"
            />
            <label
                className="
        absolute left-3 -top-2 px-1 bg-white text-gray-400 text-sm transition-all
        peer-placeholder-shown:top-5
        peer-focus:-top-2 peer-focus:text-[#b58351]
        peer-not-placeholder-shown:-top-2 peer-not-placeholder-shown:text-[#b58351]
        
      ">
                {label}
            </label>

            {errors[name] && (
                <p className="text-red-500 text-sm mt-1">{errors[name]}</p>
            )}
        </div>
    );


    const renderSelect = (name, label, options = [], colSpan = "") => (
        <div className={`${fieldWrapper} relative ${colSpan} w-full`}>
            <select
                name={name}
                value={memberFormData[name]}
                onChange={handleChange}
                className="
        peer w-full border border-gray-300 rounded-md
        px-3 pt-5 pb-2 pr-8 text-sm bg-white
        focus:outline-none focus:ring-1 focus:ring-[#b58351] focus:border-[#b58351]
        appearance-none
      "
            >
                <option value="" disabled hidden />
                {options.map((opt, i) => (
                    <option key={i} value={opt.value}>{opt.label}</option>
                ))}
            </select>

            {/* Floating label */}
            <label
                className="
        absolute left-3 -top-2 px-1 bg-white text-sm transition-all
        text-gray-400
        peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm
        peer-focus:-top-2 peer-focus:text-[#b58351]
        peer-not-placeholder-shown:-top-2 peer-not-placeholder-shown:text-[#b58351]" >
                {label}
            </label>

            {/* Dropdown arrow */}
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                ▼
            </span>

            {errors[name] && <p className="text-red-500 text-sm mt-1">{errors[name]}</p>}
        </div>
    );

    const renderFileInput = (
    name,
    label,
    colSpan = "",
    onChangeHandler = handleCompanyFileChange
) => {
    const file = memberFormData[name];

    return (
        <div className={`relative ${fieldWrapper} ${colSpan} w-full`}>
            <input
                type="file"
                name={name}
                onChange={onChangeHandler}
                className="
                    peer w-full h-[42px] rounded-md border border-gray-300 bg-white text-sm
                    file:h-full file:px-4 file:rounded-md file:border-0 file:bg-[#b58351] file:text-white
                "
            />

            {/* Floating label top-right */}
            <label className="
                absolute -top-2 right-2 bg-white text-gray-400 text-xs px-1
                transition-all
                peer-focus:text-[#b58351]
                peer-focus:-top-2
            ">
                {label}
            </label>

            {/* Show selected file */}
            {file && (
                <span className="text-xs text-gray-500 mt-1 block">
                    Selected: {file.name}
                </span>
            )}

            {errors[name] && (
                <p className="text-red-500 text-sm mt-1">{errors[name]}</p>
            )}
        </div>
    );
};

 const renderDirectorInput = (index, name, label, type = "text") => (
        <div className={`${fieldWrapper} relative w-full`}>
            <input
                type={type}
                name={name}
                value={memberFormData.director_info[index][name]}
                onChange={(e) => handleDirectorChange(index, e)}
                placeholder=" "
                className="
        peer w-full border border-gray-300 rounded-md px-3 pt-5 pb-2 text-sm
        focus:outline-none focus:ring-1 focus:ring-[#b58351]
      "
            />
            <label className="
      absolute left-3 -top-2 px-1 bg-white text-sm text-gray-400
      peer-placeholder-shown:top-5
      peer-focus:-top-2 peer-focus:text-[#b58351]
      peer-not-placeholder-shown:-top-2 peer-not-placeholder-shown:text-[#b58351]
    ">
                {label}
            </label>
        </div>
    );

    const renderDirectorSelect = (index, name, label, options = []) => (
        <div className={`${fieldWrapper} relative w-full`}>
            <select
                name={name}
                value={memberFormData.director_info[index][name]}
                onChange={(e) => handleDirectorChange(index, e)}
                className="peer w-full border border-gray-300 rounded-md px-3 pt-5 pb-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#b58351]"
            >
                <option value="" disabled hidden />
                {options.map((opt, i) => (
                    <option key={i} value={opt.value}>{opt.label}</option>
                ))}
            </select>
            <label className="absolute left-3 -top-2 px-1 bg-white text-sm text-gray-400
            peer-placeholder-shown:top-5 peer-focus:-top-2 peer-focus:text-[#b58351]">
                {label}
            </label>
        </div>
    );

   const renderDirectorFileInput = (index, name, label) => {
    const file = memberFormData.director_info[index][name];
    const errorKey = `${name}_${index}`;

    return (
        <div className={`relative ${fieldWrapper} w-full`}>
            <input
                type="file"
                name={name}
                onChange={(e) => handleDirectorFileChange(index, e)}
                className="
                    peer w-full h-[42px] rounded-md border border-gray-300 bg-white text-sm
                    file:h-full file:px-4 file:rounded-md file:border-0 file:bg-[#b58351] file:text-white
                "
            />

            {/* Floating label top-right */}
            <label className="
                absolute -top-2 right-2 bg-white text-gray-400 text-xs px-1
                transition-all
                peer-focus:text-[#b58351]
                peer-focus:-top-2
            ">
                {label}
            </label>

            {file && (
                <span className="text-xs text-gray-500 mt-1 block">
                    Selected: {file.name}
                </span>
            )}

            {errors[errorKey] && (
                <p className="text-red-500 text-sm mt-1">{errors[errorKey]}</p>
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
        if (currentStep !== 1) return; // Only run on Step 1

        const interval = setInterval(() => {
            refetch().then((res) => {
                if (res?.data?.status) {
                    updateBackendFields(res.data.data);
                }
            });
        }, 10000); // every 10 seconds

        return () => clearInterval(interval); // cleanup on step change
    }, [currentStep, refetch, updateBackendFields]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateStep()) return;

        const payload = new FormData();

        // Append main fields
        Object.entries(memberFormData).forEach(([key, value]) => {
            if (key === "director_info") return;

            if (value instanceof File) {
                payload.append(key, value, value.name);
            } else {
                payload.append(key, value || "");
            }
        });

        // Append director info
        memberFormData.director_info.forEach((director, index) => {
            Object.entries(director).forEach(([dKey, dValue]) => {
                if (dValue instanceof File) {
                    payload.append(`director_info[${index}][${dKey}]`, dValue, dValue.name);
                } else {
                    payload.append(`director_info[${index}][${dKey}]`, dValue || "");
                }
            });
        });
        // Debug
        for (let [key, value] of payload.entries()) {
            console.log(key, value);
        }
        // Now you can send payload to API or navigate
        navigate("/preKYC", { state: { merchantData: memberFormData } });
    };

    /* Step validation with field-specific checks */
    const validateStep = () => {
        let newErrors = {};

        if (currentStep === 1) {
            // Step 1: Business Info
            const requiredFields = ["name", "mobile_no", "email", "business_mcc", "city", "state", "district", "pin_code", "address", "website_url"];
            requiredFields.forEach(field => {
                if (!memberFormData[field]?.trim()) newErrors[field] = "This field is required";
            });

            // Format validations
            if (memberFormData.mobile_no && !/^[1-9]\d{9}$/.test(memberFormData.mobile_no)) {
                newErrors.mobile_no = "Enter a valid 10-digit mobile number starting with 1-9";
            }
            if (memberFormData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(memberFormData.email)) {
                newErrors.email = "Enter a valid email address";
            }
            // MCC validation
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
            // Required Fields (already exists)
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

            // Company PAN & GST
            if (memberFormData.company_pan_no && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(memberFormData.company_pan_no)) {
                newErrors.company_pan_no = "Enter a valid PAN (ABCDE1234F)";
            }
            if (memberFormData.company_gst_no && !/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/.test(memberFormData.company_gst_no)) {
                newErrors.company_gst_no = "Enter a valid GST number";
            }

            // CIN validation (optional)
            if (memberFormData.cin_llpin && !/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(memberFormData.cin_llpin)) {
                newErrors.cin_llpin = "Enter a valid CIN/LLPIN";
            }

            // IFSC validation
            if (memberFormData.ifsc_code && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(memberFormData.ifsc_code)) {
                newErrors.ifsc_code = "Enter a valid IFSC code";
            }

            // Bank account number validation
            if (memberFormData.bank_account_no && !/^\d{9,18}$/.test(memberFormData.bank_account_no)) {
                newErrors.bank_account_no = "Enter a valid account number (9-18 digits)";
            }

            // Date of Incorporation (cannot be future date)
            if (memberFormData.date_of_incorporation) {
                const today = new Date();
                const doi = new Date(memberFormData.date_of_incorporation);
                if (doi > today) newErrors.date_of_incorporation = "Date of Incorporation cannot be in the future";
            }

            // File validations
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
        <div className="p-6 bg-gray-50 rounded-lg shadow-md">
            <div className="bg-gradient-to-t from-[#b58351] to-[#b6916d] mb-3 p-2.5 rounded">
                <h4 className="font-bold text-white text-lg">Add New Merchant Details</h4>
            </div>

            <ProgressBar currentStep={currentStep} />

            <form onSubmit={handleSubmit} encType="multipart/form-data">
                {/* Step 1 - Business Info */}
                {currentStep === 1 && (
                    <div className={stepCard}>
                        <h2 className="text-xl font-semibold mb-2">🏢 Business Information</h2>
                        <div className="border-b border-gray-200 mb-4"></div>
                        <div className="grid gap-6 md:grid-cols-2">
                            {renderInput("name", "Business Name", "text", "md:col-span-2", true)}
                            {renderInput("mobile_no", "Mobile", "text", "")}
                            {renderInput("email", "Email", "text", "")}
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
                            {renderInput("address", "Address", "text", "md:col-span-2")}
                        </div>
                    </div>
                )}

                {/* Step 2 - Company & Bank Details */}
                {currentStep === 2 && (
                    <div className={stepCard}>
                        <h2 className="text-xl font-semibold mb-2">🏦 Company & Bank Details</h2>
                        <div className="border-b border-gray-200 mb-4"></div>
                        <div className="grid gap-6 md:grid-cols-2">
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

                            {renderFileInput("cancel_cheque_doc", "Upload Cancelled Cheque", "md:col-span-2")}
                        </div>
                    </div>
                )}

                {/* Step 3 - Director Details */}
                {currentStep === 3 && (
                    <div className="space-y-6">
                        {memberFormData.director_info.map((director, index) => (
                            <div key={index} className="bg-white p-6 rounded-xl shadow-md space-y-4 hover:shadow-lg transition-all">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-semibold text-lg">👤 Director {index + 1}</h3>
                                    {index > 0 && (
                                        <Button
                                            type="button"
                                            onClick={() => removeDirector(index)}
                                            className="text-red-600 text-sm bg-gray-100 px-3 py-1 rounded hover:bg-gray-200"
                                        >
                                            Remove
                                        </Button>
                                    )}
                                </div>

                                <div className="grid gap-6 md:grid-cols-2">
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
                                className="bg-[#b58351] text-white px-4 py-2 rounded hover:bg-[#a36b3b]"
                            >
                                + Add Director
                            </Button>
                        </div>
                    </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-8">
                    {currentStep !== 1 && (
                        <Button
                            type="button"
                            onClick={() => setCurrentStep(p => p - 1)}
                            className="bg-gray-300 text-gray-700 hover:bg-gray-400"
                        >
                            Back
                        </Button>
                    )}
                    <Button
                        type={currentStep === 3 ? "submit" : "button"}
                        onClick={() => {
                            if (currentStep < 3 && validateStep()) setCurrentStep(p => p + 1);
                        }}
                        className="bg-[#b58351] text-white"
                    >
                        {currentStep === 3 ? "Submit Application" : "Continue"}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default MerchantForm;


