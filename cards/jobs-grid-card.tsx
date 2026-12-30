import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";
import { get_access_token } from "@/store/slices/auth_slice/login_slice";
import { useRouter } from "next/router";
import ApplyJobModal from "@/components/ApplyJobModal";
import JobTags from "@/components/JobTags";
import { openingNames, shortText } from "@/components/job-details/job-names";

// import { company } from "../public/image/l1/png/feature-brand-1.png";

const JobsGridCard = ({
  jobsData,
  createJobApplicantFunction,
  isApplied,
  isSaved,
}: any) => {
  const router = useRouter();
  const authState = useSelector(get_access_token);
  const token = authState?.token ?? "";

  const [activeJob, setActiveJob] = useState<{ designation: string; name: string; title: string } | null>(null);
  return (
    <>
      {jobsData?.length > 0 ? (
        jobsData?.map((job: any, index: number) => {
          const { title, role } = openingNames(job);
          const summary = shortText(job?.job_summary, 80);
          return (
            <div className="col-12 col-lg-6 mb-9" key={index}>
              <div className="bg-white rounded-4 mb-9 feature-cardOne-adjustments feature-job-cardOne-adjustments" style={{ position: "relative" }}>
                <div className="job_title" style={{ maxHeight: "none", height: "auto", marginBottom: "16px" }}>
                  <h2 className="mt-n4 mb-0">
                    <Link
                      href={`/job-details/${encodeURIComponent(job?.name)}`}
                      className="font-size-6 text-black-2 font-weight-bold"
                    >
                      {title}
                    </Link>
                  </h2>
                  {role && <p className="font-size-4 text-gray mt-2 mb-0">{role}</p>}
                </div>
                <JobTags className="mt-3" workingModule={job?.working_module} employmentType={job?.employement_type} />

                <div className="job_summary">
                  {summary && <p className="font-size-4 text-gray">{summary}</p>}
                </div>
                <div className="card-btn-group">
                  {isApplied?.(job) ? (
                    <a
                      className={`btn btn-green text-uppercase btn-medium rounded-3 disabled`}
                    >
                      Applied
                    </a>
                  ) : (
                    <a
                      className={`btn btn-green text-uppercase btn-medium rounded-3  `}
                      onClick={() => {
                        if (!token) {
                          router.push("/login");
                          return;
                        }
                        setActiveJob({ designation: job.designation, name: job.name, title });
                      }}
                    >
                      Apply Now
                    </a>
                  )}

                  {isSaved?.(job) ? (
                    <a
                      className={`btn btn-outline-mercury text-black-2 text-uppercase btn-medium rounded-3  disabled`}
                    >
                      <i className="icon icon-bookmark-2 font-weight-bold mr-4 font-size-4"></i>{" "}
                      Saved
                    </a>
                  ) : (
                    <>
                      <a
                        className="btn btn-outline-mercury text-black-2 text-uppercase btn-medium rounded-3"
                        onClick={() =>
                          createJobApplicantFunction(
                            job.designation,
                            job.name,
                            "Save"
                          )
                        }
                      >
                        <i className="icon icon-bookmark-2 font-weight-bold mr-4 font-size-4"></i>{" "}
                        Save it
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <>
          {" "}
          <img
            src="/image/no-data.jpg"
            width="100%"
            height="75%"
            style={{ margin: "8px" }}
          />
        </>
      )}
      <ApplyJobModal
        show={activeJob !== null}
        onClose={() => setActiveJob(null)}
        designation={activeJob?.designation || ""}
        title={activeJob?.title}
        jobName={activeJob?.name || ""}
        createJobApplicantFunction={createJobApplicantFunction}
      />
    </>
  );
};

export default JobsGridCard;
