import { Head, useForm } from '@inertiajs/react';
import { Package, Plus, ShieldAlert, ShoppingBag } from 'lucide-react';
import type { FormEvent } from 'react';
import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Product = { id: number; name: string; sku: string | null; category: string | null; description: string | null; price: string; stock_quantity: number; minimum_stock: number; active: boolean };

const money = (value: string | number) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));

export default function ProductsIndex({ products, canManage }: { products: Product[]; canManage: boolean }) {
    const form = useForm({ name: '', sku: '', category: '', description: '', price: '', stock_quantity: '0', minimum_stock: '0' });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/products', { onSuccess: () => form.reset() });
    }

    return (
        <>
            <Head title="Productos" />
            <div className="space-y-6 p-4 md:p-8">
                <header><p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Peppa Pet’s · Mercado</p><h1 className="mt-1 text-3xl font-bold">Productos para mascotas</h1><p className="mt-2 text-muted-foreground">Explora los productos disponibles en la clínica.</p></header>

                {canManage && <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-6"><div className="mb-5 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800"><Plus className="size-5" /></div><div><h2 className="font-semibold">Agregar producto</h2><p className="text-sm text-muted-foreground">El stock inicial se registra en el historial de inventario.</p></div></div>
                    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <Field label="Nombre" id="product-name" error={form.errors.name}><Input id="product-name" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} required /></Field>
                        <Field label="Categoría" id="product-category" error={form.errors.category}><Input id="product-category" value={form.data.category} onChange={(event) => form.setData('category', event.target.value)} placeholder="Alimento, higiene…" /></Field>
                        <Field label="Código SKU" id="product-sku" error={form.errors.sku}><Input id="product-sku" value={form.data.sku} onChange={(event) => form.setData('sku', event.target.value)} /></Field>
                        <Field label="Precio (S/)" id="product-price" error={form.errors.price}><Input id="product-price" type="number" min="0.01" step="0.01" value={form.data.price} onChange={(event) => form.setData('price', event.target.value)} required /></Field>
                        <Field label="Stock inicial" id="product-stock" error={form.errors.stock_quantity}><Input id="product-stock" type="number" min="0" step="1" value={form.data.stock_quantity} onChange={(event) => form.setData('stock_quantity', event.target.value)} required /></Field>
                        <Field label="Avisar cuando queden" id="product-min-stock" error={form.errors.minimum_stock}><Input id="product-min-stock" type="number" min="0" step="1" value={form.data.minimum_stock} onChange={(event) => form.setData('minimum_stock', event.target.value)} required /></Field>
                        <Field label="Descripción" id="product-description" error={form.errors.description} className="sm:col-span-2 lg:col-span-3"><Input id="product-description" value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} /></Field>
                        <div className="sm:col-span-2 lg:col-span-3"><Button disabled={form.processing}>{form.processing ? 'Guardando…' : 'Agregar al catálogo'}</Button></div>
                    </form>
                </section>}

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {products.map((product) => <ProductCard key={product.id} product={product} canManage={canManage} />)}
                    {products.length === 0 && <div className="rounded-2xl border border-dashed p-10 text-center sm:col-span-2 xl:col-span-3"><ShoppingBag className="mx-auto size-8 text-teal-600" /><p className="mt-3 font-medium">El catálogo aún está vacío</p><p className="mt-1 text-sm text-muted-foreground">Consulta en la clínica por los productos disponibles.</p></div>}
                </section>
            </div>
        </>
    );
}

