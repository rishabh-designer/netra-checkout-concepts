import Link from "next/link";

import TermsCard from "@/component/v3/TermsCard";
import TermsInfoCard from "@/component/v3/TermsInfoCard";

export const Introduction = ({ id }) => (
  <TermsCard id={id}>
    <h3>Introduction</h3>
    <p>Welcome to BIMAKAVACH INSURANCE BROKING PRIVATE LIMITED (“Company”, “we”, “our”, “us”). These Terms of Service (“Terms”, “Terms of Service”) govern your use of our website located at <Link href="/">www.bimakavach.com</Link> (together or individually “Service” or “BimaKavach”) operated by BIMAKAVACH INSURANCE BROKING PRIVATE LIMITED.</p>
    <p>Our Privacy Policy also governs your use of our Service and explains how we collect, safeguard and disclose information that results from your use of our web pages.</p>
    <p>Your agreement with us includes these Terms and our Privacy Policy (“Agreements”). You acknowledge that you have read and understood Agreements, and agree to be bound by them.</p>
    <p>If you do not agree with (or cannot comply with) Agreements, then you may not use the Service, but please let us know by emailing at support@bimakavach.com so we can try to find a solution. These Terms apply to all visitors, users and others who wish to access or use Service.</p>
  </TermsCard>
);

export const Definitions = ({ id }) => (
  <TermsCard id={id}>
    <h3>Definitions</h3>
    <p>Certain terms used in this privacy policy shall have the meaning as defined hereunder, unless the context otherwise requires:</p>
    <ol>
      <li>“Act” means the Information Technology Act, 2000</li>
      <li>“Application or mobile application” may mean such software developed by, or for, BimaKavach on various mediums including but not limited to mobile phones for the purpose of accessing its products, policies, features and services.</li>
      <li>"Call Centre" means a call centre facility set up/ engaged by BimaKavach to assist its Customers with respect to various transactions and to furnish information etc., regarding its products and such other related information.</li>
      <li>"Data" includes any information submitted to BimaKavach via its platforms.</li>
      <li>“Dashboard” may mean such interface, software, graphical summary that provides insight and access into BimaKavach’s policies, products, features and services regardless of the medium of access.</li>
      <li>“Partners” refers to any such entities, or persons engaged by, or associated/affiliated with the Company in connection with its business activities in any form. Provided that any third parties whose products/services are advertised, promoted, marketed and/or sold on the Company’s website shall also be deemed Partners notwithstanding that such parties may not be engaged by, associated/affiliated with the Company.</li>
      <li>"Personal Data" or "Personal Information" means any information relating to a person who can be identified either directly from that data, or from that data together with any other information which either is or likely to be available. Provided that any information or data available in the public domain, or accessible under the Right to Information Act, 2005, shall not be construed as being “Personal Data” or “Personal Information”.</li>
      <li>"BimaKavach", “the Company” or “We” or "Us" means BimaKavach Insurance Broking Private Limited;</li>
      <li>“Privacy Policy” refers to this Privacy Policy, and any subsequent amendments hereto.</li>
      <li>“Rules” mean the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011.</li>
      <li>“Sensitive personal data or information” of a person , whether natural or justice, shall have such meaning as ascribed to it under the Rules.</li>
      <li>"Use" means accessing the Website for any purpose including, but not limited to, the enquiry of our products or services and/ or entering into a transaction with Us in any other manner.</li>
      <li>"Website" means <Link href="/">www.bimakavach.com</Link> or any other website which BimaKavach may launch or operate for its business purposes or otherwise.</li>
      <li>“Platform” denotes any medium through which the services of BimaKavach are offered to the end user eg. Website, app etc.</li>
      <li>Privacy Policy” refers to this Privacy Policy, and any subsequent amendments hereto.</li>
    </ol>
    <p>The word "Data" and "Information" are used interchangeably in this document.</p>
  </TermsCard>
);

