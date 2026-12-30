import Link from "next/link";
import { job_details_data } from "../../datasets/job-details";
import { APIDataTypes } from "@/interfaces/api-data-types";
import { FIELDS } from "@/services/config/app-config";
import { useState } from "react";
import { useSelector } from "react-redux";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";
import { useRouter } from "next/router";
import ApplyJobModal from "@/components/ApplyJobModal";
import JobSectionsView, {
  hasSectionContent,
} from "@/components/job-details/job-sections";
import JobDescriptionHtml from "@/components/job-details/job-description-html";
import { openingMatcher, openingNames, valuesOf } from "@/components/job-details/job-names";
import useMyApplications from "@/hooks/candidate/my-applications-hook";
import ApplicationProgress from "@/components/candidate/ApplicationProgress";

const JobDetailMaster = ({
  isLoading,
  data,
  error,
  appliedJobsQuery,
  savedJobsQuery,
  createJobApplicantFunction,
}: any) => {
  const router = useRouter();
  const authState = useSelector(get_access_token);
  const token = authState?.token ?? "";

  const [showApplyModal, setShowApplyModal] = useState(false);
  // The candidate's own application for this opening, when the portal reports one.
  const myApplications = useMyApplications();
  const openingName = data?.message?.data?.name;
  const myApplication =
    typeof openingName === "string" && openingName !== ""
      ? myApplications.applications.find(
          (item) => item.job_title === openingName
        )
      : undefined;
  const job = data?.message?.data;
  const { title, role } = openingNames(job);
  const isApplied = openingMatcher(appliedJobsQuery)(job);
  const isSaved = openingMatcher(savedJobsQuery)(job);
  // What the portal does not say about the opening is left out of the page.
  const facts = [
    { icon: "fas fa-dollar-sign", text: "As per Industry standard" },
    { icon: "fas fa-briefcase", text: valuesOf(job?.employement_type).join(" / ") },
    { icon: "fas fa-map-marker-alt", text: valuesOf(job?.working_module).join(" / ") },
  ].filter((fact) => fact.text !== "");
  const softSkills = valuesOf(job?.soft_skills);
  const technicalSkills = valuesOf(job?.technical_skills);
  const returnFormattedDate = (raw_date: any) => {
    const splitDate: any = raw_date?.split(" ");
    const options: any = { year: "numeric", month: "long", day: "numeric" };
    const formattedDate = new Date(splitDate).toLocaleDateString(
      "en-US",
      options
    );
    return formattedDate;
  };
  return (
    <div>
      <div className="jobDetails-section bg-default-1 pt-22 pt-lg-22 pb-xl-25 pb-12">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-xl-10 col-lg-11 mt-5 ml-xxl-32 ml-xl-15 dark-mode-texts">
              <div className="mb-9 back-job-container">
                <Link href="/jobs" className="d-flex align-items-center ml-4">
                  {" "}
                  <i className="icon icon-small-left bg-white circle-40 mr-5 font-size-7 text-black font-weight-bold shadow-8"></i>
                  <span className="text-uppercase font-size-3 font-weight-bold text-gray">
                    Back to view jobs
                  </span>
                </Link>
              </div>
            </div>

            <div className="col-xl-9 col-lg-11 mb-8 px-xxl-15 px-xl-0">
              <div className="bg-white rounded-4 border border-mercury shadow-9">
                {/* job opening data main starts*/}
                <div className="pt-9 pl-sm-9 pl-5 pr-sm-9 pr-5 pb-8 border-bottom border-width-1 border-default-color light-mode-texts">
                  <div className="row align-items-center">
                    <div className="col-md-6">
                      {/* media start */}
                      <div className="media align-items-center">
                        {/* media texts start */}
                        <div>
                          <h3 className="font-size-6 mb-0">
                            {title}
                          </h3>
                          {role && <p className="font-size-4 text-black-2 mb-0">{role}</p>}
                          <span className="font-size-3 text-gray line-height-2">
                            8848 Digital LLP
                          </span>
                        </div>
                        {/* media texts end */}
                      </div>
                      {/* media end */}
                    </div>
                    <div className="col-md-4 text-right pt-7 pt-md-0 mt-md-n1">
                      {/* media date start */}
                      <div className="media justify-content-md-end">
                        <p className="font-size-4 text-gray mb-0">
                          {job?.modified && returnFormattedDate(job.modified)}
                        </p>
                      </div>
                      {/* media date end */}
                    </div>
                  </div>
                  <div className="row pt-9">
                    <div className="col-12">
                      {/* card-btn-group start */}
                      <div className="card-btn-group">
                        {isApplied ? (
                          <>
                            <a
                              className={`btn btn-green text-uppercase btn-medium rounded-3 w-180 mr-4 mb-5 disabled`}
                            >
                              Applied
                            </a>
                          </>
                        ) : (
                          <>
                            {" "}
                            <a
                              className="btn btn-green text-uppercase btn-medium rounded-3 w-180 mr-4 mb-5"
                              onClick={() => {
                                if (!token) {
                                  router.push("/login");
                                  return;
                                }
                                setShowApplyModal(true);
                              }}
                            >
                              Apply to this job
                            </a>
                          </>
                        )}

                        {isSaved ? (
                          <a
                            className={`btn btn-outline-mercury text-black-2 text-uppercase h-px-48 rounded-3 mb-5 px-5 disabled`}
                          >
                            <i className="icon icon-bookmark-2 font-weight-bold mr-4 font-size-4"></i>{" "}
                            Saved
                          </a>
                        ) : (
                          <>
                            <a
                              className="btn btn-outline-mercury text-black-2 text-uppercase h-px-48 rounded-3 mb-5 px-5"
                              onClick={() =>
                                createJobApplicantFunction(
                                  data?.message?.data?.designation,
                                  data?.message?.data?.name,
                                  "Save"
                                )
                              }
                            >
                              <i className="icon icon-bookmark-2 font-weight-bold mr-4 font-size-4"></i>{" "}
                              Save Job
                            </a>
                          </>
                        )}
                      </div>
                      {/* card-btn-group end */}
                    </div>
                  </div>
                  {myApplication && (
                    <div className="row">
                      <div className="col-12">
                        <h4 className="font-size-5 text-black-2 mb-4">
                          Your application
                        </h4>
                        <ApplicationProgress
                          application={myApplication}
                          onChanged={myApplications.refresh}
                        />
                      </div>
                    </div>
                  )}
                </div>
                {/* job opening data main ends */}

                <div className="job-details-content pt-8 pl-sm-9 pl-6 pr-sm-9 pr-6 pb-6 border-bottom border-width-1 border-default-color light-mode-texts">
                  <div className="row mb-7">
                    {facts.map((fact) => (
                      <div className="col-md-4 mb-md-0 mb-6" key={fact.icon}>
                        <div className="media justify-content-md-start">
                          <div className="image mr-5">
                            <div className="circle-icon">
                              <i className={fact.icon}></i>
                            </div>
                          </div>
                          <div style={{ paddingTop: "4px" }}>
                            <p className="font-weight-semibold font-size-4 text-black mb-0">
                              {fact.text}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="row">
                    {softSkills.length > 0 && (
                      <div className="col-md-4 mb-lg-0 mb-10">
                        <div className="tags">
                          <p className="font-size-4 text-gray mb-0">Soft Skill</p>
                          <ul className="list-unstyled mr-n3 mb-0">
                            {softSkills.map((skill) => (
                              <li className="d-block font-size-4 text-black-2 mt-2" key={skill}>
                                <span className="d-inline-block mr-2">•</span>
                                {skill}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                    {technicalSkills.length > 0 && (
                      <div className="col-md-4 mb-lg-0 mb-8">
                        <div className="tags">
                          <p className="font-size-4 text-black mb-3">
                            Technical Skill
                          </p>
                          <ul className="d-flex list-unstyled flex-wrap pr-sm-25 pr-md-0">
                            {technicalSkills.map((skill) => (
                              <li
                                className="bg-regent-opacity-15 mr-3 h-px-33 text-center flex-all-center rounded-3 px-5 font-size-3 text-black-2 mt-2"
                                key={skill}
                              >
                                {skill}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="job-details-content pt-8 pl-sm-9 pl-6 pr-sm-9 pr-6 pb-10 light-mode-texts">
                  <div className="row">
                    <div className="col-xl-11 col-md-12 pr-xxl-9 pr-xl-10 pr-lg-20">
                      <div className="">
                        {/* <p className="font-size-4 font-weight-semibold text-black-2 mb-7">
                          Job Description
                        </p> */}
                        {(data?.message?.data?.has_assessment === true ||
                          data?.message?.data?.has_assessment === 1) && (
                          <p
                            className="alert alert-info font-size-4 py-4 mb-7"
                            role="note"
                          >
                            Applicants for this role receive an online
                            assessment by email after applying.
                          </p>
                        )}
                        {hasSectionContent(data?.message?.data?.sections) ? (
                          <JobSectionsView
                            sections={data?.message?.data?.sections}
                          />
                        ) : (
                          <JobDescriptionHtml
                            html={data?.message?.data?.[FIELDS.description]}
                            lines={data?.message?.data?.description_text}
                          />
                        )}
                        {/* <p className="font-size-4 text-black-2 mb-7">
                          {data?.message?.data?.custom_job_description}
                        </p> */}
                      </div>

                      {isApplied ? (
                        <>
                          <a
                            className={`btn btn-green text-uppercase btn-medium rounded-3 w-180 mr-4 mb-5 disabled`}
                          >
                            Applied
                          </a>
                        </>
                      ) : (
                        <>
                          {" "}
                          <a
                            className="btn btn-green text-uppercase btn-medium rounded-3 w-180 mr-4 mb-5"
                            onClick={() => {
                              if (!token) {
                                router.push("/login");
                                return;
                              }
                              setShowApplyModal(true);
                            }}
                          >
                            Apply to this job
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ApplyJobModal
        show={showApplyModal}
        onClose={() => {
          setShowApplyModal(false);
          myApplications.refresh();
        }}
        designation={data?.message?.data?.designation || ""}
        title={title}
        jobName={data?.message?.data?.name || ""}
        createJobApplicantFunction={createJobApplicantFunction}
      />
    </div>
  );
};

export default JobDetailMaster;
