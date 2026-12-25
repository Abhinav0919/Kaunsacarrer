import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { supportEmail } from "@/lib/format";

export const metadata: Metadata = { title: "Terms of use" };
const a = "font-semibold text-brand underline underline-offset-4";

export default function Terms() {
  const email = supportEmail();
  return (
    <LegalPage title="Terms of use" updated="25 December 2026" intro="The rules for using KaunsaCareer, in plain words. By creating an account or booking a plan you agree to them."
      sections={[
        { h: "What KaunsaCareer does", body: [
          "KaunsaCareer gives students in India a college predictor, information on colleges, degrees and exams, a community, a jobs board, and paid counselling plans.",
          "We are not part of JoSAA, CSAB, UPTAC, MCC, NTA or any college. Seats are given only by the official counselling authorities."] },
        { h: "Predictions are estimates", body: [
          "The predictor compares your rank with closing ranks from past counselling rounds. Those ranks change every year with the number of seats, students and choices. A result marked Safe, Likely or Reach does not promise admission.",
          "Fees, dates and eligibility rules on this site can go out of date. Check the official website before you pay a fee, lock choices or miss a deadline."] },
        { h: "Your account", body: [
          "Sign up with your own phone number and give correct details. If you are under 18, ask a parent or guardian to read these terms and agree before you sign up or book a plan.",
          "Do not share your login code with anyone. Our team will never ask you for it."] },
        { h: "Counselling plans", body: [
          "The plan page shows the price and what is included. A counsellor advises you on choices and rounds. You make the final choices and submit them on the official portal yourself.",
          <>The refund terms of a plan are given to you before you pay. To ask about a refund, <Link href="/help" className={a}>contact us</Link>.</>] },
        { h: "Community and jobs", body: [
          "Be respectful. Do not post anyone’s phone number, abuse, spam, adverts or false information about admissions. We can remove posts and close accounts that break these rules.",
          "Employers write the job listings. Never pay money to get a job or internship you find here, and tell us if anyone asks."] },
        { h: "Fair use of the site", body: [
          "Do not try to break into the site, copy it in bulk with software, or use it to collect other people’s details."] },
        { h: "Our responsibility", body: [
          "We work to keep the information correct and the site running, but we cannot promise that it is always free of errors or available. As far as the law allows, we are not responsible for a seat, fee or deadline lost because someone relied on an estimate without checking the official source. Nothing here takes away rights you have under Indian consumer law."] },
        { h: "Changes and contact", body: [
          "If we change these terms, we update the date at the top of this page. Indian law applies to them.",
          <>Questions? Write to <a href={`mailto:${email}`} className={a}>{email}</a>.</>] },
      ]} />
  );
}
