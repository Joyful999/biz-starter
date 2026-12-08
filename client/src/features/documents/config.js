export const KINDS = {
  invoice: { api: '/invoices', route: '/app/invoices', key: 'invoice', list: 'invoices', title: 'Invoice', plural: 'Invoices', dateField: 'dueDate', dateLabel: 'Due date', noteField: 'notes', noteLabel: 'Notes & payment instructions',
    statuses: [['DRAFT', 'Draft'], ['ISSUED', 'Issued'], ['PARTIALLY_PAID', 'Partially paid'], ['PAID', 'Paid'], ['OVERDUE', 'Overdue'], ['CANCELLED', 'Cancelled']] },
  quotation: { api: '/quotations', route: '/app/quotations', key: 'quotation', list: 'quotations', title: 'Quotation', plural: 'Quotations', dateField: 'validUntil', dateLabel: 'Valid until', noteField: 'terms', noteLabel: 'Terms & conditions',
    statuses: [['DRAFT', 'Draft'], ['SENT', 'Sent'], ['ACCEPTED', 'Accepted'], ['REJECTED', 'Rejected'], ['EXPIRED', 'Expired']] },
}
export const STATUS_LABEL = { DRAFT: 'Draft', ISSUED: 'Issued', PARTIALLY_PAID: 'Partially paid', PAID: 'Paid', OVERDUE: 'Overdue', CANCELLED: 'Cancelled', SENT: 'Sent', ACCEPTED: 'Accepted', REJECTED: 'Rejected', EXPIRED: 'Expired' }
export const STATUS_TONE = { DRAFT: 'slate', ISSUED: 'amber', PARTIALLY_PAID: 'amber', SENT: 'amber', PAID: 'green', ACCEPTED: 'green', OVERDUE: 'red', CANCELLED: 'red', REJECTED: 'red', EXPIRED: 'red' }
