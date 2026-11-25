import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(__dirname, "..", "Dental-Clinic-Management-System-Documentation.pdf");

const PAGE = {
  size: "LETTER",
  width: 612,
  height: 792,
  marginTop: 40,
  marginBottom: 46,
  marginX: 42,
};
const CONTENT_WIDTH = PAGE.width - PAGE.marginX * 2; // 528 pt
const CONTENT_BOTTOM = PAGE.height - PAGE.marginBottom; // 746 pt
const GAP = 10;
const COL_GAP = 14;

const COLORS = {
  primaryDark: "#173f50",
  accent: "#1877a7",
  text: "#18313d",
  muted: "#58707c",
  border: "#d5e2e9",
  cardBg: "#f6fafc",
  bannerBg: "#eef5f9",
  warnBg: "#fdf8ef",
  warnBorder: "#e4bc73",
  warnAccent: "#9a5b13",
  white: "#ffffff",
};

const doc = new PDFDocument({
  size: PAGE.size,
  margins: {
    top: PAGE.marginTop,
    bottom: PAGE.marginBottom,
    left: PAGE.marginX,
    right: PAGE.marginX,
  },
  bufferPages: true,
});

doc.info = {
  Title: "Dental Clinic Management System - Project and Deployment Documentation",
  Author: "Dental Clinic Management System",
  Subject: "Application architecture, verification, and production deployment",
  Keywords: "dental clinic, React, Express, PostgreSQL, Prisma, Vercel",
  CreationDate: new Date(),
};

const stream = fs.createWriteStream(output);
doc.pipe(stream);

function ensureSpace(requiredHeight) {
  if (doc.y + requiredHeight > CONTENT_BOTTOM) {
    doc.addPage();
  }
}

function measureText(text, width, { font = "Helvetica", size = 8.8, lineGap = 2 } = {}) {
  doc.font(font).fontSize(size);
  return doc.heightOfString(text, { width, lineGap });
}

function drawSectionHeading(title, x, y, width) {
  doc.font("Helvetica-Bold").fontSize(10.5).fillColor(COLORS.accent).text(title, x, y, {
    width,
    lineBreak: false,
  });
  const lineY = y + 14;
  doc
    .save()
    .moveTo(x, lineY)
    .lineTo(x + width, lineY)
    .lineWidth(0.75)
    .strokeColor(COLORS.border)
    .stroke()
    .restore();
  return lineY + 6;
}

function drawCardShell(x, y, width, height, { bg = COLORS.cardBg, border = COLORS.border, stripe = null } = {}) {
  doc.save();
  doc.roundedRect(x, y, width, height, 4).fillAndStroke(bg, border);
  if (stripe) {
    doc.rect(x, y + 3, 3.5, height - 6).fill(stripe);
  }
  doc.restore();
}

function drawKeyValueList(items, x, y, width, { labelWidth = 62, font = "Helvetica", size = 8.6, lineGap = 1.8 } = {}) {
  let cursorY = y;
  for (const [label, value] of items) {
    const valWidth = width - labelWidth;
    doc.font("Helvetica-Bold").fontSize(size).fillColor(COLORS.primaryDark).text(label, x, cursorY, {
      width: labelWidth - 4,
    });
    const h = measureText(value, valWidth, { font, size, lineGap });
    doc.font(font).fontSize(size).fillColor(COLORS.text).text(value, x + labelWidth, cursorY, {
      width: valWidth,
      lineGap,
    });
    cursorY += Math.max(h, size + 2) + 3;
  }
  return cursorY;
}

function measureKeyValueList(items, width, { labelWidth = 62, font = "Helvetica", size = 8.6, lineGap = 1.8 } = {}) {
  let total = 0;
  const valWidth = width - labelWidth;
  for (const [, value] of items) {
    const h = measureText(value, valWidth, { font, size, lineGap });
    total += Math.max(h, size + 2) + 3;
  }
  return total;
}

