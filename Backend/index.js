require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sql = require('mssql');

const app = express();
app.use(cors());
app.use(express.json());

const port = Number(process.env.PORT || 5000);

function getSqlConfig() {
  return {
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD ? process.env.DB_PASSWORD.trim() : undefined,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 1433,
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  };
}

let poolPromise;
async function getPool() {
  if (!poolPromise) {
    poolPromise = sql.connect(getSqlConfig());
  }
  return poolPromise;
}

function mapOrderDescription(orderDescription) {
  if (orderDescription === 'Invoice') return 'invoice';
  if (orderDescription === 'Payment') return 'payment';
  if (orderDescription === 'Credit Note') return 'credit_note';
  return 'invoice';
}

function toSummaryRow(row) {
  const total = Number(row.TOTAL || 0);
  const notInErp = Number(row['NOT IN ERP'] || 0);
  const errors = Number(row.Errors || 0);
  return {
    locationId: row.sLocationID || row.LocationName,
    locationName: row.LocationName || row.sLocationID,
    orderDescription: row.OrderDescription,
    orderType: mapOrderDescription(row.OrderDescription),
    total,
    notInErp,
    errors,
  };
}

function buildStats(summaryRows) {
  const total = summaryRows.reduce((sum, row) => sum + row.total, 0);
  const errors = summaryRows.reduce((sum, row) => sum + row.errors, 0);
  const pending = summaryRows.reduce((sum, row) => sum + Math.max(0, row.notInErp - row.errors), 0);
  const integrated = total - pending - errors;

  const totalInvoices = summaryRows
    .filter(row => row.orderType === 'invoice')
    .reduce((sum, row) => sum + row.total, 0);
  const totalCreditNotes = summaryRows
    .filter(row => row.orderType === 'credit_note')
    .reduce((sum, row) => sum + row.total, 0);
  const totalPayments = summaryRows
    .filter(row => row.orderType === 'payment')
    .reduce((sum, row) => sum + row.total, 0);

  const pendingInvoices = summaryRows
    .filter(row => row.orderType === 'invoice')
    .reduce((sum, row) => sum + Math.max(0, row.notInErp - row.errors), 0);
  const pendingCreditNotes = summaryRows
    .filter(row => row.orderType === 'credit_note')
    .reduce((sum, row) => sum + Math.max(0, row.notInErp - row.errors), 0);
  const pendingPayments = summaryRows
    .filter(row => row.orderType === 'payment')
    .reduce((sum, row) => sum + Math.max(0, row.notInErp - row.errors), 0);

  return {
    totalInvoices: total,
    integrated,
    pending,
    failed: errors,
    totalInvoicesCount: totalInvoices,
    totalCreditNotesCount: totalCreditNotes,
    totalPaymentsCount: totalPayments,
    pendingInvoices,
    pendingCreditNotes,
    pendingPayments,
    errorTransactionsCount: errors,
    lastUpdated: new Date(),
  };
}

function buildBreakdowns(summaryRows) {
  const showMap = new Map();

  summaryRows.forEach(row => {
    const showId = row.locationId;
    if (!showMap.has(showId)) {
      showMap.set(showId, {
        showId,
        showName: row.locationName,
        total: 0,
        integrated: 0,
        pending: 0,
        failed: 0,
        stores: [],
      });
    }

    const show = showMap.get(showId);
    const integratedCount = Math.max(0, row.total - row.notInErp);
    const failedCount = row.errors;
    const pendingCount = Math.max(0, row.notInErp - failedCount);
    show.total += row.total;
    show.integrated += integratedCount;
    show.pending += pendingCount;
    show.failed += failedCount;

    let store = show.stores.find(s => s.storeId === showId);
    if (!store) {
      store = {
        storeId: showId,
        storeName: row.locationName,
        invoices: { integrated: 0, pending: 0, failed: 0 },
        payments: { integrated: 0, pending: 0, failed: 0 },
        creditNotes: { integrated: 0, pending: 0, failed: 0 },
      };
      show.stores.push(store);
    }

    const typeKey =
      row.orderType === 'invoice'
        ? 'invoices'
        : row.orderType === 'payment'
        ? 'payments'
        : 'creditNotes';
    store[typeKey].integrated += integratedCount;
    store[typeKey].pending += pendingCount;
    store[typeKey].failed += failedCount;
  });

  return Array.from(showMap.values());
}