export const DataCollection = ({ id }) => (
  <TermsCard id={id}>
    <h3>Data Collection</h3>
    <p>We engage various Platforms, through which the services of BimaKavach are delivered to our customers. To ensure quality services, personal identification information may be extracted for the purpose of tailoring services to the needs of a user. We collect data for the purpose of conferring benefits under various Health Insurance Programs. Information in regards with the same may be collected in the following instances:</p>
    <ol>
      <li>Information pertaining to the Insurance Cover opted by the user(s), in any physical, digital or electronic form inclusive of the mobile applications in connection with the purchase of an insurance cover, service or product from BimaKavach.</li>
      <li>Any information provided to BimaKavach for the purpose of accessing our Website/Apps, using any of our services or placing any form of enquiry with BimaKavach, either online or in any other manner.</li>
      <li>Information obtained via the online tool or calculators available on BimaKavach Website or while purchasing our products online.</li>
      <li>Information derived by way of any transaction initiated by a user on our Website , app or any other payment gateway links available on BimaKavach Website.</li>
      <li>Information received by BimaKavach through third party such as employers, hospitals, medical practitioners, clinics, motor workshops, travel agencies or banks, etc. for securing the benefits and services provided by BimaKavach.</li>
      <li>In order to provide access to our platform, we may collect information regarding your IP address, browser information, or other device identifying information from cookies, or other technology deployed for the collection of statistical data on our website, web and mobile applications.</li>
    </ol>
    <p>The kind of data that may be collected by BimaKavach depends on the nature of your transaction and the objective of your association. It may also depend on your choice of services or plans. Therefore, depending on what product, plan or service of ours you engage, information to be collected will be determined.</p>
    <p>BimaKavach asserts that any data collection on behalf of BimaKavach, across any of its platforms, is carried out with the sole objective of facilitating and enhancing user experience. Therefore, ensuring that the needs of our customers are better served is the prime purpose for furnishing any data on any of the Platforms operated by BimaKavach.</p>
  </TermsCard>
);

export const UsageOfCollectedData = ({ id }) => (
  <TermsCard id={id}>
    <h3>Usage of Collected Data</h3>
    <p>The information collected by BimaKavach by way of use of any of its Platform, is for the purpose of providing, maintaining and optimizing the standard of user experience of its services. Therefore, use of any of our platforms, authorizes BimaKavach to utilize the data furnished for the providing the following services:</p>
    <ol>
      <li>BimaKavach makes use of Contact Information provided by a user to reach out to the customer in order to spread awareness about products and/or services we may have or developments made on the existing products or services used by the customer;</li>
      <li>Contact data furnished by a customer is extracted to disseminate any information with regard to any products and services devised or provided by our affiliates.</li>
      <li>Contact Information provided by the customer is utilized to timely remind customers of deadline of policy renewal, information pertaining to claims, if any and make available miscellaneous information about various types of insurance policies.</li>
      <li>For further enhancing the quality of services provided, BimaKavach extracts user Contact Information to conducts data analysis in house, through affiliated Companies or through any duly engaged service provider.</li>
      <li>Data provided to BimaKavach may be shared with such service provider(s), as duly engaged by Us, either in India or outside India for the purpose of providing any ancillary services to you arising out of a Contract of Insurance or otherwise, subject to such legal safeguards under the Rules as may be applicable.</li>
      <li>Disclosure of any information as required under law or by order of any statutory body or Court</li>
    </ol>
    <p>By providing any contact information, you have consented to be contacted by us thereby waiving any complaints and/or registrations under the National Do Not Call ("NDNC") Registry, and such waiver is made of your own volition and free will. You may withdraw your consent or change your interests at any time and may opt-out of any marketing / promotional / newsletters mailings by sending us a letter or an email to that effect at <Link href="mailto:info@bimakavach.com">info@bimakavach.com</Link>.</p>
    <p>The contact information will be removed from our database within 30 working days. However, your information may be recollected and used as per this policy statement should you transact with us again upon un-subscription.</p>
    <p>You hereby irrevocably and unconditionally authorise the Company to use the information provided by you to carry out your instructions and effecting transactions that you may undertake on the Website, in accordance with these Terms and such other terms as may be specified by the Company. The records of the Company generated by the transaction(s), including the recording of the time of the transaction(s), shall be conclusive proof of the genuineness and accuracy of such transactions. We don't store your credit card information or internet banking information. However, if you make an online purchase of a policy from Us, the payment gateways on our website may collect your card number and expiry date for processing the payment.</p>
    <p>We continually strive to improve our website offerings based on the information and feedback we receive from you. We also monitor customer traffic patterns and site usage to help us develop the design and layout of the Website.</p>
  </TermsCard>
);

export const RetentionOfInformationAndSharingOfCollectedData = ({ id }) => (
  <TermsCard id={id}>
    <h3>Retention of Information & Sharing of Collected Data</h3>
    <ol>
      <li>No data or information pertaining to the end user is collected by BimaKavach, other than information collected to facilitate provision of our products and services. Moreover, any such data collected for enhancing customer experience is not retained beyond the reasonable period requires fulfilling the purpose of service or product betterment.</li>
      <li>Sensitive personal data or information, and any other information collected by us shall be stored either in India or abroad, subject to applicable regulatory provisions. You hereby provide your consent to us to transfer/share your personal Data outside India for the purpose for which said information has been collected by Us. We shall always ensure that reasonable security practices are enforced in order to protect your sensitive personal data or information wherever it may be stored or processed, and such safeguards shall, at no point, is less than as required by law in India.</li>
      <li>We shall not share, rent, lease, or sell your personal information (e.g. your email address, your credit card information, your name, your address, etc.) to any third party for their independent use or benefit.</li>
      <li>We may share your information collected by us with third parties for providing you with better services and offerings as stated under the section "Usage of Data Collected". You understand and acknowledge that certain data/information provided by you will be shared with any service providers we may have, engage or be associated with for the purpose of providing the services under the contract of insurance including any ancillary services required to be provided thereunder. You also understand and acknowledge that such data/information may also be shared with our group companies for research and analysis purposes.</li>
      <li>We shall not retain any of your sensitive personal data or information unless retention of the information is required for rendering the services or is required under any provision of law.</li>
    </ol>
  </TermsCard>
);

