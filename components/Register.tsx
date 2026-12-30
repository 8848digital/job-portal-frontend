import React, { useRef, useState } from "react";
import { Formik, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import { ACCOUNT_EXISTS, GENERIC_ERROR } from "@/services/api/portal-message";
import { Form as BootstrapForm, Button } from "react-bootstrap";
import Link from "next/link";
import { toast } from "react-toastify";

import RegisterPost from "@/services/api/auth_api/register_api";
import { useRouter } from "next/router";
import UploadFileApi from "@/services/api/auth_api/upload_file_api";
import { PHONE_INVALID, isValidPhone } from "@/validation/phoneValidation";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

const SignupValidationSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
  name: Yup.string().required("Name is required"),
  phone_number: Yup.string()
    .required("Mobile Number is required")
    .test("phone-format", PHONE_INVALID, (value) => isValidPhone(value)),
  city: Yup.string().required("City is required"),
  resume: Yup.mixed().required("Resume attachment is required"),
});

const Register: React.FC = () => {
  const router = useRouter();
  const [uploadResponse, setUploadResponse] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [accountExists, setAccountExists] = useState(false);
  const [errForFileSizeExceedingLength, setErrForFileSizeExceedingLength] =
    useState<boolean>(false);
  const [errorInUploadingFile, setErrorInUploadingFile] =
    useState<string>("");

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSelectedFile: any = e.target.files?.[0];
    if (!newSelectedFile) return;
    const fileSizeInBytes = newSelectedFile.size;
    // 1048576 = since we are converting into mb i.e 1024*1024=1048576, if it would have been in kb then divide by 1024
    const fileSizeInMegabytes = fileSizeInBytes / 1048576;
    if (fileSizeInMegabytes > 1) {
      setErrForFileSizeExceedingLength(true);
      setErrorInUploadingFile("");
    } else {
      setErrForFileSizeExceedingLength(false);
      setErrorInUploadingFile("");
      try {
        const response = await UploadFileApi({ file: newSelectedFile });
        // A refused file also answers 200, without a file_url.
        if (response?.msg === "success" && response.file_url) {
          setUploadResponse(response.file_url);
          setSelectedFile(newSelectedFile);
        } else {
          setErrorInUploadingFile(response?.error || GENERIC_ERROR);
        }
      } catch (error) {
        setErrorInUploadingFile(GENERIC_ERROR);
      }
    }
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setUploadResponse("");
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <>
      <div className="bg-white overflow-hidden register-wrapper shadow-lg">
        <div className="row">
          <div className="col-lg-12 col-md-12">
            <div className="bg-white-2 h-100 p-5">
              <div className="pb-7 text-center">
                <h5>Sign Up</h5>
              </div>
              <Formik
                initialValues={{
                  email: "",
                  password: "",
                  name: "",
                  phone_number: "",
                  city: "",
                  resume: uploadResponse || "",
                }}
                validationSchema={SignupValidationSchema}
                onSubmit={async (values) => {
                  setAccountExists(false);
                  try {
                    // The stored address is the one the upload answered, not a path built
                    // from the name of the file on the visitor's computer.
                    const response = await RegisterPost({
                      ...values,
                      resume: uploadResponse || values.resume,
                    });
                    if (response?.msg === "success") {
                      toast.success("Registration successful", {
                        autoClose: 3000,
                        className: "custom-toast",
                      });
                      router.push("/login");
                    } else if (response?.error === ACCOUNT_EXISTS) {
                      setAccountExists(true);
                    } else {
                      toast.error(response?.error || GENERIC_ERROR, {
                        autoClose: 5000,
                        className: "custom-toast",
                      });
                    }
                  } catch (error) {
                    toast.error(GENERIC_ERROR, { className: "custom-toast" });
                  }
                }}
              >
                {({ setFieldValue, values, errors, touched }) => (
                  <Form>
                    <div className="row">
                      <div className="col-12">
                        <div className="form-group">
                          <label
                            htmlFor="email"
                            className="font-size-4 text-black-2 font-weight-semibold line-height-reset"
                          >
                            E-mail
                          </label>
                          <TextField
                            type="email"
                            className="w-100"
                            name="email"
                            value={values.email}
                            onChange={(e) =>
                              setFieldValue("email", e.target.value)
                            }
                            error={touched.email && Boolean(errors.email)}
                            helperText={touched.email ? errors.email : ""}
                          />
                        </div>
                        <div className="form-group">
                          <label
                            htmlFor="password"
                            className="font-size-4 text-black-2 font-weight-semibold line-height-reset"
                          >
                            Password
                          </label>
                          <TextField
                            type={showPassword ? "text" : "password"}
                            className="w-100"
                            name="password"
                            value={values.password}
                            onChange={(e) =>
                              setFieldValue("password", e.target.value)
                            }
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={togglePasswordVisibility}
                                  >
                                    {showPassword ? (
                                      <VisibilityIcon />
                                    ) : (
                                      <VisibilityOffIcon />
                                    )}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            }}
                            error={touched.password && Boolean(errors.password)}
                            helperText={touched.password ? errors.password : ""}
                          />
                        </div>
                        <div className="form-group">
                          <label
                            htmlFor="password"
                            className="font-size-4 text-black-2 font-weight-semibold line-height-reset"
                          >
                            Name
                          </label>
                          <TextField
                            type="text"
                            className="w-100"
                            name="name"
                            value={values.name}
                            onChange={(e) =>
                              setFieldValue("name", e.target.value)
                            }
                            error={touched.name && Boolean(errors.name)}
                            helperText={touched.name ? errors.name : ""}
                          />
                        </div>
                        <div className="form-group">
                          <label
                            htmlFor="phone_number"
                            className="font-size-4 text-black-2 font-weight-semibold line-height-reset"
                          >
                            Phone Number
                          </label>
                          <TextField
                            type="tel"
                            className="w-100"
                            name="phone_number"
                            required
                            autoComplete="tel"
                            value={values.phone_number}
                            onChange={(e) =>
                              setFieldValue("phone_number", e.target.value)
                            }
                            error={
                              touched.phone_number &&
                              Boolean(errors.phone_number)
                            }
                            helperText={
                              touched.phone_number ? errors.phone_number : ""
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label
                            htmlFor="city"
                            className="font-size-4 text-black-2 font-weight-semibold line-height-reset"
                          >
                            City
                          </label>
                          <TextField
                            type="text"
                            className="w-100"
                            label="Enter City"
                            name="city"
                            value={values.city}
                            onChange={(e) =>
                              setFieldValue("city", e.target.value)
                            }
                            error={touched.city && Boolean(errors.city)}
                            helperText={touched.city ? errors.city : ""}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="attachResume" className="mb-3">
                            Attach Resume
                          </label>
                          {selectedFile ? (
                            <div className="selected-file">
                              <span>{selectedFile.name}</span>
                              <span
                                className="delete-file"
                                onClick={clearSelectedFile}
                                style={{ cursor: "pointer", marginLeft: "5px" }}
                              >
                                <i className="fas fa-times-circle text-red"></i>
                              </span>
                            </div>
                          ) : (
                            <div className="file file--upload">
                              <label htmlFor="input-file">
                                <i className="fas fa-upload"></i>Upload
                              </label>
                              <input
                                id="input-file"
                                type="file"
                                ref={fileInputRef}
                                onChange={(e) => {
                                  handleFileSelect(e);
                                  const fileName = e.target.files?.[0]?.name;
                                  const filePath = `/files/${fileName}`;
                                  setFieldValue("resume", filePath);
                                }}
                              />
                            </div>
                          )}
                          <ErrorMessage
                            name="resume"
                            component="div"
                            className="error_message"
                          />
                          {errForFileSizeExceedingLength && (
                            <p
                              className="text-danger"
                              style={{ fontSize: "14px" }}
                            >
                              Please upload file less than 1 MB.
                            </p>
                          )}
                          {errorInUploadingFile && (
                            <p
                              className="text-danger"
                              style={{ fontSize: "14px" }}
                              role="alert"
                            >
                              {errorInUploadingFile}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="col-12 text-center">
                        {accountExists && (
                          <div className="alert alert-warning font-size-4" role="alert">
                            {ACCOUNT_EXISTS}{" "}
                            <Link href="/forgot-password" className="text-primary">
                              Set a new password
                            </Link>
                          </div>
                        )}
                        <div className="form-group mb-8">
                          <Button
                            type="submit"
                            variant="primary"
                            className="w-50 rounded-5 text-uppercase"
                            disabled={uploadResponse === "" ? true : false}
                          >
                            Sign Up
                          </Button>
                        </div>
                        <p className="font-size-4 text-center heading-default-color">
                          Already have an account?{" "}
                          <Link href="/login" className="text-primary">
                            Log in
                          </Link>
                        </p>
                      </div>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Register;
