import { Head, router, useForm } from '@inertiajs/react';
import { FileText, Plus, Printer, ReceiptText, ShoppingCart, Trash2, XCircle } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Product = { id: number; name: string; price: string; stock_quantity: number };
type SaleItem = { id: number; product_name: string; quantity: number; unit_price: string; line_total: string };
type Sale = {
    id: number;
    document_type: 'boleta' | 'factura';
    document_number: string | null;
    customer_name: string | null;
    customer_document_type: string | null;
    customer_document_number: string | null;
    payment_method: string | null;
    payment_status: 'paid' | 'pending';
    voided_at: string | null;
    void_reason: string | null;
    total: string;
    notes: string | null;
    created_at: string;
    seller: { name: string };
    items: SaleItem[];
};
type SaleFormItem = { product_id: string; quantity: string };
type FormData = {
    document_type: 'boleta' | 'factura';
    customer_name: string;
    customer_document_type: string;
    customer_document_number: string;
    payment_status: 'paid' | 'pending';
    payment_method: string;
    items: SaleFormItem[];
    notes: string;
};
type Props = { products: Product[]; sales: Sale[] };

const money = (value: string | number) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
const paymentMethods: Record<string, string> = { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia', yape_plin: 'Yape / Plin', other: 'Otro' };

export default function SalesIndex({ products, sales }: Props) {
    const form = useForm<FormData>({
        document_type: 'boleta', customer_name: '', customer_document_type: 'DNI', customer_document_number: '',
        payment_status: 'paid', payment_method: 'cash', items: [{ product_id: '', quantity: '1' }], notes: '',
    });
    const total = form.data.items.reduce((sum, item) => {
        const product = products.find((candidate) => candidate.id.toString() === item.product_id);
        return sum + Number(product?.price ?? 0) * Number(item.quantity || 0);
    }, 0);

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/sales', { onSuccess: () => form.reset() });
    }

    function updateItem(index: number, field: keyof SaleFormItem, value: string) {
        form.setData('items', form.data.items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
    }

    function voidSale(sale: Sale) {
        const reason = window.prompt(`Motivo para anular ${sale.document_number ?? `venta #${sale.id}`}:`);
        if (!reason?.trim()) return;
        router.patch(`/sales/${sale.id}/void`, { reason: reason.trim() }, { preserveScroll: true });
    }

    return <>
        <Head title="Facturación" />
        <div className="space-y-6 p-4 md:p-8">
            <header>
                <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Peppa Pet’s · Caja</p>
                <h1 className="mt-1 text-3xl font-bold">Facturación y ventas</h1>
                <p className="mt-2 text-muted-foreground">Registra boletas o facturas internas, pagos y ventas de productos.</p>
            </header>

            <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <FileText className="mt-0.5 size-5 shrink-0" />
                <p>Estos comprobantes se registran en la clínica y sirven como constancia interna. La conexión y emisión electrónica ante SUNAT aún no está configurada.</p>
            </div>

            <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-6">
                <div className="mb-5 flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800"><ShoppingCart className="size-5" /></div>
                    <div><h2 className="font-semibold">Nuevo comprobante</h2><p className="text-sm text-muted-foreground">Al registrar la venta, se descuenta el inventario disponible.</p></div>
                </div>
                {products.length === 0 ? <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">No hay productos con stock disponibles. Revisa el <a href="/products" className="font-semibold underline">catálogo e inventario</a>.</div> : <form onSubmit={submit} className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="grid gap-2"><Label htmlFor="document-type">Tipo de comprobante</Label><select id="document-type" className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.document_type} onChange={(event) => form.setData('document_type', event.target.value as FormData['document_type'])}><option value="boleta">Boleta interna</option><option value="factura">Factura interna</option></select></div>
                        <div className="grid gap-2"><Label htmlFor="payment-status">Estado de pago</Label><select id="payment-status" className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.payment_status} onChange={(event) => form.setData((data) => ({ ...data, payment_status: event.target.value as FormData['payment_status'], payment_method: event.target.value === 'paid' ? data.payment_method || 'cash' : '' }))}><option value="paid">Pagado</option><option value="pending">Pendiente / crédito</option></select></div>
                        <div className="grid gap-2"><Label htmlFor="payment-method">Método de pago</Label><select id="payment-method" className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.payment_method} onChange={(event) => form.setData('payment_method', event.target.value)} disabled={form.data.payment_status === 'pending'} required={form.data.payment_status === 'paid'}><option value="">Selecciona un método</option>{Object.entries(paymentMethods).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><InputError message={form.errors.payment_method} /></div>
                    </div>

                    <div className="rounded-xl border p-4">
                        <h3 className="mb-3 font-semibold">Datos del cliente</h3>
                        <div className="grid gap-4 md:grid-cols-[1fr_150px_1fr]">
                            <div className="grid gap-2"><Label htmlFor="customer-name">Nombre o razón social{form.data.document_type === 'factura' ? ' *' : ''}</Label><Input id="customer-name" value={form.data.customer_name} onChange={(event) => form.setData('customer_name', event.target.value)} required={form.data.document_type === 'factura'} /><InputError message={form.errors.customer_name} /></div>
                            <div className="grid gap-2"><Label htmlFor="customer-document-type">Documento{form.data.document_type === 'factura' ? ' *' : ''}</Label><select id="customer-document-type" className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.customer_document_type} onChange={(event) => form.setData('customer_document_type', event.target.value)}><option value="DNI">DNI</option><option value="RUC">RUC</option><option value="CE">CE</option><option value="otro">Otro</option></select><InputError message={form.errors.customer_document_type} /></div>
                            <div className="grid gap-2"><Label htmlFor="customer-document-number">Número de documento{form.data.document_type === 'factura' ? ' *' : ''}</Label><Input id="customer-document-number" value={form.data.customer_document_number} onChange={(event) => form.setData('customer_document_number', event.target.value)} required={form.data.document_type === 'factura'} /><InputError message={form.errors.customer_document_number} /></div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Productos</h3><Button type="button" variant="outline" onClick={() => form.setData('items', [...form.data.items, { product_id: '', quantity: '1' }])}><Plus className="size-4" /> Agregar producto</Button></div>
                        {form.data.items.map((item, index) => <div key={index} className="grid gap-3 rounded-xl border p-3 md:grid-cols-[1fr_150px_auto] md:items-end"><div className="grid gap-2"><Label htmlFor={`sale-product-${index}`}>Producto</Label><select id={`sale-product-${index}`} className="h-9 rounded-md border bg-background px-3 text-sm" value={item.product_id} onChange={(event) => updateItem(index, 'product_id', event.target.value)} required><option value="">Selecciona un producto</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · {money(product.price)} · stock {product.stock_quantity}</option>)}</select><InputError message={form.errors[`items.${index}.product_id`]} /></div><div className="grid gap-2"><Label htmlFor={`sale-quantity-${index}`}>Cantidad</Label><Input id={`sale-quantity-${index}`} type="number" min="1" max="10000" step="1" value={item.quantity} onChange={(event) => updateItem(index, 'quantity', event.target.value)} required /><InputError message={form.errors[`items.${index}.quantity`]} /></div><Button type="button" variant="outline" size="icon" aria-label="Quitar producto" disabled={form.data.items.length === 1} onClick={() => form.setData('items', form.data.items.filter((_, itemIndex) => itemIndex !== index))}><Trash2 className="size-4" /></Button></div>)}
                        <InputError message={form.errors.items} />
                    </div>

                    <div className="grid gap-2"><Label htmlFor="sale-notes">Observación (opcional)</Label><Input id="sale-notes" value={form.data.notes} onChange={(event) => form.setData('notes', event.target.value)} placeholder="Referencia o detalle de la venta" /><InputError message={form.errors.notes} /></div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"><p className="text-lg font-semibold">Total: {money(total)}</p><Button disabled={form.processing}>{form.processing ? 'Registrando…' : 'Registrar comprobante'}</Button></div>
                </form>}
            </section>

            <section className="rounded-2xl border bg-card p-5 shadow-sm"><div className="mb-4 flex items-center gap-3"><ReceiptText className="size-5 text-teal-700" /><h2 className="text-lg font-semibold">Comprobantes recientes</h2></div>
                {sales.length === 0 ? <p className="py-5 text-center text-sm text-muted-foreground">Todavía no se registran comprobantes.</p> : <div className="divide-y">{sales.map((sale) => <article key={sale.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{sale.document_type === 'factura' ? 'Factura' : 'Boleta'} {sale.document_number ?? `#${sale.id}`}</p><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${sale.voided_at ? 'bg-red-50 text-red-800' : sale.payment_status === 'paid' ? 'bg-teal-50 text-teal-800' : 'bg-amber-50 text-amber-800'}`}>{sale.voided_at ? 'Anulada' : sale.payment_status === 'paid' ? 'Pagado' : 'Pendiente'}</span></div><p className="mt-1 text-xs text-muted-foreground">{new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' }).format(new Date(sale.created_at))} · {sale.seller.name}</p><p className="text-sm text-muted-foreground">{sale.customer_name || 'Cliente no especificado'}{sale.customer_document_number ? ` · ${sale.customer_document_type} ${sale.customer_document_number}` : ''}{sale.payment_method ? ` · ${paymentMethods[sale.payment_method] ?? sale.payment_method}` : ''}</p></div><p className="text-lg font-semibold text-teal-800">{money(sale.total)}</p></div>
                    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">{sale.items.map((item) => <li key={item.id}>{item.quantity} × {item.product_name} ({money(item.line_total)})</li>)}</ul>
                    {sale.void_reason && <p className="text-sm text-red-800">Motivo de anulación: {sale.void_reason}</p>}
                    <div className="flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" onClick={() => printReceipt(sale)}><Printer className="size-4" /> Imprimir constancia</Button>{!sale.voided_at && <Button type="button" size="sm" variant="destructive" onClick={() => voidSale(sale)}><XCircle className="size-4" /> Anular y devolver stock</Button>}</div>
                </article>)}</div>}
            </section>
        </div>
    </>;
}

function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
}

function printReceipt(sale: Sale) {
    const printWindow = window.open('', '_blank', 'width=720,height=800');
    if (!printWindow) return;
    const documentName = sale.document_type === 'factura' ? 'FACTURA INTERNA' : 'BOLETA INTERNA';
    const rows = sale.items.map((item) => `<tr><td>${item.quantity} × ${escapeHtml(item.product_name)}</td><td>${money(item.line_total)}</td></tr>`).join('');
    printWindow.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${documentName} ${escapeHtml(sale.document_number ?? '')}</title><style>body{font:15px Arial,sans-serif;color:#17212b;margin:36px}header{border-bottom:2px solid #0f766e;padding-bottom:16px}h1{font-size:22px;margin:0 0 6px}p{margin:7px 0;color:#475569}.meta{margin:20px 0}table{width:100%;border-collapse:collapse;margin:20px 0}td{padding:10px 0;border-bottom:1px solid #ddd}td:last-child{text-align:right}.total{font-size:20px;font-weight:700;text-align:right;border-top:2px solid #0f766e;padding-top:12px}.internal{margin-top:28px;font-size:12px;text-align:center;color:#64748b}@media print{body{margin:18mm}}</style></head><body><header><h1>Peppa Pet’s · Clínica Veterinaria</h1><strong>${documentName}</strong><p>${escapeHtml(sale.document_number ?? `Venta #${sale.id}`)}</p></header><div class="meta"><p>Fecha: ${new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' }).format(new Date(sale.created_at))}</p><p>Cliente: ${escapeHtml(sale.customer_name || 'No especificado')}</p><p>Documento: ${escapeHtml([sale.customer_document_type, sale.customer_document_number].filter(Boolean).join(' ') || 'No registrado')}</p><p>Pago: ${sale.payment_status === 'paid' ? 'Pagado' : 'Pendiente'}${sale.payment_method ? ` · ${escapeHtml(paymentMethods[sale.payment_method] ?? sale.payment_method)}` : ''}</p></div><table><tbody>${rows}</tbody></table><div class="total">Total: ${money(sale.total)}</div><p class="internal">Constancia de venta interna. No es un comprobante electrónico emitido ante SUNAT.</p><script>window.onload=()=>window.print()</script></body></html>`);
    printWindow.document.close();
}