export const CorrectionsUpdatesInUserData = ({ id }) => (
  <TermsCard id={id}>
    <h3>Corrections/Updates in User Data</h3>
    <p>Should you find any errors in any personal information pertaining to you and reflected in our records you may write to us to seek appropriate rectification. We reserve the right, however, to verify your identity before proceeding with any request for such rectification or modification.</p>
    <p>We may reject requests that are impractical, unreasonably repetitive and/or risk the privacy of others.</p>
    <p>While we shall endeavour to allow such rectification/ modification free of charge, we reserve the right to charge a service fee should the same be permitted under the laws of India.</p>
  </TermsCard>
);

export const CookiesAndLog = ({ id }) => (
  <TermsCard id={id}>
    <h3>Cookies & Log</h3>
    <p>To enhance the user experience of BimaKavach Platforms, we or our Partners may store cookies when you visit our Platforms or any of our Partner’s websites, in order to enable you to browse and transact at such websites. The primary purpose of these cookies is to analyze how our Website is used. Our cookies let you view customized pages while transacting with us.</p>
    <p>Cookies are small data files that a website stores on your device to "recognize" you on subsequent requests. Our cookies do not have confidential or personally identifiable information.</p>
    <p>We may use various tools viz., Chart tool, tracking tool etc. on our website to improve the customer experience by showing or advertising such goods/services we think may be of interest to you. Also, We use analytic tools, web beacons etc. to gather anonymous, aggregated statistical information (e.g. unique hits, page views, etc.) about our Website traffic. We use Non-Persistent cookies for managing the users' logged in session and persistent cookies for managing the performance.</p>
    <p>However, should a customer wish to not consent with the storage of these cookies, they may turn-off the Cookies Option in their browser settings.</p>
  </TermsCard>
);

export const LinksToThirdPartyWebsites = ({ id }) => (
  <TermsCard id={id}>
    <h3>Links to Third Party Websites</h3>
    <p>BimaKavach’s Website may contain links to websites operated by third parties other than BimaKavach. Such links are provided for your convenience only and BimaKavach has no control over such websites and no representation is being made by the Company as to their content and conduct. Use of, or reliance on any such links and the content thereon provided shall be at your sole risk.</p>
    <p>When visiting such external links, you shall refer to the terms and conditions of use of such websites. No hypertext links shall be created from any website controlled by You or any other person, to this Website, without the express prior written permission of the Company.</p>
  </TermsCard>
);

export const ProtectionOfInformation = ({ id }) => (
  <TermsCard id={id}>
    <h3>Protection of Information</h3>
    <p>BimaKavach has adequate security mechanisms in place to ensure safe processing of data and protection against unauthorized access. Our security practices enable us to protect user data from any unwarranted and unauthorized disclosure, access or alteration to your data by way of our comprehensive documented information security programme and policies that contain managerial, technical, operational and physical security measures that are appropriate to protect information received by us.</p>
    <p>Although we shall endeavour to safeguard the confidentiality of your personally identifiable information, transmissions and transactions made by means of the Internet cannot be made absolutely secure. By using this Website, you agree that we will have no liability for disclosure of your information due to errors in transmission or unauthorised acts of third parties.</p>
  </TermsCard>
);

export const GrievanceRedressalMechanism = ({ id }) => (
  <>
    <TermsCard id={id}>
      <h3>Grievance Redressal Mechanism</h3>
      <p>Any complaints or requests or concerns with regards to use, processing or disclosure of information provided by you or breach of these terms may be taken up with the designated grievance redressal officer as mentioned below via post or by sending an email to <Link href="mailto:info@bimakavach.com">info@bimakavach.com</Link>. Grievance Redressal Officer: Any complaints, abuse or concerns with regards to content and or comment or breach of these terms shall be immediately informed to the designated Grievance Officer as mentioned below via in writing or through email signed with the electronic signature to:</p>
    </TermsCard>
    <TermsInfoCard
      customClass="mt-3"
    />
  </>
);