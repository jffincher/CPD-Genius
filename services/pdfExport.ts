import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CPDEntry, Institution, UserGoal, UserProfile } from '../types';

interface ExportOptions {
  institution: Institution;
  profile: UserProfile;
  goal: UserGoal;
  entries: CPDEntry[];
  periodLabel?: string;
}

type RGB = [number, number, number];

const hexToRgb = (hex: string): RGB => {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [37, 99, 235];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const tintRgb = (rgb: RGB, amount: number): RGB => [
  Math.round(rgb[0] + (255 - rgb[0]) * amount),
  Math.round(rgb[1] + (255 - rgb[1]) * amount),
  Math.round(rgb[2] + (255 - rgb[2]) * amount),
];

const formatDate = (iso: string): string => {
  if (!iso) return '-';
  const parsed = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getSafeFilenamePart = (value: string): string =>
  value
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'CPD';

// Strip characters outside Latin-1 so built-in Helvetica font renders cleanly
const sanitizePdfText = (value?: string): string => {
  if (!value) return '';
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2122/g, ' TM')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');
};

export const generateInstitutionPDF = ({
  institution,
  profile,
  goal,
  entries,
  periodLabel,
}: ExportOptions): string => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const accent = hexToRgb(institution.accentHex);
  const accentSoft = tintRgb(accent, 0.91);
  const accentBorder = tintRgb(accent, 0.72);
  const slate900: RGB = [15, 23, 42];
  const slate700: RGB = [51, 65, 85];
  const slate500: RGB = [100, 116, 139];
  const slate200: RGB = [226, 232, 240];
  const slate50: RGB = [248, 250, 252];

  const sortedEntries = [...entries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const totalMinutes = sortedEntries.reduce((sum, e) => sum + e.durationMinutes, 0);
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10;
  const targetHours = goal.targetHours > 0 ? goal.targetHours : institution.annualTargetHours;
  const progressPct = Math.min(100, Math.round((totalHours / targetHours) * 100));
  const avgMinutes = sortedEntries.length > 0 ? Math.round(totalMinutes / sortedEntries.length) : 0;
  const reflectionsCount = sortedEntries.filter((e) => e.reflection && e.reflection.trim().length > 0).length;
  const unitLabel = institution.cpdUnit;
  const unitShort = unitLabel === 'credits' ? 'credits' : unitLabel === 'PDH' ? 'PDH' : 'hrs';

  const dateGenerated = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const computedPeriod = (() => {
    if (periodLabel) return periodLabel;
    if (sortedEntries.length === 0) {
      return `${formatDate(goal.periodStart)} - ${formatDate(goal.periodEnd)}`;
    }
    return `${formatDate(sortedEntries[0].date)} - ${formatDate(sortedEntries[sortedEntries.length - 1].date)}`;
  })();

  // ===== TOP HEADER BANNER =====
  const headerHeight = 36;
  doc.setFillColor(...accent);
  doc.rect(0, 0, pageWidth, headerHeight, 'F');

  // Subtle decorative side strip
  doc.setFillColor(...tintRgb(accent, 0.25));
  doc.rect(0, headerHeight - 2, pageWidth, 2, 'F');

  // Sector badge pill in top-left
  const sectorLabel = institution.sector === 'medical' ? 'MEDICAL & HEALTHCARE' : 'ENGINEERING';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text(
    sanitizePdfText(`${sectorLabel}  |  ${institution.region.toUpperCase()}`),
    margin,
    11
  );

  // Acronym badge on right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  const badgeWidth = Math.max(28, doc.getTextWidth(sanitizePdfText(institution.acronym)) + 12);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(pageWidth - margin - badgeWidth, 8, badgeWidth, 12, 2, 2, 'F');
  doc.setTextColor(...accent);
  doc.text(
    sanitizePdfText(institution.acronym),
    pageWidth - margin - badgeWidth / 2,
    15.8,
    { align: 'center' }
  );

  // Institution Full Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15.5);
  doc.setTextColor(255, 255, 255);
  const nameLines = doc.splitTextToSize(
    sanitizePdfText(institution.name),
    contentWidth - badgeWidth - 6
  );
  doc.text(nameLines, margin, 19);

  // Subtitle
  const subY = nameLines.length > 1 ? 30 : 26.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(235, 242, 250);
  doc.text(
    sanitizePdfText(`CPD Compliance Summary  |  ${institution.framework}`),
    margin,
    subY
  );

  let cursorY = headerHeight + 8;

  // ===== MEMBER & REPORTING PERIOD DETAILS CARD =====
  doc.setFillColor(...slate50);
  doc.setDrawColor(...slate200);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, cursorY, contentWidth, 26, 2, 2, 'FD');

  const col1X = margin + 5;
  const col2X = margin + contentWidth * 0.36;
  const col3X = margin + contentWidth * 0.68;

  const drawField = (label: string, value: string, x: number, y: number, maxW: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...slate500);
    doc.text(label.toUpperCase(), x, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(...slate900);
    const truncated = doc.splitTextToSize(sanitizePdfText(value || 'Not provided'), maxW)[0] || '-';
    doc.text(truncated, x, y + 4.8);
  };

  drawField('Member Name', profile.memberName || 'Not provided', col1X, cursorY + 7, contentWidth * 0.32);
  drawField(
    'Registration / Member No.',
    profile.membershipNumber || 'Not provided',
    col2X,
    cursorY + 7,
    contentWidth * 0.3
  );
  drawField('Date Generated', dateGenerated, col3X, cursorY + 7, contentWidth * 0.28);

  drawField('Role / Specialty', profile.roleTitle || 'Not provided', col1X, cursorY + 17.5, contentWidth * 0.32);
  drawField('Reporting Period', computedPeriod, col2X, cursorY + 17.5, contentWidth * 0.3);
  drawField('CPD Cycle', institution.cycleLength, col3X, cursorY + 17.5, contentWidth * 0.28);

  cursorY += 32;

  // ===== EXECUTIVE SUMMARY KPI CARDS =====
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...slate900);
  doc.text('Executive Summary', margin, cursorY);
  cursorY += 4;

  const kpiGap = 4;
  const kpiWidth = (contentWidth - kpiGap * 3) / 4;
  const kpiHeight = 19;

  const kpis = [
    {
      label: `Total ${unitLabel.charAt(0).toUpperCase() + unitLabel.slice(1)}`,
      value: `${totalHours.toFixed(1)}`,
      sub: `${totalMinutes} mins logged`,
      highlight: true,
    },
    {
      label: 'Annual Target',
      value: `${targetHours} ${unitShort}`,
      sub: `${progressPct}% achieved`,
      highlight: false,
    },
    {
      label: 'Activities Logged',
      value: `${sortedEntries.length}`,
      sub: `${reflectionsCount} with reflections`,
      highlight: false,
    },
    {
      label: 'Avg. Duration',
      value: `${avgMinutes} min`,
      sub: `${(avgMinutes / 60).toFixed(1)} hrs / entry`,
      highlight: false,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (kpiWidth + kpiGap);
    if (kpi.highlight) {
      doc.setFillColor(...accentSoft);
      doc.setDrawColor(...accentBorder);
    } else {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...slate200);
    }
    doc.roundedRect(x, cursorY, kpiWidth, kpiHeight, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(...slate500);
    doc.text(kpi.label.toUpperCase(), x + 3.5, cursorY + 5.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    doc.setTextColor(...(kpi.highlight ? accent : slate900));
    doc.text(kpi.value, x + 3.5, cursorY + 11.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...slate500);
    doc.text(kpi.sub, x + 3.5, cursorY + 16.3);
  });

  cursorY += kpiHeight + 5;

  // Progress Bar
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...slate700);
  const remaining = Math.max(0, targetHours - totalHours);
  const statusText =
    totalHours >= targetHours
      ? `Target met (${progressPct}% of ${targetHours} ${unitShort})`
      : `${progressPct}% complete - ${remaining.toFixed(1)} ${unitShort} remaining to reach target`;
  doc.text(`Target Progress: ${statusText}`, margin, cursorY + 2.5);

  doc.setFillColor(...slate200);
  doc.roundedRect(margin, cursorY + 4.5, contentWidth, 3.8, 1.8, 1.8, 'F');
  if (progressPct > 0) {
    const fillWidth = Math.max(3.6, (contentWidth * progressPct) / 100);
    doc.setFillColor(...accent);
    doc.roundedRect(margin, cursorY + 4.5, fillWidth, 3.8, 1.8, 1.8, 'F');
  }

  cursorY += 14;

  // ===== BREAKDOWN TABLES (SIDE BY SIDE) =====
  if (sortedEntries.length > 0) {
    const halfW = (contentWidth - 6) / 2;

    const categoryTotals: Record<string, { minutes: number; count: number }> = {};
    const typeTotals: Record<string, { minutes: number; count: number }> = {};

    sortedEntries.forEach((entry) => {
      if (!categoryTotals[entry.category]) categoryTotals[entry.category] = { minutes: 0, count: 0 };
      categoryTotals[entry.category].minutes += entry.durationMinutes;
      categoryTotals[entry.category].count += 1;

      if (!typeTotals[entry.type]) typeTotals[entry.type] = { minutes: 0, count: 0 };
      typeTotals[entry.type].minutes += entry.durationMinutes;
      typeTotals[entry.type].count += 1;
    });

    const categoryRows = Object.entries(categoryTotals)
      .sort((a, b) => b[1].minutes - a[1].minutes)
      .map(([name, stat]) => {
        const hrs = (stat.minutes / 60).toFixed(1);
        const pct = totalMinutes > 0 ? Math.round((stat.minutes / totalMinutes) * 100) : 0;
        return [sanitizePdfText(name), `${stat.count}`, `${hrs}`, `${pct}%`];
      });

    const typeRows = Object.entries(typeTotals)
      .sort((a, b) => b[1].minutes - a[1].minutes)
      .map(([name, stat]) => {
        const hrs = (stat.minutes / 60).toFixed(1);
        const pct = totalMinutes > 0 ? Math.round((stat.minutes / totalMinutes) * 100) : 0;
        return [sanitizePdfText(name), `${stat.count}`, `${hrs}`, `${pct}%`];
      });

    const breakdownStartY = cursorY;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...slate900);
    doc.text('Breakdown by Category', margin, breakdownStartY);
    doc.text('Breakdown by Activity Type', margin + halfW + 6, breakdownStartY);

    autoTable(doc, {
      startY: breakdownStartY + 2.5,
      margin: { left: margin, right: pageWidth - margin - halfW },
      tableWidth: halfW,
      head: [['Category', 'No.', unitShort === 'credits' ? 'Cr.' : unitShort === 'PDH' ? 'PDH' : 'Hrs', '%']],
      body: categoryRows,
      theme: 'grid',
      headStyles: {
        fillColor: accent,
        textColor: [255, 255, 255],
        fontSize: 7.4,
        fontStyle: 'bold',
        cellPadding: 2.2,
      },
      styles: {
        fontSize: 7.4,
        textColor: slate700,
        cellPadding: 2,
        lineColor: slate200,
        lineWidth: 0.2,
      },
      columnStyles: {
        0: { cellWidth: halfW - 34 },
        1: { halign: 'right', cellWidth: 10 },
        2: { halign: 'right', cellWidth: 12 },
        3: { halign: 'right', cellWidth: 12 },
      },
    });
    const leftEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

    autoTable(doc, {
      startY: breakdownStartY + 2.5,
      margin: { left: margin + halfW + 6, right: margin },
      tableWidth: halfW,
      head: [['Activity Type', 'No.', unitShort === 'credits' ? 'Cr.' : unitShort === 'PDH' ? 'PDH' : 'Hrs', '%']],
      body: typeRows,
      theme: 'grid',
      headStyles: {
        fillColor: slate700,
        textColor: [255, 255, 255],
        fontSize: 7.4,
        fontStyle: 'bold',
        cellPadding: 2.2,
      },
      styles: {
        fontSize: 7.4,
        textColor: slate700,
        cellPadding: 2,
        lineColor: slate200,
        lineWidth: 0.2,
      },
      columnStyles: {
        0: { cellWidth: halfW - 34 },
        1: { halign: 'right', cellWidth: 10 },
        2: { halign: 'right', cellWidth: 12 },
        3: { halign: 'right', cellWidth: 12 },
      },
    });
    const rightEndY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

    cursorY = Math.max(leftEndY, rightEndY) + 7;
  }

  // ===== INSTITUTION REQUIREMENTS CHECKLIST =====
  const reqBoxPadding = 4;
  const reqLines = institution.requirements.map((r) =>
    doc.splitTextToSize(sanitizePdfText(`- ${r}`), contentWidth - reqBoxPadding * 2 - 2)
  );
  const totalReqLineCount = reqLines.reduce((acc, l) => acc + l.length, 0);
  const reqBoxHeight = 9 + totalReqLineCount * 3.9 + reqBoxPadding;

  if (cursorY + reqBoxHeight > pageHeight - 25) {
    doc.addPage();
    cursorY = 18;
  }

  doc.setFillColor(...accentSoft);
  doc.setDrawColor(...accentBorder);
  doc.setLineWidth(0.25);
  doc.roundedRect(margin, cursorY, contentWidth, reqBoxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...accent);
  doc.text(
    sanitizePdfText(`${institution.acronym} CPD Framework Key Expectations`),
    margin + reqBoxPadding,
    cursorY + 6
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...slate700);
  let reqY = cursorY + 10.5;
  reqLines.forEach((lines) => {
    doc.text(lines, margin + reqBoxPadding + 1, reqY);
    reqY += lines.length * 3.9;
  });

  cursorY += reqBoxHeight + 8;

  // ===== DETAILED ACTIVITY LOG TABLE =====
  if (cursorY > pageHeight - 40) {
    doc.addPage();
    cursorY = 18;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...slate900);
  doc.text('Detailed Activity Log', margin, cursorY);
  cursorY += 3;

  if (sortedEntries.length === 0) {
    doc.setFillColor(...slate50);
    doc.setDrawColor(...slate200);
    doc.roundedRect(margin, cursorY, contentWidth, 18, 2, 2, 'FD');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(...slate500);
    doc.text(
      'No CPD activities have been logged for this reporting period yet.',
      pageWidth / 2,
      cursorY + 10.5,
      { align: 'center' }
    );
    cursorY += 25;
  } else {
    const logRows = sortedEntries.map((entry, idx) => {
      const hoursStr = `${(entry.durationMinutes / 60).toFixed(1)} ${unitShort}\n(${entry.durationMinutes} min)`;
      const parts: string[] = [];
      if (entry.description && entry.description.trim()) {
        parts.push(entry.description.trim());
      }
      if (entry.reflection && entry.reflection.trim()) {
        parts.push(`Reflection: ${entry.reflection.trim()}`);
      }
      const notes = parts.length > 0 ? parts.join('\n\n') : '-';
      return [
        `${idx + 1}`,
        formatDate(entry.date),
        sanitizePdfText(entry.title),
        sanitizePdfText(`${entry.category}\n${entry.type}`),
        hoursStr,
        sanitizePdfText(notes),
      ];
    });

    autoTable(doc, {
      startY: cursorY,
      margin: { left: margin, right: margin, bottom: 18 },
      head: [['#', 'Date', 'Activity Title', 'Category / Type', 'Duration', 'Evidence & Reflection']],
      body: logRows,
      theme: 'striped',
      alternateRowStyles: { fillColor: slate50 },
      headStyles: {
        fillColor: accent,
        textColor: [255, 255, 255],
        fontSize: 7.4,
        fontStyle: 'bold',
        cellPadding: 2.6,
      },
      styles: {
        fontSize: 7.4,
        textColor: slate700,
        cellPadding: 2.4,
        overflow: 'linebreak',
        valign: 'top',
        lineColor: slate200,
        lineWidth: 0.15,
      },
      columnStyles: {
        0: { cellWidth: 7, halign: 'center', textColor: slate500 },
        1: { cellWidth: 20 },
        2: { cellWidth: 33, fontStyle: 'bold', textColor: slate900 },
        3: { cellWidth: 28 },
        4: { cellWidth: 20, halign: 'right' },
        5: { cellWidth: contentWidth - 108 },
      },
      didDrawPage: () => {
        // Running header for continuation pages
        const currentPage = doc.getNumberOfPages();
        if (currentPage > 1) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.5);
          doc.setTextColor(...slate500);
          doc.text(
            sanitizePdfText(`${institution.acronym} - CPD Compliance Summary`),
            margin,
            9
          );
          doc.setFont('helvetica', 'normal');
          doc.text(
            sanitizePdfText(profile.memberName || computedPeriod),
            pageWidth - margin,
            9,
            { align: 'right' }
          );
          doc.setDrawColor(...slate200);
          doc.setLineWidth(0.2);
          doc.line(margin, 11, pageWidth - margin, 11);
        }
      },
    });

    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;
  }

  // ===== MEMBER DECLARATION & SIGN-OFF =====
  const declHeight = 40;
  if (cursorY + declHeight > pageHeight - 16) {
    doc.addPage();
    cursorY = 18;
  }

  doc.setFillColor(...slate50);
  doc.setDrawColor(...slate200);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, cursorY, contentWidth, declHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...slate900);
  doc.text('Member Declaration', margin + 5, cursorY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...slate700);
  const declLines = doc.splitTextToSize(
    sanitizePdfText(institution.declarationText),
    contentWidth - 10
  );
  doc.text(declLines, margin + 5, cursorY + 12.5);

  const sigY = cursorY + 31;
  doc.setDrawColor(...slate500);
  doc.setLineWidth(0.3);

  // Signature line
  doc.line(margin + 5, sigY, margin + 68, sigY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(...slate500);
  doc.text('Member Signature', margin + 5, sigY + 4);

  // Printed name / Reg no. line
  doc.line(margin + 75, sigY, margin + 138, sigY);
  doc.text('Printed Name / Registration No.', margin + 75, sigY + 4);
  if (profile.memberName || profile.membershipNumber) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...slate900);
    doc.text(
      sanitizePdfText(
        [profile.memberName, profile.membershipNumber].filter(Boolean).join(' - ')
      ),
      margin + 75,
      sigY - 1.5
    );
  }

  // Date line
  doc.line(margin + 145, sigY, margin + contentWidth - 5, sigY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(...slate500);
  doc.text('Date', margin + 145, sigY + 4);

  // ===== PAGE FOOTERS =====
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...slate200);
    doc.setLineWidth(0.2);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...slate500);
    doc.text(
      sanitizePdfText(
        `${institution.acronym} CPD Summary  |  Generated ${dateGenerated}  |  CPD Genius`
      ),
      margin,
      pageHeight - 7.5
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 7.5, {
      align: 'right',
    });
  }

  const filename = `${getSafeFilenamePart(institution.acronym)}-CPD-Summary-${new Date().getFullYear()}.pdf`;
  doc.save(filename);
  return filename;
};