async function fetchRecords() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT
      sLocationID,
      CASE 
          WHEN sLocationID = 'SH01' THEN 'Mandahill'
          WHEN sLocationID = 'SH02' THEN 'Cairo'
          WHEN sLocationID = 'SH03' THEN 'Kulima'
          WHEN sLocationID = 'SH04' THEN 'Crossroad'
          WHEN sLocationID = 'SH05' THEN 'Chingola'
          WHEN sLocationID = 'SH06' THEN 'Kabwe'
          WHEN sLocationID = 'SH07' THEN 'Kitwe'
          WHEN sLocationID = 'SH08' THEN 'Ndola'
          WHEN sLocationID = 'SH09' THEN 'Cosmopolitan'
          WHEN sLocationID = 'SH10' THEN 'Mazabuka'
          WHEN sLocationID = 'SH11' THEN 'Corporate'
          WHEN sLocationID = 'SH12' THEN 'Solwezi'
          WHEN sLocationID = 'SH13' THEN 'Chipata'
          WHEN sLocationID = 'SH14' THEN 'Pinnacle'
          WHEN sLocationID = 'SH15' THEN 'TwinPalms'
          WHEN sLocationID = 'SH16' THEN 'AirPort'
          WHEN sLocationID = 'SH17' THEN 'East Park'
          WHEN sLocationID = 'SH18' THEN 'Great North'
          WHEN sLocationID = 'SH19' THEN 'Choma'
          WHEN sLocationID = 'SH20' THEN 'Mansa'
          WHEN sLocationID = 'SH21' THEN 'Kafue'
          ELSE sLocationID
      END AS LocationName,
      CASE 
          WHEN OrderType = 2 THEN 'Invoice'
          WHEN OrderType = 3 THEN 'Credit Note'
          WHEN OrderType = 4 THEN 'Payment'
          ELSE 'Other'
      END AS OrderDescription,
      COUNT(sTranNo) AS TOTAL,
      SUM(CASE WHEN nPosted <> 1 THEN 1 ELSE 0 END) AS [NOT IN ERP],
      SUM(CASE WHEN nPosted IN (-99, -41) THEN 1 ELSE 0 END) AS Errors
    FROM tblorders
    WHERE CAST(EntryDate AS DATE) = CAST(GETDATE() AS DATE)
      AND OrderType <> 1
    GROUP BY 
      sLocationID, 
      OrderType
    ORDER BY 
      sLocationID
  `);
  return result.recordset.map(toSummaryRow);
}

async function fetchIntegrationErrors() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT
      sTranType as TransType, 
      CONVERT(VARCHAR(20), [dtDate], 101) AS TransDate,
      CONVERT(VARCHAR(20), [tmTime], 108) AS TransTime,
      sTranNo as TransNo,
      sCustomerNo as CustomerNo,
      sItemNo as ItemNo, 
      sMessage as Message, 
      lLogNO
    FROM tblIntegrationLogDtl 
    WHERE lLogNo = (SELECT MAX(lLogNO) FROM tblIntegrationLogHdr)
      AND sMessage NOT IN ('Posting unsuccessful.', 'Started.', 'Completed.')
      AND sMessage NOT LIKE 'Records to process:%'
      AND sMessage NOT LIKE 'No credit notes found%'
      AND sMessage NOT LIKE 'No invoices found%'
      AND sMessage NOT LIKE 'Sage 300 Error: G/L transaction creation completed.'
      AND sMessage NOT LIKE 'Sage 300 Error: Invoice posting sequence%'
      AND sTranType NOT IN (
        'Claim transactions',
        'Claim transactions - Stock Adjustments',
        'Claim transactions - IBT',
        'Claim transactions - POS',
        'Sage 300 Retail',
        'ACCPAC',
        'Claim transactions - PO',
        'PO - Orders',
        'PO - Receipts',
        'PO - Invoices',
        'PO - Returns',
        'PO - Credit/Debit Notes',
        'Stock Adjustments',
        'Stock adjustments',
        'IBT',
        'IC Day-End',
        'Customers',
        'Receipts',
        'Posting AR Receipt Batch(es)'
      )
  `);
  return result.recordset;
}

app.get('/api/records', async (req, res) => {
  try {
    const records = await fetchRecords();
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch records.' });
  }
});

app.get('/api/integration-errors', async (req, res) => {
  try {
    const errors = await fetchIntegrationErrors();
    res.json(errors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch integration errors.' });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const records = await fetchRecords();
    res.json(buildStats(records));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

app.get('/api/breakdowns', async (req, res) => {
  try {
    const records = await fetchRecords();
    res.json(buildBreakdowns(records));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch breakdowns.' });
  }
});

app.get('/api/dashboard', async (req, res) => {
  try {
    const records = await fetchRecords();
    res.json({
      stats: buildStats(records),
      breakdowns: buildBreakdowns(records),
      records,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch dashboard data.' });
  }
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