function drawHeaderBanner() {
  const x = PAGE.marginX;
  const y = doc.y;
  const h = 56;
  drawCardShell(x, y, CONTENT_WIDTH, h, {
    bg: COLORS.bannerBg,
    border: COLORS.border,
    stripe: COLORS.accent,
  });

  doc
    .font("Helvetica-Bold")
    .fontSize(16.5)
    .fillColor(COLORS.primaryDark)
    .text("Dental Clinic Management System", x + 14, y + 10, { width: CONTENT_WIDTH - 28 });

  doc
    .font("Helvetica")
    .fontSize(9.5)
    .fillColor(COLORS.muted)
    .text("Project, Architecture, Verification & Deployment Documentation", x + 14, y + 31, {
      width: 320,
    });

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text("React · Express · PostgreSQL · Prisma", x + 334, y + 32, {
      width: CONTENT_WIDTH - 348,
      align: "right",
    });

  doc.y = y + h + GAP;
}

function drawFullTextSection(title, text, opts = {}) {
  const padX = 10;
  const padY = 8;
  const innerW = CONTENT_WIDTH - padX * 2;
  const textH = measureText(text, innerW, { size: 8.8, lineGap: 2 });
  const totalH = padY * 2 + 19 + textH;

  ensureSpace(totalH);
  const startY = doc.y;

  if (opts.callout) {
    drawCardShell(PAGE.marginX, startY, CONTENT_WIDTH, totalH, {
      bg: opts.bg || COLORS.warnBg,
      border: opts.border || COLORS.warnBorder,
      stripe: opts.stripe || COLORS.warnAccent,
    });
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor(opts.titleColor || COLORS.warnAccent)
      .text(title, PAGE.marginX + padX + 4, startY + padY, { width: innerW - 4 });
    doc
      .font("Helvetica")
      .fontSize(8.7)
      .fillColor(COLORS.text)
      .text(text, PAGE.marginX + padX + 4, startY + padY + 15, { width: innerW - 4, lineGap: 2 });
    doc.y = startY + totalH + GAP;
    return;
  }

  const bodyY = drawSectionHeading(title, PAGE.marginX, startY, CONTENT_WIDTH);
  doc
    .font("Helvetica")
    .fontSize(8.8)
    .fillColor(COLORS.text)
    .text(text, PAGE.marginX, bodyY, { width: CONTENT_WIDTH, lineGap: 2 });
  doc.y = bodyY + textH + GAP;
}

function drawTwoColumnCards(leftSpec, rightSpec, leftRatio = 0.5) {
  const leftW = Math.floor((CONTENT_WIDTH - COL_GAP) * leftRatio);
  const rightW = CONTENT_WIDTH - COL_GAP - leftW;
  const padX = 10;
  const padY = 8;

  const leftInnerW = leftW - padX * 2;
  const rightInnerW = rightW - padX * 2;

  const leftBodyH = leftSpec.measure(leftInnerW);
  const rightBodyH = rightSpec.measure(rightInnerW);
  const cardH = Math.max(leftBodyH, rightBodyH) + padY * 2 + 20;

  ensureSpace(cardH);
  const startY = doc.y;
  const leftX = PAGE.marginX;
  const rightX = PAGE.marginX + leftW + COL_GAP;

  drawCardShell(leftX, startY, leftW, cardH);
  const leftContentY = drawSectionHeading(leftSpec.title, leftX + padX, startY + padY, leftInnerW);
  leftSpec.render(leftX + padX, leftContentY, leftInnerW);

  drawCardShell(rightX, startY, rightW, cardH);
  const rightContentY = drawSectionHeading(rightSpec.title, rightX + padX, startY + padY, rightInnerW);
  rightSpec.render(rightX + padX, rightContentY, rightInnerW);

  doc.y = startY + cardH + GAP;
}

function getPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function fitSize(srcW, srcH, maxW, maxH) {
  const scale = Math.min(maxW / srcW, maxH / srcH);
  return {
    width: srcW * scale,
    height: srcH * scale,
  };
}

function drawScreenshotCard(x, y, cardW, cardH, imagePath, caption) {
  const pad = 8;
  const captionH = 18;
  const maxImgW = cardW - pad * 2;
  const maxImgH = cardH - pad * 2 - captionH;
  const dims = getPngDimensions(imagePath);
  const fitted = fitSize(dims.width, dims.height, maxImgW, maxImgH);

  drawCardShell(x, y, cardW, cardH, { bg: COLORS.white, border: COLORS.border });

  const imgX = x + (cardW - fitted.width) / 2;
  const imgY = y + pad + (maxImgH - fitted.height) / 2;
  doc.image(imagePath, imgX, imgY, { width: fitted.width, height: fitted.height });

  doc
    .save()
    .rect(imgX, imgY, fitted.width, fitted.height)
    .lineWidth(0.5)
    .strokeColor(COLORS.border)
    .stroke()
    .restore();

  doc
    .font("Helvetica-Bold")
    .fontSize(8.2)
    .fillColor(COLORS.primaryDark)
    .text(caption, x + pad, y + cardH - captionH - 2, {
      width: cardW - pad * 2,
      align: "center",
    });
}

