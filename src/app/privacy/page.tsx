import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { supportEmail } from "@/lib/format";

export const metadata: Metadata = { title: "Privacy policy" };
const a = "font-semibold text-brand underline underline-offset-4";

export default function Privacy() {
  const email = supportEmail();
  return (
    <LegalPage title="Privacy policy" updated="25 December 2026" intro="What we collect, why we need it, who can see it, and how to have it deleted."
      sections={[
        { h: "Using the site without an account", body: [
          "You can use the predictor and read every guide without signing up. The rank, category and state you enter are used to work out your results. We do not save them to a profile unless you have an account and save them yourself."] },
        { h: "What we collect", body: [
          "When you sign up: your phone number, and the name, class, exams, category and home state you add to your profile.",
          "When you use your account: colleges and branches you save, exam reminders, your document checklist, community posts and votes, job applications, and counselling bookings with your counsellor’s notes.",
          "When you ask for a call back: your name, phone number and topic. When you join the newsletter: your email address."] },
        { h: "Why we use it", body: [
          "To show your saved choices, run your counselling plan, call or message you when you ask us to, send the updates you signed up for, and keep the site safe from misuse. We do not sell your details or give them to colleges for their marketing."] },
        { h: "Who can see it", body: [
          "Our counsellors and admins can see the details they need to help you. Your community posts, and the name on them, are visible to everyone.",
          "Some companies process data for us so that the site can work: Supabase for the database and login, Vercel for hosting, and Razorpay for payments. Card and UPI details go to the payment company and are never stored by us. We may also share data when the law requires it."] },
        { h: "Cookies", body: [
          "We use only the cookies that keep you signed in. There are no advertising cookies."] },
        { h: "How long we keep it", body: [
          "We keep account details while your account is open. When you ask us to delete the account, we delete your profile and saved choices. We may have to keep payment records for as long as tax law requires."] },
        { h: "Your choices", body: [
          <>You can edit your profile from your dashboard. To see, correct or delete your data, to leave the newsletter, or to complain about how we handled your data, write to <a href={`mailto:${email}`} className={a}>{email}</a> from your registered number or email, or use the <Link href="/help" className={a}>help page</Link>.</>] },
        { h: "Students under 18", body: [
          "If you are under 18, a parent or guardian must agree before you create an account. A parent can write to us at any time to see or delete their child’s data."] },
        { h: "Changes", body: ["If this policy changes, we update the date at the top of this page."] },
      ]} />
  );
}
