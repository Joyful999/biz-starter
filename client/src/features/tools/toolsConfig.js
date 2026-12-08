import { profit, markup, markupFromPrice, vat, discount, breakEven, formatMoney as $ } from '../../utils/calculators.js'
const pct = v => `${v}%`
export const TOOLS = [
  { slug:'invoice-generator', title:'Invoice Generator', desc:'Create professional invoices and download as PDF.', doc:'invoice' },
  { slug:'receipt-generator', title:'Receipt Generator', desc:'Issue clear payment receipts in seconds.', doc:'receipt' },
  { slug:'quotation-generator', title:'Quotation Generator', desc:'Send polished quotes with validity and terms.', doc:'quotation' },
  { slug:'profit-calculator', title:'Profit Calculator', desc:'Work out revenue, cost, profit and margin.', seo:'Enter what an item costs, what you sell it for and how many you sold to see your estimated profit and margin.',
    fields:[{k:'cost',l:'Cost price',money:1},{k:'price',l:'Selling price',money:1},{k:'qty',l:'Quantity sold'},{k:'expenses',l:'Additional expenses (optional)',money:1}],
    run:(v,c)=>{ const r=profit(v); return [['Total revenue',$(r.revenue,c)],['Total cost',$(r.totalCost,c)],['Gross profit',$(r.gross,c)],['Net estimated profit',$(r.net,c)],['Profit margin',pct(r.margin)]] } },
  { slug:'markup-calculator', title:'Markup Calculator', desc:'Find the right selling price from your cost.', seo:'Choose a markup percentage to get a selling price, or switch modes to find the markup you are already earning.',
    modes:{ 'From markup %':{fields:[{k:'cost',l:'Cost price',money:1},{k:'percent',l:'Desired markup (%)'}],run:(v,c)=>{const r=markup(v);return[['Markup amount',$(r.markupAmount,c)],['Selling price',$(r.sellingPrice,c)],['Profit per unit',$(r.profitPerUnit,c)]]}},
            'From selling price':{fields:[{k:'cost',l:'Cost price',money:1},{k:'price',l:'Selling price',money:1}],run:(v,c)=>{const r=markupFromPrice(v);return r.error?{error:r.error}:[['Markup amount',$(r.markupAmount,c)],['Markup %',pct(r.markupPercent)],['Profit per unit',$(r.profitPerUnit,c)]]}} } },
  { slug:'vat-calculator', title:'VAT Calculator', desc:'Add or remove tax at any rate you set.', seo:'Set your own tax rate. This is a configurable calculation, not official tax advice.',
    fields:[{k:'amount',l:'Amount',money:1},{k:'rate',l:'Tax rate (%)'},{k:'inclusive',l:'Amount already includes tax',bool:1}],
    run:(v,c)=>{const r=vat(v);return[['Amount before tax',$(r.before,c)],['Tax amount',$(r.tax,c)],['Final amount',$(r.final,c)]]} },
  { slug:'discount-calculator', title:'Discount Calculator', desc:'See the final price and how much you save.', seo:'Enter the original price and discount percentage.',
    fields:[{k:'price',l:'Original price',money:1},{k:'percent',l:'Discount (%)'}],
    run:(v,c)=>{const r=discount(v);return[['Discount amount',$(r.discountAmount,c)],['Final price',$(r.finalPrice,c)],['You save',$(r.savings,c)]]} },
  { slug:'break-even-calculator', title:'Break-even Calculator', desc:'Know how many units you must sell to cover costs.', seo:'Enter fixed costs, price and variable cost per unit.',
    fields:[{k:'fixed',l:'Fixed costs',money:1},{k:'price',l:'Selling price per unit',money:1},{k:'variable',l:'Variable cost per unit',money:1}],
    run:(v,c)=>{const r=breakEven(v);return r.error?{error:r.error}:[['Contribution margin / unit',$(r.contributionMargin,c)],['Break-even quantity',`${r.breakEvenQty} units`],['Break-even revenue',$(r.breakEvenRevenue,c)]]} },
]