// ---------------- Document Content ----------------

drawHeaderBanner();

drawFullTextSection(
  "Project overview",
  "A responsive dental clinic administration application for dashboard reporting, doctor management, and patient appointment scheduling. Built with React, Express, PostgreSQL, and Prisma."
);

// Row 1: Technology Stack | API Endpoints
const techItems = [
  ["Frontend", "React, Vite, React Router, Lucide React"],
  ["Backend", "Node.js, Express, Zod, Prisma"],
  ["Database", "PostgreSQL"],
  ["Testing", "Vitest, React Testing Library, Supertest, Playwright"],
];
const apiLines = [
  ["Health", "GET /api/health"],
  ["Dashboard", "GET /api/dashboard"],
  ["Doctors", "GET, POST /api/doctors"],
  ["Doctor Item", "GET, PUT, DELETE /api/doctors/:id"],
  ["Appointments", "GET, POST /api/appointments"],
  ["Appt. Item", "GET, PUT, DELETE /api/appointments/:id"],
];

drawTwoColumnCards(
  {
    title: "Technology stack",
    measure: (w) => measureKeyValueList(techItems, w, { labelWidth: 56 }),
    render: (x, y, w) => drawKeyValueList(techItems, x, y, w, { labelWidth: 56 }),
  },
  {
    title: "API endpoints",
    measure: (w) => measureKeyValueList(apiLines, w, { labelWidth: 66, font: "Courier", size: 8.1 }),
    render: (x, y, w) => drawKeyValueList(apiLines, x, y, w, { labelWidth: 66, font: "Courier", size: 8.1 }),
  },
  0.48
);

// Row 2: Architecture | Database & Scheduling
const archText =
  "The browser communicates through a centralized API service with the Express REST API. Controllers and routes delegate database work to Prisma. PostgreSQL stores normalized Doctor and Appointment records.";
const dbText =
  "Doctor email is unique and doctor deletion is restricted by existing appointments. Appointment create/update operations validate future times and reject overlap with active appointments for the same doctor. Timestamps are stored consistently and the UI uses UTC-normalized display formatting.";

drawTwoColumnCards(
  {
    title: "Architecture",
    measure: (w) => measureText(archText, w, { size: 8.6, lineGap: 1.8 }),
    render: (x, y, w) =>
      doc.font("Helvetica").fontSize(8.6).fillColor(COLORS.text).text(archText, x, y, { width: w, lineGap: 1.8 }),
  },
  {
    title: "Database and scheduling",
    measure: (w) => measureText(dbText, w, { size: 8.6, lineGap: 1.8 }),
    render: (x, y, w) =>
      doc.font("Helvetica").fontSize(8.6).fillColor(COLORS.text).text(dbText, x, y, { width: w, lineGap: 1.8 }),
  },
  0.44
);

// Full width: Local setup
drawFullTextSection(
  "Local setup",
  "Copy .env.example to server/.env, set DATABASE_URL, run npm install, run npx prisma generate -w server, apply migrations, run the seed, and run npm run dev."
);

// Row 3: Testing & Browser Verification | Verified Local Database
const testingText =
  "Automated local frontend and backend suites pass. Frontend tests cover dashboard, empty states, and routing. Backend tests cover health, not-found responses, validation, and doctor creation.";
const browserText =
  "Playwright Chromium passed 3/3 tests: primary routing, doctor create/edit/delete, and appointment create/edit/status/delete.";
const localDbText =
  "Native PostgreSQL 17 is running locally. Prisma migration 20261124000000_init is applied and the seed script was rerun successfully without duplicate appointments. Real API CRUD verification passed for doctor and appointment create/update/delete, overlap rejection, and health.";

