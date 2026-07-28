import React from 'react';

const PrivacyPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-6 text-sm leading-relaxed text-slate-650 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 transition-colors">
      <h1 className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">Privacy Policy</h1>
      <p className="text-xs text-slate-400">Last updated: July 2026</p>
      
      <p>
        Welcome to Bhubaneswar Tuition Finder ("we", "us", or "our"). We are committed to protecting your personal information and your right to privacy. If you have any questions or concerns about our policy, or our practices with regards to your personal information, please contact us at support@bhubaneswartuitionfinder.com.
      </p>

      <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-6">1. Information We Collect</h2>
      <p>
        We collect personal information that you voluntarily provide to us when registering at the platform, expressing an interest in obtaining information about us or our services, or booking demo classes. This info includes:
      </p>
      <ul className="list-disc pl-5 space-y-1 mt-2">
        <li>Personal Info: Name, email address, phone number, qualification, class/grade, school board.</li>
        <li>Location data: Bhubaneswar area location and coordinates (for tutors) to help students identify nearby tutors.</li>
        <li>Uploaded media: Profile photos stored on our secure server.</li>
      </ul>

      <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-6">2. How We Use Your Information</h2>
      <p>
        We use personal information collected via our platform for a variety of business purposes described below:
      </p>
      <ul className="list-disc pl-5 space-y-1 mt-2">
        <li>To facilitate account creation and logon process.</li>
        <li>To connect students and parents with relevant tutors based on area and matching criteria.</li>
        <li>To enable tutors to review demo bookings.</li>
        <li>To verify tutor profiles by administration reviews.</li>
      </ul>

      <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-6">3. Sharing Your Information</h2>
      <p>
        We only share information with your consent, to comply with laws, or to provide you with services. Students can view tutor contact numbers, and tutors can view student phone numbers when booking requests are approved. We do not sell your personal data to third parties.
      </p>
    </div>
  );
};

export default PrivacyPolicy;
