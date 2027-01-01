// A demonstration contract for the sample button and the assistant's demo.
// It is fictional. The clauses are written to contain the kinds of terms Mizan flags:
// renewal, escalation, penalties, indemnity, termination charges and venue.
export const SAMPLE_CONTRACT = `CONSULTING SERVICES AGREEMENT

This Agreement is made on 12 November 2026 between Northwind Data Systems LLC ("Supplier") and the Client named on the order form ("Client").

1. SERVICES
1.1 The Supplier will provide the data migration and reporting services described in Schedule A.
1.2 The Client will give the Supplier access to its systems within five (5) business days of signature. Delays caused by the Client extend every delivery date by the length of the delay.

2. TERM AND RENEWAL
2.1 The initial term is twelve (12) months from the effective date.
2.2 This Agreement renews automatically for successive periods of twelve (12) months unless either party gives written notice of non-renewal at least ninety (90) days before the end of the then-current term. Notice sent by email is not effective; notice must be delivered by courier with signed proof of receipt.

3. FEES AND PAYMENT
3.1 The Client will pay a monthly fee of 4,800 USD, invoiced in advance on the first business day of each month.
3.2 The Supplier may increase the monthly fee once in each contract year by up to eight per cent (8%) on thirty (30) days' written notice.
3.3 Invoices are payable within fifteen (15) days. Late amounts bear interest at one and a half per cent (1.5%) per month, compounded monthly, from the due date until paid.
3.4 All fees are exclusive of taxes, duties and bank charges, which the Client will pay.
3.5 The Client will reimburse the Supplier's reasonable travel and subsistence expenses incurred in connection with the Services, without prior approval and without an upper limit.

4. SUSPENSION
4.1 If any invoice remains unpaid for ten (10) days after its due date, the Supplier may suspend all Services immediately and without notice, and the Client remains liable for the full monthly fee during the suspension.

5. TERMINATION
5.1 Either party may terminate for material breach that remains uncured thirty (30) days after written notice.
5.2 The Client may terminate for convenience on sixty (60) days' written notice and will pay, on termination, an early termination charge equal to three (3) monthly fees plus all unpaid invoices.
5.3 Amounts already invoiced are non-refundable in all circumstances, including termination for the Supplier's breach.

6. INTELLECTUAL PROPERTY
6.1 All deliverables, code, documentation and reports created under this Agreement are the sole property of the Supplier. The Client receives a non-exclusive licence to use the deliverables internally for the term of this Agreement only.
6.2 The Client grants the Supplier a perpetual, worldwide, royalty-free licence to use the Client's data, in aggregated or derived form, for the Supplier's product development and marketing.

7. CONFIDENTIALITY
7.1 Each party will keep the other's confidential information secret for five (5) years after termination, except that the Supplier may disclose the Client's information to its affiliates, subcontractors and advisors without the Client's consent.

8. INDEMNITY AND LIABILITY
8.1 The Client will indemnify, defend and hold harmless the Supplier and its officers, employees and subcontractors against any and all claims, losses, damages, costs and expenses arising out of or in connection with the Services, including claims caused by the Supplier's own negligence.
8.2 The Supplier's total liability under this Agreement is limited to the fees paid in the one (1) month preceding the claim.
8.3 Neither party is liable for indirect or consequential loss, except the Client's liability under clause 8.1, which is unlimited.

9. DATA PROTECTION
9.1 The Supplier will process Client personal data in accordance with its own privacy policy as amended from time to time, which the Supplier may change without notice.

10. CHANGES
10.1 The Supplier may amend these terms, the scope of the Services and the fees by posting an updated version on its website. Continued use of the Services constitutes acceptance of the amended terms.

11. GOVERNING LAW AND DISPUTES
11.1 This Agreement is governed by the laws of the State of Delaware.
11.2 Any dispute will be resolved by binding arbitration administered in Wilmington, Delaware, in English, before a single arbitrator. Each party bears its own costs and the Client bears the arbitration fees.
11.3 The Client waives any right to participate in a class action or representative proceeding.

12. GENERAL
12.1 This Agreement is the entire agreement between the parties and supersedes all prior discussions.
12.2 The Client may not assign this Agreement without the Supplier's written consent. The Supplier may assign it to any affiliate or successor without consent.
12.3 Notices must be in writing and delivered by courier to the addresses on the order form.`;