drawTwoColumnCards(
  {
    title: "Testing & verified browser testing",
    measure: (w) =>
      measureText(testingText, w, { size: 8.5, lineGap: 1.8 }) +
      14 +
      measureText(browserText, w, { size: 8.5, lineGap: 1.8 }),
    render: (x, y, w) => {
      doc.font("Helvetica").fontSize(8.5).fillColor(COLORS.text).text(testingText, x, y, { width: w, lineGap: 1.8 });
      const subY = y + measureText(testingText, w, { size: 8.5, lineGap: 1.8 }) + 5;
      doc
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .fillColor(COLORS.primaryDark)
        .text("Browser E2E (Playwright): ", x, subY, { width: w, continued: true })
        .font("Helvetica")
        .fillColor(COLORS.text)
        .text(browserText, { lineGap: 1.8 });
    },
  },
  {
    title: "Verified local database",
    measure: (w) => measureText(localDbText, w, { size: 8.5, lineGap: 1.8 }),
    render: (x, y, w) =>
      doc.font("Helvetica").fontSize(8.5).fillColor(COLORS.text).text(localDbText, x, y, { width: w, lineGap: 1.8 }),
  },
  0.52
);

// Row 4: Production Deployments | Repository & Deliverables
const prodLinks = [
  ["Frontend", "https://dental-clinic-web-nine.vercel.app/"],
  ["API deploy", "https://dental-clinic-api-opal.vercel.app/"],
  ["API base", "https://dental-clinic-api-opal.vercel.app/api"],
  ["API health", "https://dental-clinic-api-opal.vercel.app/api/health"],
];
const prodNote =
  "Latest health check returned HTTP 200 with a connected database. Production CRUD/E2E have not been independently verified. Keep DATABASE_URL in backend secret settings only; never expose it in the frontend build.";
const repoUrl = "https://github.com/qurban7860/Dental-Clinic-Management-System";
const repoNote =
  "Develop branch and source code are maintained in this repository. README, architecture, API, database design, testing report, and traceability files are included in /docs.";

drawTwoColumnCards(
  {
    title: "Production deployments",
    measure: (w) =>
      prodLinks.length * 13 + 4 + measureText(prodNote, w, { size: 8.2, lineGap: 1.6 }),
    render: (x, y, w) => {
      let curY = y;
      for (const [label, url] of prodLinks) {
        doc.font("Helvetica-Bold").fontSize(8.2).fillColor(COLORS.primaryDark).text(label, x, curY, {
          width: 50,
          lineBreak: false,
        });
        doc
          .font("Helvetica")
          .fontSize(8.1)
          .fillColor(COLORS.accent)
          .text(url, x + 52, curY, {
            width: w - 52,
            link: url,
            underline: true,
            lineBreak: false,
          });
        curY += 13;
      }
      doc
        .font("Helvetica")
        .fontSize(8.2)
        .fillColor(COLORS.text)
        .text(prodNote, x, curY + 3, { width: w, lineGap: 1.6 });
    },
  },
  {
    title: "Repository and deliverables",
    measure: (w) =>
      measureText(repoUrl, w, { size: 8.1, lineGap: 1.4 }) +
      6 +
      measureText(repoNote, w, { size: 8.4, lineGap: 1.8 }),
    render: (x, y, w) => {
      doc
        .font("Helvetica-Bold")
        .fontSize(8.2)
        .fillColor(COLORS.primaryDark)
        .text("Repository:", x, y, { width: w });
      const urlY = y + 12;
      doc
        .font("Helvetica")
        .fontSize(8.1)
        .fillColor(COLORS.accent)
        .text(repoUrl, x, urlY, { width: w, link: repoUrl, underline: true });
      const noteY = urlY + measureText(repoUrl, w, { size: 8.1, lineGap: 1.4 }) + 5;
      doc
        .font("Helvetica")
        .fontSize(8.4)
        .fillColor(COLORS.text)
        .text(repoNote, x, noteY, { width: w, lineGap: 1.8 });
    },
  },
  0.56
);

// Callout: Security and limitations
drawFullTextSection(
  "Security and limitations",
  "The application has no authentication or authorization and must not be used to store real patient information or protected health information. Rotate any previously exposed Supabase database password and replace the backend DATABASE_URL secret before relying on it. Production CRUD and end-to-end workflows have not been independently verified.",
  { callout: true }
);

// ---------------- Screenshots Section ----------------

const screenshotsDir = path.join(__dirname, "screenshots");
const dashboardImg = path.join(screenshotsDir, "dashboard.png");
const doctorsImg = path.join(screenshotsDir, "doctors.png");
const appointmentsImg = path.join(screenshotsDir, "appointments.png");

