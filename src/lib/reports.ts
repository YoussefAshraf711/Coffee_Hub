import "server-only";

import PDFDocument from "pdfkit";
import type { ReportType } from "@prisma/client";

import { ORDER_STATUS_META, type OrderStatusValue } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";

export type ReportKind = "SALES" | "ORDERS" | "CUSTOMERS";

type SeriesPoint = { label: string; revenueCents: number; orders: number };
type StatusSlice = { status: OrderStatusValue; label: string; count: number };

type ReportOrderRow = {
  orderNumber: string;
  customer: string;
  email: string;
  placedAt: string;
  totalCents: number;
  status: OrderStatusValue;
  paymentStatus: string;
  items: number;
};

export type SalesReportData = {
  kind: "SALES";
  range: { start: string; end: string };
  summary: {
    grossCents: number;
    refundedCents: number;
    netCents: number;
    successfulOrders: number;
    allOrders: number;
    averageOrderCents: number;
    unitsSold: number;
  };
  series: SeriesPoint[];
  topProducts: { name: string; units: number; revenueCents: number }[];
  statuses: StatusSlice[];
  orders: ReportOrderRow[];
};

export type OrdersReportData = {
  kind: "ORDERS";
  range: { start: string; end: string };
  summary: {
    totalOrders: number;
    delivered: number;
    cancelled: number;
    failed: number;
    fulfilmentRate: number;
    averageItems: number;
    units: number;
  };
  statuses: StatusSlice[];
  orders: ReportOrderRow[];
};

export type CustomersReportData = {
  kind: "CUSTOMERS";
  range: { start: string; end: string };
  summary: {
    totalCustomers: number;
    newCustomers: number;
    activeCustomers: number;
    suspendedCustomers: number;
    buyingCustomers: number;
    revenueCents: number;
  };
  topCustomers: {
    name: string;
    email: string;
    orders: number;
    spentCents: number;
  }[];
  newList: { name: string; email: string; createdAt: string; orders: number }[];
};

export type ReportData = SalesReportData | OrdersReportData | CustomersReportData;

type DateRange = { start: Date; end: Date };

function statusSlices(input: { status: OrderStatusValue; _count: number }[]): StatusSlice[] {
  return input.map((slice) => ({
    status: slice.status,
    label: ORDER_STATUS_META[slice.status].label,
    count: slice._count,
  }));
}