// An example review of the demonstration contract, written by hand and shown by the
// "example review" button so a visitor with no model key can see the layout. Every quote
// below is copied from SAMPLE_CONTRACT and passes the same check as a live finding.
export const EXAMPLE_FINDINGS = [
  {
    clause_label: "3.3 Late payment interest",
    clause_quote:
      "Late amounts bear interest at one and a half per cent (1.5%) per month, compounded monthly, from the due date until paid.",
    finding:
      "Fifteen days after an invoice, any unpaid amount starts compounding at 1.5% a month, which is about 19.6% a year, and it keeps running until the invoice is paid in full.",
    money_at_risk: "1.5% per month, compounded (about 19.6% a year) on any late invoice",
    severity: "high",
    counter_argument:
      "Late-payment interest is ordinary in service contracts, and the critic said a court can reduce a rate that looks penal. It stays high because the rate compounds and there is no grace period after the fifteen days.",
    suggested_wording:
      "Late amounts bear simple interest at one per cent (1%) per month from the due date until paid, and no interest accrues while the Client disputes an invoice in good faith.",
  },
  {
    clause_label: "2.2 Automatic renewal",
    clause_quote:
      "This Agreement renews automatically for successive periods of twelve (12) months unless either party gives written notice of non-renewal at least ninety (90) days before the end of the then-current term.",
    finding:
      "The contract renews itself for another year unless notice arrives ninety days before the term ends, and the notice must go by courier with signed proof of receipt, so an email does not count.",
    money_at_risk: "A further twelve months at 4,800 USD a month, 57,600 USD, if the window is missed",
    severity: "high",
    counter_argument:
      "The critic noted the ninety-day window is common. It stays high because the courier-only notice turns a missed calendar date into a full year of fees.",
    suggested_wording:
      "This Agreement renews for successive periods of twelve (12) months unless either party gives written notice of non-renewal at least thirty (30) days before the end of the then-current term. Notice by email to the address on the order form is effective.",
  },
  {
    clause_label: "5.2 Early termination charge",
    clause_quote:
      "The Client may terminate for convenience on sixty (60) days' written notice and will pay, on termination, an early termination charge equal to three (3) monthly fees plus all unpaid invoices.",
    finding:
      "Leaving early costs three months of fees on top of the two months of notice, and every invoice already issued stays payable, whether or not the work was done.",
    money_at_risk: "Three monthly fees, 14,400 USD, plus all unpaid invoices",
    severity: "high",
    counter_argument:
      "The critic said a termination charge protects the supplier's committed capacity, which is a fair point, but three months on a twelve-month term is a large share of what is left.",
    suggested_wording:
      "The Client may terminate for convenience on sixty (60) days' written notice and will pay an early termination charge equal to the fees for the notice period only, with no charge for services not yet performed.",
  },
  {
    clause_label: "8.1 Indemnity including the Supplier's negligence",
    clause_quote:
      "The Client will indemnify, defend and hold harmless the Supplier and its officers, employees and subcontractors against any and all claims, losses, damages, costs and expenses arising out of or in connection with the Services, including claims caused by the Supplier's own negligence.",
    finding:
      "The Client pays for every claim connected to the services, including claims the Supplier caused by its own negligence, and clause 8.3 leaves that liability unlimited while the Supplier's own liability is capped at one month of fees.",
    money_at_risk: "not stated: unlimited, and no cap applies to this indemnity",
    severity: "high",
    counter_argument:
      "The critic argued that mutual indemnities are normal and that some of this language is standard. It stays high because the indemnity covers the Supplier's own negligence and sits outside the liability cap.",
    suggested_wording:
      "Each party will indemnify the other against third-party claims to the extent caused by its own negligence or wilful misconduct, and each party's total liability under this Agreement, including under this clause, is limited to the fees paid in the twelve (12) months before the claim.",
  },
  {
    clause_label: "3.5 Expenses with no cap",
    clause_quote:
      "The Client will reimburse the Supplier's reasonable travel and subsistence expenses incurred in connection with the Services, without prior approval and without an upper limit.",
    finding:
      "Expenses are reimbursed without approval and without a ceiling, so the monthly cost is the fee plus whatever travel the Supplier books.",
    money_at_risk: "not stated: no ceiling, and no approval step",
    severity: "medium",
    counter_argument:
      "The critic said expenses are usually small next to the fees, and the word reasonable gives some protection. It stays medium because nothing requires approval before the cost is incurred.",
    suggested_wording:
      "The Client will reimburse reasonable travel and subsistence expenses agreed in writing in advance, up to a ceiling of [amount] per contract year.",
  },
  {
    clause_label: "10.1 Terms the Supplier may change alone",
    clause_quote:
      "The Supplier may amend these terms, the scope of the Services and the fees by posting an updated version on its website.",
    finding:
      "The Supplier can change the fees and the scope by posting a new version, and continuing to use the services counts as accepting it, so the 8% yearly limit in clause 3.2 can be bypassed.",
    money_at_risk: "not stated: any fee change the Supplier posts",
    severity: "medium",
    counter_argument:
      "The critic noted that a right to update terms is common for online services. It stays medium because this agreement is a twelve-month commitment with a fixed fee, and the clause lets the fee move outside the agreed limit.",
    suggested_wording:
      "The Supplier may amend these terms on thirty (30) days' written notice. Changes to the fees or the scope of the Services need the Client's written agreement, and the Client may terminate without an early termination charge within thirty (30) days of a change it does not accept.",
  },
];
