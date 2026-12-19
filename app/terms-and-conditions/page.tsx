import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = {
  title: "Terms & Conditions | Stellar Science",
  description:
    "Service agreement terms and conditions for Karl Grice trading as Stellar Science (ABN 402 996 339 57).",
};

const CLAUSES = [
  {
    number: "1",
    title: "DECLARATION",
    paragraphs: [
      "This is a fixed price quote and valid for seven (7) days. By accepting this quote, you enter a contract with Stellar Science, and you agree to these Terms and Conditions.",
    ],
  },
  {
    number: "2",
    title: "ENGAGEMENT TO SUPPLY SERVICES",
    paragraphs: [
      "Upon your acceptance of our quote, Stellar Science will provide You with the STEM-based activities (the Activities) including any specialised equipment and materials (if any), on the dates and at the location specified in the quote (the Services).",
    ],
  },
  {
    number: "3",
    title: "PROVISION OF SERVICES",
    paragraphs: [
      "3.1 Stellar Science may provide the Services either personally or by delegation to such other suitable persons as Stellar Science in its absolute discretion sees fit, whether by engagement as an employee, agent, or sub-contractor (a Service Provider).",
      "3.2 A reference to Stellar Science performing a role or task in this Agreement is a reference to Stellar Science and any Service Provider engaged by Stellar Science, as the context requires or otherwise permits.",
    ],
  },
  {
    number: "4",
    title: "STELLAR SCIENCE’S UNDERTAKINGS",
    paragraphs: [
      "4.1 Stellar Science will provide You with timely notification of any restrictions or requirements as to venue, location and equipment prior to the Services being provided.",
      "4.2 You agree that if, after conducting a risk assessment at the time the Services are to be provided, Stellar Science determines in its sole discretion that the Services are unable to be provided for any reason including: (a) inclement weather; (b) the venue or location provided by You is inappropriate for the Activities; and/or (c) the behaviour of the participants may put themselves or others at risk of being hurt, then Stellar Science may: (d) suggest a relocation of the Activities; (e) exclude a participant from taking part in the Activities; (f) provide alternative Services of the same value; or (g) refuse to provide the Services and terminate the Agreement immediately and in such event, You will reimburse Stellar Science for any reasonable costs and expenses incurred.",
    ],
  },
  {
    number: "5",
    title: "YOUR RESPONSIBILITIES",
    paragraphs: [
      "5.1 You must provide a teacher or other authorised adult to supervise the participants in the Activities.",
      "5.2 You must ensure that the location or venue where the Activities are to be conducted is suitable for the provision of the Services.",
      "5.3 In the case of a delay caused by You, or a change to your requirements, including number of participants, that are likely to vary the timeframe and/or Stellar Science’s professional fees:",
      "5.4 Stellar Science will inform You of any additional fees and/or supplementary services that may be required; and",
      "5.5 You must promptly inform Stellar Science if You agree to the additional fees and supplementary services.",
      "5.6 You acknowledge and agree that you have received permission from: (a) the participants in the Activities; or (b) the parent or guardian of any minor participants, (c) to allow the participant or minor participant to take part in the Activities.",
      "5.7 You understand, acknowledges, and accepts that there are inherent risks, hazards and dangers associated with participating in the Activities including low light and uneven terrain, use of explosives, bright lights, chemicals that cause burns and loud noise. Participants may suffer physical discomfort, serious physical injury, or even death from taking part and You have informed and received the consent to take part in the Activities of the participants and parents, or guardians of any minor participants prior to the Services being provided by Stellar Science.",
    ],
  },
  {
    number: "6",
    title: "INDEMNITY",
    paragraphs: [
      "6.1 You release Stellar Services from all actions suits, claims, demands, costs and other liabilities You may have against Stellar Services in connection with or incidental to a person’s participation in the Activities.",
      "6.2 You hold harmless and indemnify and will keep indemnified Stellar Services its officers, employees, service providers and agents (Those Indemnified) from and against all actions, claims, proceedings and demands (including those brought by third parties) which may be brought against Those Indemnified, whether on their own or jointly with You and whether at common law, under tort (including negligence), in equity, pursuant to statute or otherwise, in respect of any loss, death, injury, illness or damage (whether personal or property, and whether direct or consequential, including consequential financial loss) sustained by a person or anyone associated or connected with a person, arising directly or indirectly out of or in connection with: (a) The attendance and /or participation in the Activities; or (b) Stellar Science’ Services; (whether provided to or in conjunction with a third party).",
      "6.3 To the fullest extent permitted by law, but subject to the non-excludable consumer guarantees implied pursuant to the Australian Consumer Law, in no event will the Stellar Services be liable in respect of any claim for indirect or inconsequential loss or damage including without limitation personal injury, financial loss (such as loss of profits or use of capital or revenue or otherwise), or for any punitive, exemplary, special, incidental or consequential loss or damage whether such liability arises in contract, tort, equity, breach of statute statutory duty by the Stellar Services.",
      "6.4 The provisions of this clause 6 survive termination of this Agreement.",
    ],
  },
  {
    number: "7",
    title: "YOUR UNDERTAKINGS",
    paragraphs: [
      "Except for the undertakings made by Stellar Science in clauses 4 and 11, You are responsible for everything that is required as a matter of law to facilitate the provision of the Services.",
    ],
  },
  {
    number: "8",
    title: "PUBLICITY",
    paragraphs: [
      "8.1 The Parties agrees that, both during and after the Term, the Parties may use images and video footage of the Services, in their marketing and on their social media platforms.",
      "8.2 The Parties agrees that the Parties may make announcements about the Services provided they do not breach their obligations of confidentiality in clause 11.",
    ],
  },
  {
    number: "9",
    title: "PAYMENT FOR THE SERVICES",
    paragraphs: [
      "9.1 Stellar Science will issue You with an invoice for the Services for the amount specified in the Quote and You must pay Stellar Science such amount within 14 Business Days from date of issue.",
      "9.2 You will reimburse Stellar Science for any out-of-pocket expenses that are properly incurred by Stellar Science and authorised in advance by You, but only if Stellar Science provides You with evidence of the out-of-pocket expenses at the time of seeking reimbursement.",
    ],
  },
  {
    number: "10",
    title: "DURATION AND TERMINATION",
    paragraphs: [
      "10.1 This Agreement commences on the date it is accepted by You.",
      "10.2 Either Party may by written notice to the other Party immediately terminate this Agreement if any of the following events occurs: (a) Termination by Stellar Science pursuant to clause 4.2; (b) A Party breaches a term of this Agreement and does not remedy the breach within 5 Business Days after receiving written notice of the breach from the other Party explaining the breach and requiring it to be rectified; or (c) A Party becomes insolvent.",
      "10.3 Termination of this Agreement does not release a Party from any: (a) Liability or obligation which has accrued prior to termination which remains to be performed under the terms of this Agreement; or (b) Obligation which is intended to survive termination of this Agreement.",
      "10.4 The expiry or termination of this Agreement is without prejudice to any rights or obligations that have already accrued to a Party under this Agreement.",
    ],
  },
  {
    number: "11",
    title: "CONFIDENTIALITY",
    paragraphs: [
      "11.1 The Parties warrant and undertake that each Party will during and after the termination of this Agreement: (a) Keep all Confidential Information of the other party secret and confidential; and (b) Will not disclose the Confidential Information of the other party to any other person at any time.",
      "11.2 The Parties acknowledge and agree that: (a) The Confidential Information of the other Party is a valuable commercial asset of the other Party; and (b) Any misuse or wrongful disclosure of the Confidential Information of the other Party may seriously prejudice that Party and cause it irreparable damages, including but not limited to loss of profit, reputation, and goodwill. (c) The Parties further warrant and undertake not to use the Confidential Information of the other Party for any purpose other than for the benefit of that Party during or after the term of this Agreement.",
      "11.3 The provisions of this clause 11 survive termination of this Agreement.",
    ],
  },
  {
    number: "12",
    title: "GENERAL PROVISIONS",
    paragraphs: [
      "12.1 All sums due from one Party to any other party which are not paid on the due date bear interest from day to day (and accrued monthly) at the annual rate of 4% above the current indicated target cash rate set by the Reserve Bank of Australia from time to time, with a minimum of 8% per annum. This obligation is without prejudice to the rights of the Parties under this Agreement.",
      "12.2 No amendment to this Agreement binds the Parties unless it is: (a) Made in writing; (b) Expressed to be supplemental to, or in substitution for, the whole or part of this Agreement; and (c) Signed by the Parties.",
      "12.3 Any waiver of a term of this Agreement must be in writing and is effective only to the extent that it is specifically set out in writing.",
      "12.4 No failure, delay, or forbearance by a Party in exercising any right, power or privilege under this Agreement, and no course of dealing among any of the parties, operates as a waiver of any right, power or privilege.",
      "12.5 No waiver of any default on any one occasion constitutes a waiver of any subsequent or other default. No single or partial exercise or any right, power or privilege precludes the further or full exercise of that right, power or privilege.",
      "12.6 If any provision of this Agreement (or part of a provision) is deemed or held to be illegal, invalid, or unenforceable (an Invalid Part): (a) This Agreement is to be considered divisible and inoperative to the extent of the Invalid Part. In all other respects, this Agreement remains in full force and effect; and (b) There must be added automatically a provision as similar as possible to the Invalid Part which is legal, valid and enforceable.",
      "12.7 Should any provision contained in this Agreement ever be reformed or rewritten by a judicial body of competent jurisdiction, the provision so reformed or rewritten is legally binding on all the Parties.",
      "12.8 Any notice required in relation to this Agreement must be in writing. (a) A notice will be deemed to be given and received: (b) If given personally, immediately at the time and place of delivery; (c) If given by ordinary post, at 11am on the third day after posting in the place of delivery; or (d) If given by electronically, within one hour of confirmation of transmission of the notice by the outgoing electronic delivery service in the place of delivery.",
      "12.9 Each party to this Agreement intends the provisions of this Agreement to be legally binding and enforceable.",
      "12.10 The parties expressly acknowledge and agree that: (a) The solicitor who prepared this Agreement acted as legal counsel to Stellar Science, and not to any other Party to this Agreement; and (b) Each other Party has been strongly advised to seek and obtain its own independent legal advice on the terms and effect of this Agreement before signing this Agreement.",
      "12.11 No Party is liable to another Party where any Force Majeure Event prevents or delays the performance by the first Party of its obligations under this Agreement.",
      "12.12 This Agreement constitutes the entire agreement and understanding between the parties with respect to the subject matter of this Agreement.",
      "12.13 This Agreement supersedes all prior negotiations, understandings, agreements, representations, warranties, and correspondence prior to the execution of this Agreement, that now cease to have any force or effect.",
      "12.14 This Agreement is governed by, and must be construed in accordance with, the laws of the State.",
    ],
  },
  {
    number: "13",
    title: "INTERPRETATION",
    paragraphs: [
      "13.1 The Recitals are true and correct in every material particular and form part of this Agreement, but any fact or matter referred to in the Recitals that is inconsistent with any term appearing in this Agreement must be read as subject to that term.",
      "13.2 In this Agreement, unless the context indicates a contrary intention: (a) Headings are for convenience only, and do not affect interpretation; (b) ‘Business Day’ means any day that banks are open for business in the capital city of the State, excluding weekends and public holidays; (c) A reference to a ‘Party’ to this Agreement (or another agreement or document) includes the Party’s successors, permitted substitutes and permitted assigns; (d) Reference to any statute, or any subordinate legislation or instrument includes all statutes, subordinate legislation or instruments amending, modifying, consolidating, re-writing, re-enacting or replacing them, and a reference to a statute includes all subordinate legislation and instruments made under that statute; (e) A reference to ‘dollars’ and ‘$’ is to Australian currency; and (f) The meaning of general words is not limited by specific examples introduced by expressions such as ‘including’, ‘for example’ or similar expressions.",
    ],
  },
  {
    number: "14",
    title: "DICTIONARY",
    paragraphs: [
      "14.1 In this Agreement, unless the context clearly indicates otherwise, the following expressions have the following meanings:",
      "(a) Agreement means this Agreement as amended or varied from time to time;",
      "(b) Confidential Information means all information that: (i) Is by its nature confidential; (ii) Is designated by a party as confidential; or (iii) A party knows, or ought to know, is confidential by its nature, (iv) but does not include any information that is in the public domain, other than because of a breach of this Agreement;",
      "(c) Force Majeure Event: (i) Means any circumstance or delay beyond the reasonable control of a party which prevents that party from performing or carrying out any obligation under this Agreement, either indefinitely or within the time required in this Agreement; and (ii) Includes any circumstance or delay arising out of disease, any industrial action, fire, war, terrorist act, explosion, civil commotion, change of government, malicious damage, storm, flood, tempest, earthquake, tidal wave or legal enactment;",
      "(d) Services means the services described in the quote;",
      "(e) State means South Australia and/or the Commonwealth of Australia, as the context requires or permits;",
      "(f) Stellar Science means Karl Grice trading as Stellar Science ABN 402 996 339 57 of 4 Mitta Street, Highbury, S.A. 5089; and",
      "(g) You means the party accepting the quote and entering into this Agreement.",
    ],
  },
] as const;

export default function TermsAndConditionsPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero eyebrow="Legal & Service Agreement" title="Terms & Conditions" />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="observatory-panel space-y-10 rounded-3xl p-7 sm:p-10">
          {CLAUSES.map((clause) => (
            <section
              key={clause.number}
              className="space-y-3 border-b border-border/60 pb-8 last:border-b-0 last:pb-0"
            >
              <h2 className="font-mono text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                {clause.number}. {clause.title}
              </h2>
              <div className="space-y-2.5">
                {clause.paragraphs.map((p) => (
                  <p key={p} className="text-sm leading-relaxed text-foreground/85">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