function toOrderRow(order: {
  orderNumber: string;
  status: OrderStatusValue;
  totalCents: number;
  placedAt: Date;
  user: { name: string; email: string };
  payment: { status: string } | null;
  items: { quantity: number }[];
}): ReportOrderRow {
  return {
    orderNumber: order.orderNumber,
    customer: order.user.name,
    email: order.user.email,
    placedAt: order.placedAt.toISOString(),
    totalCents: order.totalCents,
    status: order.status,
    paymentStatus: order.payment?.status ?? "—",
    items: order.items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

export async function buildReportData(
  type: ReportType,
  range: DateRange,
): Promise<{ title: string; data: ReportData }> {
  const label = `${formatDate(range.start)} – ${formatDate(range.end)}`;

  if (type === "SALES") {
    const orders = await db.order.findMany({
      where: { placedAt: { gte: range.start, lte: range.end } },
      include: {
        payment: { select: { status: true } },
        items: { select: { productName: true, quantity: true, lineTotalCents: true } },
        user: { select: { name: true, email: true } },
      },
      orderBy: { placedAt: "asc" },
    });

    const successful = orders.filter(
      (order) => order.payment?.status === "PAID" || order.payment?.status === "REFUNDED",
    );
    const refundedCents = orders
      .filter((order) => order.payment?.status === "REFUNDED")
      .reduce((sum, order) => sum + order.totalCents, 0);
    const grossCents = successful.reduce((sum, order) => sum + order.totalCents, 0);
    const netCents = grossCents - refundedCents;
    const unitsSold = successful.reduce(
      (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0,
    );

    const dayCount = Math.max(
      1,
      Math.ceil((range.end.getTime() - range.start.getTime()) / (24 * 60 * 60 * 1000)),
    );
    const bucketByMonth = dayCount > 62;
    const buckets = new Map<string, SeriesPoint>();

    for (const order of successful) {
      const key = bucketByMonth
        ? order.placedAt.toISOString().slice(0, 7)
        : order.placedAt.toISOString().slice(0, 10);
      const point = buckets.get(key) ?? { label: key, revenueCents: 0, orders: 0 };
      point.revenueCents += order.totalCents;
      point.orders += 1;
      buckets.set(key, point);
    }

    const topProducts = new Map<string, { units: number; revenueCents: number }>();
    for (const order of successful) {
      for (const item of order.items) {
        const entry = topProducts.get(item.productName) ?? { units: 0, revenueCents: 0 };
        entry.units += item.quantity;
        entry.revenueCents += item.lineTotalCents;
        topProducts.set(item.productName, entry);
      }
    }

    const statusCounts = await db.order.groupBy({
      by: ["status"],
      where: { placedAt: { gte: range.start, lte: range.end } },
      _count: true,
    });

    const data: SalesReportData = {
      kind: "SALES",
      range: { start: range.start.toISOString(), end: range.end.toISOString() },
      summary: {
        grossCents,
        refundedCents,
        netCents,
        successfulOrders: successful.length,
        allOrders: orders.length,
        averageOrderCents: successful.length > 0 ? Math.round(grossCents / successful.length) : 0,
        unitsSold,
      },
      series: [...buckets.values()].sort((a, b) => a.label.localeCompare(b.label)),
      topProducts: [...topProducts.entries()]
        .map(([name, value]) => ({ name, ...value }))
        .sort((a, b) => b.units - a.units)
        .slice(0, 10),
      statuses: statusSlices(
        statusCounts.map((slice) => ({ status: slice.status, _count: slice._count })),
      ),
      orders: orders.slice(-25).reverse().map(toOrderRow),
    };

    return { title: `Sales report · ${label}`, data };
  }

  if (type === "ORDERS") {
    const orders = await db.order.findMany({
      where: { placedAt: { gte: range.start, lte: range.end } },
      include: {
        payment: { select: { status: true } },
        items: { select: { quantity: true } },
        user: { select: { name: true, email: true } },
      },
      orderBy: { placedAt: "desc" },
    });

    const statusMap = new Map<OrderStatusValue, number>();
    for (const order of orders) {
      statusMap.set(order.status, (statusMap.get(order.status) ?? 0) + 1);
    }

    const units = orders.reduce(
      (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0,
    );
    const delivered = orders.filter((order) => order.status === "DELIVERED").length;
    const cancelled = orders.filter((order) => order.status === "CANCELLED").length;
    const failed = orders.filter((order) => order.status === "PAYMENT_FAILED").length;

    const data: OrdersReportData = {
      kind: "ORDERS",
      range: { start: range.start.toISOString(), end: range.end.toISOString() },
      summary: {
        totalOrders: orders.length,
        delivered,
        cancelled,
        failed,
        fulfilmentRate: orders.length > 0 ? delivered / orders.length : 0,
        averageItems: orders.length > 0 ? units / orders.length : 0,
        units,
      },
      statuses: [...statusMap.entries()].map(([status, count]) => ({
        status,
        label: ORDER_STATUS_META[status].label,
        count,
      })),
      orders: orders.slice(0, 100).map(toOrderRow),
    };

    return { title: `Order report · ${label}`, data };
  }

  const [customers, totalCustomers, suspendedCustomers, successfulOrders] = await Promise.all([
    db.user.findMany({
      where: { role: "CUSTOMER" },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.user.count({ where: { role: "CUSTOMER", status: "SUSPENDED" } }),
    db.order.findMany({
      where: {
        placedAt: { gte: range.start, lte: range.end },
        payment: { status: "PAID" },
      },
      select: { totalCents: true, userId: true },
    }),
  ]);

  const buyerMap = new Map<number, { orders: number; spentCents: number }>();
  for (const order of successfulOrders) {
    const entry = buyerMap.get(order.userId) ?? { orders: 0, spentCents: 0 };
    entry.orders += 1;
    entry.spentCents += order.totalCents;
    buyerMap.set(order.userId, entry);
  }

  const newCustomers = customers.filter(
    (customer) => customer.createdAt >= range.start && customer.createdAt <= range.end,
  );

  const data: CustomersReportData = {
    kind: "CUSTOMERS",
    range: { start: range.start.toISOString(), end: range.end.toISOString() },
    summary: {
      totalCustomers,
      newCustomers: newCustomers.length,
      activeCustomers: totalCustomers - suspendedCustomers,
      suspendedCustomers,
      buyingCustomers: buyerMap.size,
      revenueCents: successfulOrders.reduce((sum, order) => sum + order.totalCents, 0),
    },
    topCustomers: [...buyerMap.entries()]
      .map(([userId, value]) => {
        const customer = customers.find((item) => item.id === userId);
        return {
          name: customer?.name ?? "Unknown customer",
          email: customer?.email ?? "—",
          orders: value.orders,
          spentCents: value.spentCents,
        };
      })
      .sort((a, b) => b.spentCents - a.spentCents)
      .slice(0, 10),
    newList: newCustomers.slice(0, 20).map((customer) => ({
      name: customer.name,
      email: customer.email,
      createdAt: customer.createdAt.toISOString(),
      orders: customer._count.orders,
    })),
  };

  return { title: `Customer report · ${label}`, data };
}

// ---------------------------------------------------------------------------
// PDF rendering
// ---------------------------------------------------------------------------

const INK = "#19100b";
const MUTED = "#6b4c3a";
const ACCENT = "#a2461f";
const LINE = "#e3d6c4";

type Column = { label: string; width: number; align?: "left" | "right" };

function drawTable(doc: PDFKit.PDFDocument, columns: Column[], rows: string[][]) {
  const startX = doc.page.margins.left;
  const usable = doc.page.width - doc.page.margins.left - doc.page.margins.right;

  const drawHeader = () => {
    let x = startX;
    doc.font("Helvetica-Bold").fontSize(8).fillColor(MUTED);
    for (const column of columns) {
      doc.text(column.label.toUpperCase(), x, doc.y, {
        width: column.width * usable,
        align: column.align ?? "left",
        lineBreak: false,
      });
      x += column.width * usable;
    }
    doc.moveDown(0.45);
    const y = doc.y;
    doc
      .moveTo(startX, y)
      .lineTo(startX + usable, y)
      .strokeColor(LINE)
      .lineWidth(0.7)
      .stroke();
    doc.moveDown(0.4);
  };

  drawHeader();

  for (const row of rows) {
    const rowHeight = 16;
    if (doc.y + rowHeight > doc.page.height - doc.page.margins.bottom - 24) {
      doc.addPage();
      drawHeader();
    }

    const y = doc.y;
    let x = startX;
    doc.font("Helvetica").fontSize(8.5).fillColor(INK);
    for (let index = 0; index < columns.length; index += 1) {
      const column = columns[index];
      if (!column) continue;
      doc.text(row[index] ?? "—", x, y, {
        width: column.width * usable - 6,
        align: column.align ?? "left",
        lineBreak: false,
        ellipsis: true,
      });
      x += column.width * usable;
    }
    doc.y = y + rowHeight;
  }
}

function sectionTitle(doc: PDFKit.PDFDocument, title: string) {
  if (doc.y > doc.page.height - doc.page.margins.bottom - 80) doc.addPage();
  doc.moveDown(0.8);
  doc.font("Helvetica-Bold").fontSize(11).fillColor(ACCENT).text(title.toUpperCase());
  doc.moveDown(0.35);
}

function summaryGrid(doc: PDFKit.PDFDocument, items: [string, string][]) {
  const startX = doc.page.margins.left;
  const usable = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const cellWidth = usable / 2;
  let index = 0;

  while (index < items.length) {
    const pair = items.slice(index, index + 2);
    const y = doc.y;

    pair.forEach(([label, value], columnIndex) => {
      const x = startX + columnIndex * cellWidth;
      doc
        .font("Helvetica")
        .fontSize(7.5)
        .fillColor(MUTED)
        .text(label.toUpperCase(), x, y, {
          width: cellWidth - 12,
          lineBreak: false,
        });
      doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .fillColor(INK)
        .text(value, x, y + 11, { width: cellWidth - 12, lineBreak: false });
    });

    doc.y = y + 34;
    index += 2;
  }
}

export function renderReportPdf(report: {
  id: number;
  type: ReportType;
  title: string;
  rangeStart: Date;
  rangeEnd: Date;
  generatedAt: Date;
  generatedBy: string;
  data: ReportData;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 46,
      bufferPages: true,
      info: {
        Title: report.title,
        Author: "Coffee Hub",
        Subject: `${report.type} report`,
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const usable = doc.page.width - doc.page.margins.left - doc.page.margins.right;

    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor(ACCENT)
      .text("COFFEE HUB", { characterSpacing: 2 });
    doc.moveDown(0.3);
    doc.font("Helvetica-Bold").fontSize(20).fillColor(INK).text(report.title, { width: usable });
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(MUTED)
      .text(
        `Generated ${formatDateTime(report.generatedAt)} by ${report.generatedBy} · Report #${report.id}`,
      );
    doc.moveDown(0.6);
    doc
      .moveTo(doc.page.margins.left, doc.y)
      .lineTo(doc.page.margins.left + usable, doc.y)
      .strokeColor(ACCENT)
      .lineWidth(1)
      .stroke();

    const data = report.data;

    if (data.kind === "SALES") {
      summaryGrid(doc, [
        ["Gross sales", formatMoney(data.summary.grossCents)],
        ["Net retained", formatMoney(data.summary.netCents)],
        ["Successful orders", String(data.summary.successfulOrders)],
        ["Average order", formatMoney(data.summary.averageOrderCents)],
        ["Units sold", String(data.summary.unitsSold)],
        ["Refunded", formatMoney(data.summary.refundedCents)],
      ]);

      sectionTitle(doc, "Revenue by period");
      drawTable(
        doc,
        [
          { label: "Period", width: 0.45 },
          { label: "Orders", width: 0.2, align: "right" },
          { label: "Revenue", width: 0.35, align: "right" },
        ],
        data.series.map((point) => [
          point.label,
          String(point.orders),
          formatMoney(point.revenueCents),
        ]),
      );

      sectionTitle(doc, "Top products");
      drawTable(
        doc,
        [
          { label: "Product", width: 0.5 },
          { label: "Units", width: 0.18, align: "right" },
          { label: "Revenue", width: 0.32, align: "right" },
        ],
        data.topProducts.map((product) => [
          product.name,
          String(product.units),
          formatMoney(product.revenueCents),
        ]),
      );

      sectionTitle(doc, "Recent orders");
      drawTable(
        doc,
        [
          { label: "Order", width: 0.2 },
          { label: "Customer", width: 0.3 },
          { label: "Status", width: 0.2 },
          { label: "Total", width: 0.3, align: "right" },
        ],
        data.orders.map((order) => [
          order.orderNumber,
          order.customer,
          ORDER_STATUS_META[order.status].label,
          formatMoney(order.totalCents),
        ]),
      );
    }

    if (data.kind === "ORDERS") {
      summaryGrid(doc, [
        ["Total orders", String(data.summary.totalOrders)],
        ["Delivered", String(data.summary.delivered)],
        ["Cancelled", String(data.summary.cancelled)],
        ["Failed payments", String(data.summary.failed)],
        ["Units", String(data.summary.units)],
        ["Fulfilment rate", `${(data.summary.fulfilmentRate * 100).toFixed(1)}%`],
      ]);

      sectionTitle(doc, "Status breakdown");
      drawTable(
        doc,
        [
          { label: "Status", width: 0.7 },
          { label: "Orders", width: 0.3, align: "right" },
        ],
        data.statuses.map((status) => [status.label, String(status.count)]),
      );

      sectionTitle(doc, "Orders in range");
      drawTable(
        doc,
        [
          { label: "Order", width: 0.18 },
          { label: "Customer", width: 0.28 },
          { label: "Placed", width: 0.17 },
          { label: "Status", width: 0.17 },
          { label: "Total", width: 0.2, align: "right" },
        ],
        data.orders.map((order) => [
          order.orderNumber,
          order.customer,
          formatDate(order.placedAt),
          ORDER_STATUS_META[order.status].label,
          formatMoney(order.totalCents),
        ]),
      );
    }

    if (data.kind === "CUSTOMERS") {
      summaryGrid(doc, [
        ["Total customers", String(data.summary.totalCustomers)],
        ["New in range", String(data.summary.newCustomers)],
        ["Active accounts", String(data.summary.activeCustomers)],
        ["Suspended", String(data.summary.suspendedCustomers)],
        ["Buying customers", String(data.summary.buyingCustomers)],
        ["Revenue in range", formatMoney(data.summary.revenueCents)],
      ]);

      sectionTitle(doc, "Top customers");
      drawTable(
        doc,
        [
          { label: "Customer", width: 0.36 },
          { label: "Email", width: 0.34 },
          { label: "Orders", width: 0.12, align: "right" },
          { label: "Spent", width: 0.18, align: "right" },
        ],
        data.topCustomers.map((customer) => [
          customer.name,
          customer.email,
          String(customer.orders),
          formatMoney(customer.spentCents),
        ]),
      );

      sectionTitle(doc, "New customers");
      drawTable(
        doc,
        [
          { label: "Customer", width: 0.36 },
          { label: "Email", width: 0.38 },
          { label: "Joined", width: 0.16 },
          { label: "Orders", width: 0.1, align: "right" },
        ],
        data.newList.map((customer) => [
          customer.name,
          customer.email,
          formatDate(customer.createdAt),
          String(customer.orders),
        ]),
      );
    }

    const pages = doc.bufferedPageRange();
    for (let index = 0; index < pages.count; index += 1) {
      doc.switchToPage(index);
      doc
        .font("Helvetica")
        .fontSize(7)
        .fillColor(MUTED)
        .text(
          `Coffee Hub · ${report.title} · Page ${index + 1} of ${pages.count}`,
          doc.page.margins.left,
          doc.page.height - doc.page.margins.bottom - 10,
          { width: usable, align: "right", lineBreak: false },
        );
    }

    doc.end();
  });
}
