import Link from "next/link";
import { toast } from "react-toastify";
import { isPhoneRefusal } from "@/validation/phoneValidation";
import AddPhoneNotice from "@/components/AddPhoneNotice";
import JobTags from "@/components/JobTags";
import { openingNames, shortText } from "@/components/job-details/job-names";
import { jobsData } from "../datasets/jobs-data";
// import { company } from "../public/image/l1/png/feature-brand-1.png";

const FeaturedJobsGridCard = ({
  jobListData,
  createJobApplicantFunction,
  isApplied,
  isSaved,
}: any) => {
  return (
    <>
      {jobListData?.slice(0, 6)?.map((job: any, index: number) => {
        const { title, role } = openingNames(job);
        const summary = shortText(job?.job_summary, 80);
        return (
          <div className="col-12 col-lg-4 h-100 col-md-6" key={job.name}>
            <div className="bg-white rounded-4 mb-9 feature-cardOne-adjustments">
              {/* <div className="d-block mb-7">
                <a href="#">
                  <img src="./image/l1/png/feature-brand-1.png" alt="" />
                </a>
              </div> */}
              <div className="job_title" style={{ maxHeight: "none", height: "auto" }}>
                <h5 className="mt-n4">
                  <Link
                    // href={`/job-details/${job?.name?.replaceAll("/","%2F")}`}
                    href={`/job-details/${encodeURIComponent(job?.name)}`}
                    className=" text-black-2 font-weight-bold"
                  >
                    {title}
                  </Link>
                </h5>
                {role && <p className="font-size-4 text-gray mb-3">{role}</p>}
              </div>
              <JobTags workingModule={job?.working_module} employmentType={job?.employement_type} />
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
                    onClick={async () => {
                      const result = await createJobApplicantFunction(
                        job.designation,
                        job.name,
                        "Apply"
                      );
                      // The portal needs a phone number on the profile to apply.
                      const refusal = result?.data?.message?.error;
                      if (isPhoneRefusal(refusal)) {
                        toast.error(<AddPhoneNotice message={refusal} />, {
                          autoClose: 8000,
                          className: "custom-toast",
                        });
                      } else if (refusal) {
                        toast.error(refusal, { autoClose: 5000, className: "custom-toast" });
                      }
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
      })}
    </>
  );
};

export default FeaturedJobsGridCard;
