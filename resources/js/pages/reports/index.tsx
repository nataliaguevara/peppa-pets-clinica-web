import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Banknote, Boxes, CalendarDays, Package } from 'lucide-react';
import type { ReactNode } from 'react';

type DailySale = { date: string; label: string; total: number; count: number };
type LowStock = { id: number; name: string; stock_quantity: number; minimum_stock: number };
type Movement = { id: number; product: { name: string }; type: string; quantity: number; notes: string | null; created_at: string };
type Props = { summary: { salesToday: number; salesMonth: number; transactionsToday: number; lowStockCount: number }; dailySales: DailySale[]; lowStock: LowStock[]; recentMovements: Movement[] };

const money = (value: string | number) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));

export default function ReportsIndex({ summary, dailySales, lowStock, recentMovements }: Props) {
    const maxSale = Math.max(1, ...dailySales.map((day) => day.total));
    return (
        <>
            <Head title="Reportes" />
            <div className="space-y-6 p-4 md:p-8">
                <header><p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Peppa Pet’s · Administración</p><h1 className="mt-1 text-3xl font-bold">Resumen del negocio</h1><p className="mt-2 text-muted-foreground">Ventas recientes e inventario que requiere atención.</p></header>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Metric icon={<Banknote />} label="Ventas de hoy" value={money(summary.salesToday)} accent="teal" />
                    <Metric icon={<CalendarDays />} label="Ventas del mes" value={money(summary.salesMonth)} accent="blue" />
                    <Metric icon={<Boxes />} label="Transacciones de hoy" value={summary.transactionsToday.toString()} accent="pink" />
                    <Metric icon={<AlertTriangle />} label="Productos en stock bajo" value={summary.lowStockCount.toString()} accent={summary.lowStockCount > 0 ? 'amber' : 'teal'} />
                </section>

                <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-6"><div className="mb-5"><h2 className="text-lg font-semibold">Ventas · últimos 14 días</h2><p className="text-sm text-muted-foreground">Total diario registrado en caja.</p></div><div className="flex h-56 items-end gap-2 overflow-x-auto border-b pb-2">{dailySales.map((day) => <div key={day.date} className="flex h-full min-w-7 flex-1 flex-col items-center justify-end gap-2"><div className="w-full rounded-t-md bg-teal-500 transition hover:bg-teal-600" style={{ height: `${Math.max(day.total > 0 ? 4 : 1, (day.total / maxSale) * 100)}%` }} title={`${day.label}: ${money(day.total)} · ${day.count} ventas`} /><span className="whitespace-nowrap text-[10px] text-muted-foreground">{day.label}</span></div>)}</div></section>

                <section className="grid gap-4 xl:grid-cols-2">
                    <div className="rounded-2xl border bg-card p-5 shadow-sm"><div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Revisar inventario</h2><p className="text-sm text-muted-foreground">Productos en o bajo su mínimo configurado.</p></div><Link href="/products" className="text-sm font-semibold text-teal-700 hover:underline">Abrir catálogo</Link></div>{lowStock.length === 0 ? <p className="rounded-xl bg-teal-50 p-4 text-sm text-teal-900">No hay productos por debajo del nivel mínimo.</p> : <div className="divide-y">{lowStock.map((product) => <div key={product.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><div className="flex items-center gap-3"><Package className="size-4 text-amber-700" /><p className="font-medium">{product.name}</p></div><p className="text-sm"><span className="font-semibold text-amber-800">{product.stock_quantity}</span><span className="text-muted-foreground"> / mínimo {product.minimum_stock}</span></p></div>)}</div>}</div>
                    <div className="rounded-2xl border bg-card p-5 shadow-sm"><div className="mb-4"><h2 className="text-lg font-semibold">Movimientos recientes</h2><p className="text-sm text-muted-foreground">Entradas y salidas registradas.</p></div>{recentMovements.length === 0 ? <p className="py-4 text-center text-sm text-muted-foreground">Aún no hay movimientos de inventario.</p> : <div className="divide-y">{recentMovements.map((movement) => <div key={movement.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><div className="flex min-w-0 items-center gap-3">{movement.quantity > 0 ? <ArrowUpRight className="size-4 shrink-0 text-teal-700" /> : <ArrowDownRight className="size-4 shrink-0 text-rose-700" />}<div className="min-w-0"><p className="truncate font-medium">{movement.product.name}</p><p className="text-xs text-muted-foreground">{movement.notes || (movement.type === 'sale' ? 'Venta en caja' : movement.type === 'restock' ? 'Reposición' : 'Ajuste')}</p></div></div><p className={`font-semibold ${movement.quantity > 0 ? 'text-teal-700' : 'text-rose-700'}`}>{movement.quantity > 0 ? '+' : ''}{movement.quantity}</p></div>)}</div>}</div>
                </section>
            </div>
        </>
    );
}

function Metric({ icon, label, value, accent }: { icon: ReactNode; label: string; value: string; accent: string }) {
    const colors: Record<string, string> = { teal: 'bg-teal-100 text-teal-800', blue: 'bg-blue-100 text-blue-800', pink: 'bg-pink-100 text-pink-800', amber: 'bg-amber-100 text-amber-800' };
    return <article className="rounded-2xl border bg-card p-5 shadow-sm"><div className={`flex size-10 items-center justify-center rounded-xl ${colors[accent]}`}>{icon}</div><p className="mt-4 text-sm text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></article>;
}
