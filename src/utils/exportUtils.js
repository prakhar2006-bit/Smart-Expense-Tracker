import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

/**
 * Super-Safe Filename Logic
 */
const getCleanFilename = (format) => {
  const d = new Date();
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const ext = format === 'Excel' ? 'xlsx' : 'pdf';
  return `SmartExpenseTracker_Report_${format}_${dateStr}.${ext}`;
};

/**
 * Formats a date for display inside the report
 */
const formatDateDisplay = (dateStr) => {
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch (e) {
    return 'N/A';
  }
};

/**
 * Exports expenses to PDF
 */
export const exportToPDF = (expenses) => {
  console.log('--- EXPORTING PDF (FileSaver active) ---', expenses);
  if (!expenses || expenses.length === 0) return;

  try {
    const doc = new jsPDF();
    const primaryColor = [124, 106, 255];

    // --- Header ---
    doc.setFontSize(22);
    doc.setTextColor(...primaryColor);
    doc.setFont('helvetica', 'bold');
    doc.text('Smart Expense Tracker', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 120);
    doc.text('Personal Financial Report', 14, 28);

    // --- Content ---
    const dates = expenses.map(e => new Date(e.date));
    const validDates = dates.filter(d => !isNaN(d.getTime()));
    const minDate = validDates.length > 0 ? new Date(Math.min(...validDates)) : new Date();
    const maxDate = validDates.length > 0 ? new Date(Math.max(...validDates)) : new Date();
    
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 60);
    doc.text(`Period: ${formatDateDisplay(minDate)} - ${formatDateDisplay(maxDate)}`, 14, 42);

    const categoryMap = expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {});

    const tableData = Object.entries(categoryMap).map(([cat, amount]) => [
      cat,
      `INR ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
    ]);

    autoTable(doc, {
      startY: 50,
      head: [['Category', 'Total Spent']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: primaryColor, textColor: [255, 255, 255] },
    });

    // --- SAVE AS PDF ---
    const fileName = getCleanFilename('PDF');
    const pdfBlob = doc.output('blob');
    
    // Use FileSaver.js to guarantee the filename and extension are respected
    saveAs(pdfBlob, fileName);
    
    console.log('PDF Export successful');
  } catch (error) {
    console.error('Failed to export PDF:', error);
  }
};

/**
 * Exports expenses to Excel
 */
export const exportToExcel = (expenses) => {
  console.log('--- EXPORTING EXCEL (FileSaver active) ---', expenses);
  if (!expenses || expenses.length === 0) return;

  try {
    const summaryData = Object.entries(
      expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
      }, {})
    ).map(([Category, Amount]) => ({ Category, 'Amount (INR)': Amount }));

    const detailedData = expenses.map(exp => ({
      Date: formatDateDisplay(exp.date),
      Category: exp.category,
      Description: exp.note || exp.description || '-',
      Amount: exp.amount
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryData), 'Summary');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(detailedData), 'Details');

    // --- SAVE AS EXCEL ---
    const fileName = getCleanFilename('Excel');
    
    // Generate buffer
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const excelBlob = new Blob([wbout], { type: 'application/octet-stream' });
    
    // Use FileSaver.js to guarantee the filename and extension are respected
    saveAs(excelBlob, fileName);

    console.log('Excel Export successful');
  } catch (error) {
    console.error('Failed to export Excel:', error);
  }
};
