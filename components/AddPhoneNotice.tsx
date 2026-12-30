import Link from "next/link";
import React from "react";

/** The portal's "add your phone number" refusal, with the way to the profile page. */
const AddPhoneNotice = ({ message }: { message: string }) => (
  <span>
    {message}{" "}
    <Link href="/profile" className="font-weight-semibold text-primary">
      Go to my profile
    </Link>
  </span>
);

export default AddPhoneNotice;