const hasDashboard = fs.existsSync(dashboardImg);
const hasDoctors = fs.existsSync(doctorsImg);
const hasAppointments = fs.existsSync(appointmentsImg);

if (hasDashboard || hasDoctors || hasAppointments) {
  const headingH = 26;
  const heroCardH = hasDashboard ? 388 : 0;
  const pairCardH = hasDoctors || hasAppointments ? 190 : 0;
  const totalScreensH =
    headingH + heroCardH + (hasDashboard && (hasDoctors || hasAppointments) ? 12 : 0) + pairCardH;

  ensureSpace(totalScreensH);
  let cursorY = drawSectionHeading("Application screenshots", PAGE.marginX, doc.y, CONTENT_WIDTH);
  doc
    .font("Helvetica")
    .fontSize(8.6)
    .fillColor(COLORS.muted)
    .text("Live interface views covering KPI reporting, doctor management, and appointment scheduling.", PAGE.marginX, cursorY, {
      width: CONTENT_WIDTH,
    });
  cursorY += 16;

  if (hasDashboard) {
    drawScreenshotCard(
      PAGE.marginX,
      cursorY,
      CONTENT_WIDTH,
      heroCardH,
      dashboardImg,
      "Figure 1: Dashboard — clinic KPI summary cards and upcoming appointments"
    );
    cursorY += heroCardH + 12;
  }

  if (hasDoctors || hasAppointments) {
    const colW = Math.floor((CONTENT_WIDTH - COL_GAP) / 2);
    if (hasDoctors && hasAppointments) {
      drawScreenshotCard(
        PAGE.marginX,
        cursorY,
        colW,
        pairCardH,
        doctorsImg,
        "Figure 2: Doctors — provider directory and filters"
      );
      drawScreenshotCard(
        PAGE.marginX + colW + COL_GAP,
        cursorY,
        CONTENT_WIDTH - colW - COL_GAP,
        pairCardH,
        appointmentsImg,
        "Figure 3: Appointments — patient scheduling view"
      );
    } else if (hasDoctors) {
      drawScreenshotCard(
        PAGE.marginX,
        cursorY,
        CONTENT_WIDTH,
        pairCardH,
        doctorsImg,
        "Figure 2: Doctors — provider directory and filters"
      );
    } else {
      drawScreenshotCard(
        PAGE.marginX,
        cursorY,
        CONTENT_WIDTH,
        pairCardH,
        appointmentsImg,
        "Figure 3: Appointments — patient scheduling view"
      );
    }
    cursorY += pairCardH + GAP;
  }

  doc.y = cursorY;
}

// ---------------- Running Headers & Footers ----------------

const range = doc.bufferedPageRange();
const totalPages = range.count;

for (let i = range.start; i < range.start + totalPages; i++) {
  doc.switchToPage(i);
  const pageNum = i - range.start + 1;

  if (pageNum > 1) {
    doc
      .font("Helvetica")
      .fontSize(7.8)
      .fillColor(COLORS.muted)
      .text("Dental Clinic Management System — Documentation", PAGE.marginX, 20, {
        width: CONTENT_WIDTH,
        lineBreak: false,
      });
    doc
      .save()
      .moveTo(PAGE.marginX, 31)
      .lineTo(PAGE.width - PAGE.marginX, 31)
      .lineWidth(0.5)
      .strokeColor(COLORS.border)
      .stroke()
      .restore();
  }

  const footerLineY = PAGE.height - 32;
  doc
    .save()
    .moveTo(PAGE.marginX, footerLineY)
    .lineTo(PAGE.width - PAGE.marginX, footerLineY)
    .lineWidth(0.5)
    .strokeColor(COLORS.border)
    .stroke()
    .restore();

  doc
    .font("Helvetica")
    .fontSize(7.8)
    .fillColor(COLORS.muted)
    .text("Dental Clinic Management System | Project & Deployment Documentation", PAGE.marginX, footerLineY + 6, {
      width: CONTENT_WIDTH - 80,
      lineBreak: false,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(7.8)
    .fillColor(COLORS.primaryDark)
    .text(`Page ${pageNum} of ${totalPages}`, PAGE.marginX + CONTENT_WIDTH - 80, footerLineY + 6, {
      width: 80,
      align: "right",
      lineBreak: false,
    });
}

doc.end();

stream.on("finish", () => {
  console.log(`Generated ${path.basename(output)} (${totalPages} page${totalPages === 1 ? "" : "s"})`);
});
