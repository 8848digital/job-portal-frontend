import React, { useState } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import useProfileQuery from "@/hooks/profile_hooks";
import { applied_jobs_data } from "../../datasets/applied-jobs";
import Link from "next/link";
import ErrorNotice from "@/components/ErrorNotice";
import ProfileInfoCard from "@/cards/profile-info-card";
import AppliedJobsCard from "@/cards/applied-jobs-card";
import ProfileJobsCard from "@/cards/profile-jobs-card";
import Loader from "react-loader-spinner";
import JobsGridCard from "@/cards/jobs-grid-card";
import FeaturedJobsGridCard from "@/cards/featured-jobs-grid-card";
import useMyApplications from "@/hooks/candidate/my-applications-hook";

const ProfileMasterNew = () => {
  const { profileQuery, appliedJobsQuery, savedJobsQuery, fetchProfileData, fetchAppliedJobsData, fetchSavedJobsData } = useProfileQuery();
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  // Status, interview times and offer of each application, when the portal has them.
  const myApplications = useMyApplications();

  return (
    <div className="bg-default-2 pt-8 pt-lg-8 pb-7 pb-lg-23 profile-wrapper">
      <div className="container">
        <div className="row">
          <div className="col-12 mt-8 dark-mode-texts">
            <div className="mb-9">
              <Link href="/" className="d-flex align-items-center ml-4">
                <i className="icon icon-small-left bg-white circle-40 mr-5 font-size-7 text-black font-weight-bold shadow-8"></i>
                <span className="text-uppercase font-size-3 font-weight-bold text-gray">
                  Back
                </span>
              </Link>
            </div>
          </div>
        </div>

        <div className="row profile-container">
          {/* sidebar starts */}
          <div className="col-12 col-xl-4 col-lg-4 col-md-12 col-xs-10 mb-11 mb-lg-0">
            <div className="mr-0 mr-xl-17">
              <div className="pl-lg-5">
                <div>
                  {profileQuery.isLoading ? (
                    <div
                      className="spinner-border text-success text-center"
                      role="status"
                    >
                      <span className="sr-only">Loading...</span>
                    </div>
                  ) : profileQuery.error ? (
                    <ErrorNotice message={profileQuery.error} onRetry={fetchProfileData} />
                  ) : (
                    <ProfileInfoCard
                      isLoading={profileQuery.isLoading}
                      data={profileQuery.data}
                      error={profileQuery.error}
                      onRefresh={fetchProfileData}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
          {/* sidebar ends */}
          <div className="col-12 col-xl-8 col-lg-8 ms-3 profile-applies">
            <div className="mb-5">
              <div>
                <h4>Applied Jobs</h4>
                {/* Said only when both lists have loaded and are empty: an application HR added is only in the second. */}
                {!appliedJobsQuery.isLoading && !appliedJobsQuery.error && !(appliedJobsQuery.data && appliedJobsQuery.data.length > 0) &&
                  !myApplications.isLoading && myApplications.applications.length === 0 && (
                  <div>
                    <p>You have not applied for any job yet. <Link className="text-primary" href="/jobs">Browse jobs</Link></p>
                  </div>
                )}
                {myApplications.error && (
                  <p className="font-size-3 text-gray" role="status">
                    We could not load the latest news on your applications.{" "}
                    <button
                      type="button"
                      className="btn btn-link p-0 font-size-3 align-baseline"
                      style={{ minWidth: 0, height: "auto", lineHeight: 1.5 }}
                      onClick={myApplications.retry}
                      disabled={myApplications.isLoading}
                    >
                      Try again
                    </button>
                  </p>
                )}
                <div className="row">
                  {appliedJobsQuery.isLoading ? (
                    <div
                      className="spinner-border text-success  text-center"
                      role="status"
                    >
                      <span className="sr-only">Loading...</span>
                    </div>
                  ) : appliedJobsQuery.error ? (
                    <div className="col-12">
                      <ErrorNotice message={appliedJobsQuery.error} onRetry={fetchAppliedJobsData} />
                    </div>
                  ) : (
                    <ProfileJobsCard
                      isLoading={appliedJobsQuery.isLoading}
                      data={appliedJobsQuery.data}
                      error={appliedJobsQuery.error}
                      applications={myApplications.applications}
                      onApplicationsChanged={myApplications.refresh}
                    />
                  )}
                </div>
              </div>

              <div>
                <h4 className="mt-5">Saved Jobs</h4>
                {savedJobsQuery.isLoading || savedJobsQuery.error || (savedJobsQuery.data && savedJobsQuery.data.length > 0) ? (
                  <div className="row">
                    {savedJobsQuery.isLoading ? (
                      <div className="spinner-border text-success text-center" role="status">
                        <span className="sr-only">Loading...</span>
                      </div>
                    ) : savedJobsQuery.error ? (
                      <div className="col-12">
                        <ErrorNotice message={savedJobsQuery.error} onRetry={fetchSavedJobsData} />
                      </div>
                    ) : (
                      <ProfileJobsCard
                        isLoading={savedJobsQuery.isLoading}
                        data={savedJobsQuery.data}
                        error={savedJobsQuery.error}
                      />
                    )}
                  </div>
                ) : (
                  <div>
                    <p>You have not saved any jobs yet. <Link className="text-primary" href="/jobs">Browse jobs</Link></p>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileMasterNew;
