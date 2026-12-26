import { useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { getText, ORDER_STATUS_LABELS } from '../../lib/i18n';
import { fetchOrderItemsAdmin, updateOrderStatusAdmin } from '../../lib/storeService';
import { formatDateTime, formatJOD } from '../../lib/validation';
import { OrderItemRecord, OrderRecord, OrderStatus } from '../../types/store';

const ALL_STATUSES: OrderStatus[] = [
  'NEW',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'COMPLETED',
  'CANCELLED',
];

interface AdminOrdersPanelProps {
  orders: OrderRecord[];
  onRefresh: () => Promise<void>;
}

export function AdminOrdersPanel({ orders, onRefresh }: AdminOrdersPanelProps) {
  const { locale, showToast } = useStore();
  const t = getText(locale);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItemRecord[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [nextStatus, setNextStatus] = useState<OrderStatus>('NEW');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const openOrder = async (order: OrderRecord) => {
    setSelectedOrder(order);
    setNextStatus(order.status);
    setStatusNote('');
    setLoadingItems(true);
    try {
      const items = await fetchOrderItemsAdmin(order.id);
      setOrderItems(items);
    } catch {
      setOrderItems([]);
    } finally {
      setLoadingItems(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      const updatedHistory = await updateOrderStatusAdmin(
        selectedOrder,
        nextStatus,
        statusNote || ORDER_STATUS_LABELS[nextStatus].ar,
        statusNote || ORDER_STATUS_LABELS[nextStatus].en,
      );
      setSelectedOrder({ ...selectedOrder, status: nextStatus, statusHistory: updatedHistory });
      setStatusNote('');
      await onRefresh();
      showToast(
        locale === 'ar' ? 'تم تحديث حالة الطلب وسجل التتبع' : 'Order status & tracking updated',
        'success',
      );
    } catch {
      showToast(t.errors.generic, 'error');
    } finally {
      setUpdating(false);
    }
  };

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${o.orderNumber} ${o.customerPhone} ${o.customerName} ${o.city}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#8C7B6B] absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={locale === 'ar' ? 'بحث برقم الطلب أو الهاتف...' : 'Search order # or phone...'}
            className="w-full h-10 ps-9 pe-3 bg-white border border-[#D8CEBF] text-xs focus:outline-none focus:border-[#9C7847]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'ALL')}
          className="h-10 px-3 bg-white border border-[#D8CEBF] text-xs"
        >
          <option value="ALL">{locale === 'ar' ? 'جميع الحالات' : 'All Statuses'}</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {locale === 'ar' ? ORDER_STATUS_LABELS[s].ar : ORDER_STATUS_LABELS[s].en}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#E5DCCD] overflow-x-auto">
        <table className="w-full text-sm text-start">
          <thead className="bg-[#F4EEE4] border-b border-[#E5DCCD] text-xs text-[#5A4B3E]">
            <tr>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'رقم الطلب' : 'Order #'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'العميل' : 'Customer'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'المدينة' : 'City'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'الإجمالي' : 'Total'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'الحالة' : 'Status'}</th>
              <th className="p-3 text-start font-semibold">{locale === 'ar' ? 'التاريخ' : 'Date'}</th>
              <th className="p-3 text-end font-semibold">{locale === 'ar' ? 'تفاصيل' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE8DC]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-sm text-[#6A5B4E]">
                  {locale === 'ar' ? 'لا توجد طلبات مسجلة حتى الآن.' : 'No orders recorded yet.'}
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF7F2]">
                  <td className="p-3 text-xs font-bold text-[#3E2A1E] tabular-nums" dir="ltr">
                    {o.orderNumber}
                  </td>
                  <td className="p-3">
                    <p className="text-xs font-semibold text-[#241B15]">{o.customerName}</p>
                    <p className="text-[11px] text-[#7D6C5D] tabular-nums" dir="ltr">
                      {o.customerPhone}
                    </p>
                  </td>
                  <td className="p-3 text-xs text-[#5A4B3E]">{o.city}</td>
                  <td className="p-3 text-xs font-bold text-[#3E2A1E] tabular-nums whitespace-nowrap">
                    {formatJOD(o.total, locale)}
                  </td>
                  <td className="p-3">
                    <span className={`inline-block px-2 py-0.5 text-[11px] font-semibold border ${ORDER_STATUS_LABELS[o.status].color}`}>
                      {locale === 'ar' ? ORDER_STATUS_LABELS[o.status].ar : ORDER_STATUS_LABELS[o.status].en}
                    </span>
                  </td>
                  <td className="p-3 text-[11px] text-[#7D6C5D] tabular-nums whitespace-nowrap">
                    {formatDateTime(o.createdAt, locale)}
                  </td>
                  <td className="p-3 text-end">
                    <button
                      type="button"
                      onClick={() => openOrder(o)}
                      className="text-xs font-semibold text-[#3E2A1E] underline underline-offset-4 hover:text-[#9C7847] cursor-pointer"
                    >
                      {locale === 'ar' ? 'عرض' : 'View'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#241B15]/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5DCCD] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-[#EFE8DC] pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#241B15] tabular-nums" dir="ltr">
                  {selectedOrder.orderNumber}
                </h3>
                <p className="text-xs text-[#6A5B4E]">
                  {selectedOrder.customerName} · {selectedOrder.customerPhone} · {selectedOrder.city}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#FAF7F2] p-4 border border-[#EAE2D6]">
              <div>
                <span className="text-[#7D6C5D] block">{locale === 'ar' ? 'العنوان:' : 'Address:'}</span>
                <p className="font-medium text-[#241B15] mt-0.5">{selectedOrder.address}</p>
              </div>
              <div>
                <span className="text-[#7D6C5D] block">{locale === 'ar' ? 'ملاحظات العميل:' : 'Customer Notes:'}</span>
                <p className="font-medium text-[#241B15] mt-0.5">{selectedOrder.notes || '—'}</p>
              </div>
            </div>

            {/* Order Items Snapshot */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#3E2A1E]">
                {locale === 'ar' ? 'القطع المطلوبة (لقطة محفوظة وقت الشراء)' : 'Purchased Line Items (Snapshot)'}
              </h4>
              {loadingItems ? (
                <p className="text-xs text-[#6A5B4E] inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {locale === 'ar' ? 'جارٍ التحميل...' : 'Loading...'}
                </p>
              ) : (
                <div className="border border-[#EAE2D6] divide-y divide-[#EFE8DC] text-xs">
                  {orderItems.map((item) => (
                    <div key={item.id} className="p-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#241B15]">
                          {locale === 'ar' ? item.productNameAr : item.productNameEn}
                        </p>
                        <p className="text-[#6A5B4E]">
                          {item.selectedColor} · ×{item.quantity} ({formatJOD(item.unitPrice, locale)})
                        </p>
                      </div>
                      <span className="font-bold tabular-nums">{formatJOD(item.lineTotal, locale)}</span>
                    </div>
                  ))}
                  <div className="p-3 bg-[#FAF7F2] flex justify-between font-bold text-sm">
                    <span>{t.cart.total}</span>
                    <span className="tabular-nums">{formatJOD(selectedOrder.total, locale)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Status Update Form */}
            <div className="pt-4 border-t border-[#EFE8DC] space-y-3">
              <h4 className="text-xs font-bold text-[#3E2A1E]">
                {locale === 'ar' ? 'تحديث حالة الطلب (يُحدث تتبع العميل تلقائياً)' : 'Update Order Status (Syncs Customer Tracking)'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                  className="h-10 px-3 border border-[#D8CEBF] text-xs"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {locale === 'ar' ? ORDER_STATUS_LABELS[s].ar : ORDER_STATUS_LABELS[s].en}
                    </option>
                  ))}
                </select>
                <input
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder={locale === 'ar' ? 'ملاحظة تظهر للعميل (اختياري)' : 'Customer note (optional)'}
                  className="h-10 px-3 border border-[#D8CEBF] text-xs"
                />
              </div>
              <button
                type="button"
                disabled={updating}
                onClick={handleUpdateStatus}
                className="px-5 py-2.5 bg-[#3E2A1E] text-[#FAF7F2] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                {updating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{locale === 'ar' ? 'حفظ الحالة الجديدة' : 'Save Status Update'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