function ProductCard({ product, canManage }: { product: Product; canManage: boolean }) {
    const form = useForm({ quantity_change: '', notes: '' });
    const editForm = useForm({ name: product.name, sku: product.sku ?? '', category: product.category ?? '', description: product.description ?? '', price: product.price, minimum_stock: product.minimum_stock.toString(), active: product.active });
    function adjust(event: FormEvent) {
        event.preventDefault();
        form.patch(`/products/${product.id}/stock`, { preserveScroll: true, onSuccess: () => form.reset() });
    }
    function updateProduct(event: FormEvent) {
        event.preventDefault();
        editForm.patch(`/products/${product.id}`, { preserveScroll: true });
    }

    const low = product.stock_quantity <= product.minimum_stock;
    return <article className="rounded-2xl border bg-card p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div className="flex size-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800"><Package className="size-5" /></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${!product.active ? 'bg-slate-100 text-slate-700' : product.stock_quantity > 0 ? 'bg-teal-50 text-teal-800' : 'bg-rose-100 text-rose-800'}`}>{!product.active ? 'Oculto para clientes' : product.stock_quantity > 0 ? 'Disponible' : 'Agotado'}</span></div><p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{product.category || 'Producto para mascotas'}</p><h2 className="mt-1 text-lg font-semibold">{product.name}</h2>{product.description && <p className="mt-1 text-sm text-muted-foreground">{product.description}</p>}<div className="mt-4 flex items-end justify-between"><p className="text-2xl font-bold text-teal-800">{money(product.price)}</p><p className="text-sm text-muted-foreground">Stock: {product.stock_quantity}</p></div>
        {canManage && <><p className={`mt-3 flex items-center gap-1 text-xs ${low ? 'text-amber-700' : 'text-muted-foreground'}`}>{low && <ShieldAlert className="size-3.5" />}{low ? `Stock bajo · mínimo ${product.minimum_stock}` : `SKU: ${product.sku || 'Sin código'}`}</p><details className="mt-4 border-t pt-3"><summary className="cursor-pointer text-sm font-semibold text-teal-800">Editar ficha del producto</summary><form onSubmit={updateProduct} className="mt-3 grid gap-3 sm:grid-cols-2"><Field label="Nombre" id={`edit-name-${product.id}`} error={editForm.errors.name}><Input id={`edit-name-${product.id}`} value={editForm.data.name} onChange={(event) => editForm.setData('name', event.target.value)} required /></Field><Field label="SKU" id={`edit-sku-${product.id}`} error={editForm.errors.sku}><Input id={`edit-sku-${product.id}`} value={editForm.data.sku} onChange={(event) => editForm.setData('sku', event.target.value)} /></Field><Field label="Categoría" id={`edit-category-${product.id}`} error={editForm.errors.category}><Input id={`edit-category-${product.id}`} value={editForm.data.category} onChange={(event) => editForm.setData('category', event.target.value)} /></Field><Field label="Precio (S/)" id={`edit-price-${product.id}`} error={editForm.errors.price}><Input id={`edit-price-${product.id}`} type="number" min="0.01" step="0.01" value={editForm.data.price} onChange={(event) => editForm.setData('price', event.target.value)} required /></Field><Field label="Stock mínimo" id={`edit-minimum-${product.id}`} error={editForm.errors.minimum_stock}><Input id={`edit-minimum-${product.id}`} type="number" min="0" step="1" value={editForm.data.minimum_stock} onChange={(event) => editForm.setData('minimum_stock', event.target.value)} required /></Field><Field label="Descripción" id={`edit-description-${product.id}`} error={editForm.errors.description}><Input id={`edit-description-${product.id}`} value={editForm.data.description} onChange={(event) => editForm.setData('description', event.target.value)} /></Field><label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={editForm.data.active} onChange={(event) => editForm.setData('active', event.target.checked)} /> Visible en el catálogo</label><Button size="sm" disabled={editForm.processing} className="sm:col-span-2">{editForm.processing ? 'Guardando…' : 'Guardar cambios'}</Button><InputError className="sm:col-span-2" message={editForm.errors.active} /></form></details><form onSubmit={adjust} className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-2 border-t pt-4"><div className="grid gap-1"><Label className="text-xs" htmlFor={`stock-${product.id}`}>Ajuste (+ / −)</Label><Input id={`stock-${product.id}`} type="number" step="1" value={form.data.quantity_change} onChange={(event) => form.setData('quantity_change', event.target.value)} required /></div><div className="grid gap-1"><Label className="text-xs" htmlFor={`stock-note-${product.id}`}>Nota</Label><Input id={`stock-note-${product.id}`} value={form.data.notes} onChange={(event) => form.setData('notes', event.target.value)} /></div><Button className="self-end" size="sm" disabled={form.processing}>Aplicar</Button><InputError className="col-span-3" message={form.errors.quantity_change || form.errors.notes} /></form></>}
    </article>;
}

function Field({ label, id, error, className, children }: { label: string; id: string; error?: string; className?: string; children: ReactNode }) {
    return <div className={`grid gap-2 ${className ?? ''}`}><Label htmlFor={id}>{label}</Label>{children}<InputError message={error} /></div>;
}
