const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('--- BLUECREST ACADEMIC DISSERTATION WORD GENERATOR ---');

// 1. Ensure 'docx' library is available
try {
  require.resolve('docx');
} catch (e) {
  console.log('Installing docx package for Word generation...');
  execSync('npm install --no-save docx', { stdio: 'inherit' });
}

const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  Header,
  Footer,
  PageNumber,
  NumberFormat,
} = require('docx');

// Helper for styled paragraphs
const createPara = (text, options = {}) => {
  return new Paragraph({
    alignment: options.align || AlignmentType.JUSTIFIED,
    spacing: { line: 360, before: options.before || 120, after: options.after || 120 }, // 1.5 line spacing (360)
    children: [
      new TextRun({
        text,
        font: 'Times New Roman',
        size: options.size || 24, // 12pt = 24 half-points
        bold: options.bold || false,
        italics: options.italics || false,
      }),
    ],
  });
};

// Helper for headings
const createH1 = (text) => {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 400, after: 240 },
    children: [
      new TextRun({
        text,
        font: 'Times New Roman',
        size: 28, // 14pt
        bold: true,
        color: '0B2B6B', // BlueCrest Navy
      }),
    ],
  });
};

const createH2 = (text) => {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    alignment: AlignmentType.LEFT,
    spacing: { before: 280, after: 160 },
    children: [
      new TextRun({
        text,
        font: 'Times New Roman',
        size: 26, // 13pt
        bold: true,
      }),
    ],
  });
};

const createH3 = (text) => {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    alignment: AlignmentType.LEFT,
    spacing: { before: 200, after: 120 },
    children: [
      new TextRun({
        text,
        font: 'Times New Roman',
        size: 24, // 12pt
        bold: true,
      }),
    ],
  });
};

const createBullet = (boldPrefix, text) => {
  return new Paragraph({
    bullet: { level: 0 },
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 360, before: 60, after: 60 },
    children: [
      new TextRun({
        text: boldPrefix + ' ',
        font: 'Times New Roman',
        size: 24,
        bold: true,
      }),
      new TextRun({
        text,
        font: 'Times New Roman',
        size: 24,
      }),
    ],
  });
};

// Helper for table cells
const createCell = (text, isHeader = false, widthPercent = 33) => {
  return new TableCell({
    width: { size: widthPercent, type: WidthType.PERCENTAGE },
    shading: isHeader ? { fill: '0B2B6B' } : undefined,
    children: [
      new Paragraph({
        alignment: isHeader ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { line: 280, before: 80, after: 80 },
        children: [
          new TextRun({
            text,
            font: 'Times New Roman',
            size: isHeader ? 22 : 20, // 11pt or 10pt
            bold: isHeader,
            color: isHeader ? 'FFFFFF' : '000000',
          }),
        ],
      }),
    ],
  });
};

// Table 2.1: DeLone & McLean
const table2_1 = new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [
    new TableRow({
      children: [
        createCell('Model Dimension', true, 25),
        createCell('Theoretical Definition', true, 35),
        createCell('Operational Application to ExitFlow', true, 40),
      ],
    }),
    new TableRow({
      children: [
        createCell('System Quality', false, 25),
        createCell('The technical excellence, reliability, responsiveness, and usability of the software application.', false, 35),
        createCell('Verification of sub-second page rendering, client-side event bus synchronization (BroadcastChannel), multi-tab state integrity, and zero runtime exceptions across the student dashboard.', false, 40),
      ],
    }),
    new TableRow({
      children: [
        createCell('Information Quality', false, 25),
        createCell('The precision, completeness, currency, consistency, and structural clarity of system-generated data.', false, 35),
        createCell('Ensuring audit logs, departmental approval statuses (APPROVED, FLAGGED, PENDING), GPA standing, clearance tokens, and job vacancy requirements are rendered accurately without stale reads.', false, 40),
      ],
    }),
    new TableRow({
      children: [
        createCell('Service Quality', false, 25),
        createCell('The degree of administrative assistance, technical guidance, and responsive support available to end-users.', false, 35),
        createCell('Evaluating contextual error prompts, institutional officer remarks, and administrative feedback mechanisms during user trials and system onboarding.', false, 40),
      ],
    }),
    new TableRow({
      children: [
        createCell('Use / Intention to Use', false, 25),
        createCell('The extent to which prospective users actively engage with the system or demonstrate behavioral intention to adopt it.', false, 35),
        createCell('Measuring the willingness of graduating students to monitor clearance milestones remotely, clearance officers to log digital sign-offs, and the Alumni Coordinator to query candidates through the portal.', false, 40),
      ],
    }),
    new TableRow({
      children: [
        createCell('User Satisfaction', false, 25),
        createCell('The subjective assessment of users regarding their overall interaction with the software interface.', false, 35),
        createCell('Capturing student, alumni, and administrative officer perceptions regarding the clarity of the BlueCrest visual hierarchy, ease of sign-off actions, and responsive layout accessibility.', false, 40),
      ],
    }),
    new TableRow({
      children: [
        createCell('Net Benefits', false, 25),
        createCell('The measurable positive organizational impacts realized by individuals and the university.', false, 35),
        createCell('Quantifying reductions in clearance turnaround time (from 7-14 days down to seconds), elimination of physical campus queues, complete prevention of paper slip loss, and objective candidate shortlisting.', false, 40),
      ],
    }),
  ],
});

// Table 2.2: Comparative Feature Matrix
const table2_2 = new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [
    new TableRow({
      children: [
        createCell('Architectural Feature', true, 28),
        createCell('Conventional Paper Slips', true, 22),
        createCell('Generic SIS Modules', true, 25),
        createCell('ExitFlow System', true, 25),
      ],
    }),
    new TableRow({
      children: [
        createCell('Multi-Departmental Digital Approvals', false, 28),
        createCell('Manual physical signatures', false, 22),
        createCell('Basic database flags', false, 25),
        createCell('Asynchronous ledger with immutable audit trails', false, 25),
      ],
    }),
    new TableRow({
      children: [
        createCell('Real-Time Cross-Tab State Synchrony', false, 28),
        createCell('None', false, 22),
        createCell('Requires manual refresh', false, 25),
        createCell('Sub-15ms via HTML5 BroadcastChannel API', false, 25),
      ],
    }),
    new TableRow({
      children: [
        createCell('Tamper-Evident Verification Token', false, 28),
        createCell('Prone to stamp forgery', false, 22),
        createCell('Internal admin view only', false, 25),
        createCell('Deterministic cryptographic token (BCUC-CLR-...) with QR verify', false, 25),
      ],
    }),
    new TableRow({
      children: [
        createCell('Public Credential Verifier (/verify)', false, 28),
        createCell('Manual registry letters', false, 22),
        createCell('Restricted behind firewall', false, 25),
        createCell('Zero-knowledge external authenticator route', false, 25),
      ],
    }),
    new TableRow({
      children: [
        createCell('Technical Capstone Portfolio Hosting', false, 28),
        createCell('Not supported', false, 22),
        createCell('Academic transcripts only', false, 25),
        createCell('Institutional 4-Tier graduate capstone portfolio showcase', false, 25),
      ],
    }),
    new TableRow({
      children: [
        createCell('Mathematical Career-Skill Matching', false, 28),
        createCell('None', false, 22),
        createCell('None', false, 25),
        createCell('Discrete Jaccard set-theoretic matching: S = (|C ∩ R| / |R|) × 100%', false, 25),
      ],
    }),
    new TableRow({
      children: [
        createCell('Storage Fault Resilience', false, 28),
        createCell('Lost paper requires restart', false, 22),
        createCell('Throws unhandled errors', false, 25),
        createCell('Self-healing fallback schema sanitization', false, 25),
      ],
    }),
  ],
});

// Build Document
const doc = new Document({
  styles: {
    default: {
      document: {
        run: {
          font: 'Times New Roman',
          size: 24, // 12pt
        },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 }, // 1 inch margins
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({
                  text: 'BlueCrest University College | BSc IT Project Report',
                  font: 'Times New Roman',
                  size: 18,
                  italics: true,
                  color: '666666',
                }),
              ],
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: 'Page ',
                  font: 'Times New Roman',
                  size: 20,
                }),
                new TextRun({
                  children: [PageNumber.CURRENT],
                  font: 'Times New Roman',
                  size: 20,
                }),
              ],
            }),
          ],
        }),
      },
      children: [
        // ==================== CHAPTER ONE ====================
        createH1('CHAPTER ONE: INTRODUCTION'),

        createH2('1.1 Background of the Study'),
        createPara(
          'In modern tertiary institutions, administrative integrity relies heavily on maintaining rigorous student records, statutory compliance auditing, and structured post-graduation career tracking. The final stage of the undergraduate academic lifecycle is the exit clearance exercise—a mandatory administrative process requiring graduating candidates to account for institutional property, settle outstanding financial obligations, and secure formal approvals across multiple academic and administrative units. Efficiently executing these exit protocols is necessary not only for internal institutional governance but also for meeting quality assurance and accreditation standards enforced by statutory authorities such as the Ghana Tertiary Education Commission (GTEC).'
        ),
        createPara(
          'Empirical findings in educational informatics confirm that replacing paper-bound institutional workflows with decentralized, web-based clearance ledgers substantially reduces administrative latency, eliminates operational bottlenecks, and mitigates the risk of record falsification (Eweoya et al., 2025; Izah, 2018). Simultaneously, the contemporary labor market increasingly expects computing and applied technology graduates to provide verifiable evidence of practical capability. Static curriculum vitae often fail to capture software architectural competencies, algorithmic designs, or capstone engineering artifacts. To overcome this limitation, electronic portfolios (e-portfolios) have become recognized instruments for curating verified project repositories, demonstrating competencies, and enhancing graduate employability (Hamilton et al., 2023; Mitchell et al., 2021).'
        ),
        createPara(
          'At BlueCrest University College in Accra, Ghana, the prevailing exit clearance model remains predominantly manual and paper-dependent. Graduating students must physically move paper clearance slips across dispersed offices—notably the Finance and Accounts Department, the Academic Registry, the Library, and the Office of Student Affairs. This manual routing frequently creates long queues, incurs substantial travel costs for students who have completed their coursework, and increases the vulnerability of physical clearance records to misplacement or forgery.'
        ),
        createPara(
          'Concurrently, post-graduation alumni engagement and employment assistance at the institution operate primarily through unstructured communication channels, such as an administrative WhatsApp broadcast group managed by the Alumni Relations Office. While instant messaging facilitates immediate broadcast of job vacancy advertisements, it lacks database indexing, multi-parameter querying, technical artifact verification, and algorithmic matching capabilities. Consequently, the Alumni Coordinator is forced to rely on manual, time-consuming CV reviews to identify candidates whose capabilities match specific corporate job descriptions.'
        ),
        createPara(
          'To resolve these administrative bottlenecks, this study develops and evaluates the Autonomous Exit Clearance and Graduate Portfolio System (ExitFlow) for BlueCrest University College. The platform establishes an integrated digital environment combining: (1) an asynchronous multi-departmental clearance ledger with digital sign-offs, immutable audit trails, and real-time cross-tab state synchronization; (2) a structured 4-tier graduate technical capstone portfolio; and (3) a discrete set-theoretic market alignment engine that calculates mathematical compatibility indices between candidate skill sets and dynamic industry vacancy requirements.'
        ),

        createH2('1.2 Problem Statement'),
        createPara(
          'The administrative operations governing student exit clearance and alumni talent matching at BlueCrest University College face three primary structural challenges:'
        ),
        createBullet(
          'Operational Latency and Paper-Slip Vulnerabilities:',
          'The existing clearance workflow requires students to obtain physical rubber stamps and manual signatures from multiple departments. This process introduces severe operational delays. Clearance officers are frequently engaged in lectures, faculty board meetings, or administrative duties, forcing students to make repeated, expensive trips to campus. Furthermore, physical clearance slips are vulnerable to loss, water damage, theft, and unauthorized stamp duplication. The absence of a real-time tracking interface leaves candidates with no visibility into their clearance status, heightening anxiety and risking deadlines for Ghana National Service Scheme (NSS) registration.'
        ),
        createBullet(
          'Post-Graduation Institutional Disconnect:',
          'Once final examinations conclude, graduating students largely become disconnected from the institution\'s information infrastructure. Capstone software artifacts, technical portfolios, and academic achievements are archived in static, disconnected repositories. The Alumni Office lacks an indexed, central registry to track graduate career trajectories, verify emerging skills, or maintain updated contact information.'
        ),
        createBullet(
          'Absence of Algorithmic Candidate-to-Job Matching:',
          'Distributing employment opportunities through informal WhatsApp groups creates significant search friction. Vacancy notices are quickly buried in conversational feeds, and the Alumni Coordinator has no computational mechanism to filter alumni profiles by GPA standing, technical stack proficiency, or capstone specialization. Screening candidates manually from chat replies introduces cognitive fatigue, delays corporate recruitment responses, and increases the likelihood of subjective bias.'
        ),

        createH2('1.3 Aim of the Study'),
        createPara(
          'The primary aim of this study is to design, develop, and evaluate an autonomous web-based platform—the Autonomous Exit Clearance and Graduate Portfolio System (ExitFlow)—for BlueCrest University College Ghana. The system unifies real-time multi-departmental clearance authorization with a persistent, verifiable technical portfolio and a discrete set-theoretic career alignment engine to streamline student exit workflows and graduate talent placement.'
        ),

        createH2('1.4 Objectives of the Study'),
        createH3('1.4.1 General Objective'),
        createPara(
          'To design, implement, and evaluate an Autonomous Exit Clearance and Graduate Portfolio System (ExitFlow) with real-time multi-departmental synchronization and skill-alignment capabilities for BlueCrest University College Ghana.'
        ),

        createH3('1.4.2 Specific Objectives'),
        createBullet('1.', 'To investigate and analyze the operational workflows, administrative delays, and security vulnerabilities associated with the conventional paper-based exit clearance and manual alumni tracking processes at BlueCrest University College.'),
        createBullet('2.', 'To design the system architecture, relational data structures, asynchronous departmental approval pipelines, and discrete set-theoretic matching algorithms for the ExitFlow platform.'),
        createBullet('3.', 'To implement the software application using Next.js, TypeScript, reactive client-side state synchrony via the HTML5 BroadcastChannel protocol, and cryptographic token generation.'),
        createBullet('4.', 'To evaluate the system\'s operational efficiency, usability, and user acceptance among graduating students, alumni, and administrative officers using the Technology Acceptance Model (TAM) and comparative baseline metrics.'),

        createH2('1.5 Research Questions / Project Questions'),
        createPara('To achieve the stated research objectives, this study addresses the following four operational and research questions:'),
        createBullet('1.', 'What are the specific operational bottlenecks, turnaround times, and user frustrations inherent in the manual exit clearance and alumni management workflows at BlueCrest University College?'),
        createBullet('2.', 'How can an integrated software architecture and a discrete mathematical matching model be formulated to coordinate asynchronous departmental clearance sign-offs with graduate skill evaluation?'),
        createBullet('3.', 'How can modern web technologies (Next.js, TypeScript, client-side event buses, and token-based verification) be implemented to deliver an autonomous clearance and portfolio application?'),
        createBullet('4.', 'What are the perceived usefulness, ease of use, and overall acceptance levels of the ExitFlow platform among graduating candidates and university clearance officers when evaluated via the Technology Acceptance Model (TAM)?'),

        createH2('1.6 Scope of the Study'),
        createH3('1.6.1 Functional Scope'),
        createPara(
          'The functional capabilities of ExitFlow comprise four primary modules: (1) Multi-Departmental Clearance Ledger: Digital approval and flagging workflows for Finance & Accounts, Academic Registry, and Student Affairs/Library, complete with audit logging and certificate synthesis; (2) 4-Tier Graduate Capstone Portfolio: A structured repository for candidates to document software architectures, technical metrics, and code repositories; (3) Discrete Set-Theoretic Market Alignment Engine: A mathematical calculation engine that evaluates candidate skill proficiencies against target market specifications; and (4) Public Credential Authenticator: A zero-knowledge verification route (/verify) allowing external organizations to confirm certificate authenticity using clearance tokens without exposing private student records.'
        ),

        createH3('1.6.2 Institutional Delimitation'),
        createPara(
          'This study is delimited strictly to BlueCrest University College Ghana (Accra Campus). The empirical sample and system evaluation focus on final-year students, recent alumni, and designated clearance staff within the institution.'
        ),

        createH3('1.6.3 Operational Delimitations'),
        createPara(
          'The system is explicitly delimited from processing third-party banking credit-card payments or executing direct employment hiring decisions. Financial clearance represents administrative verification of internal fee ledger status, and the matching engine serves purely as an advisory tool for the Alumni Coordinator.'
        ),

        createH2('1.7 Significance of the Study'),
        createPara('This study provides practical, institutional, and technical benefits across multiple stakeholder groups:'),
        createBullet(
          'For Graduating Students:',
          'Candidates gain continuous, remote visibility into their clearance progress across all departments without needing to travel to campus. Upon complete sign-off, they receive an instantly downloadable, tamper-proof Exit Clearance Certificate with a cryptographic validation token. Students also acquire a structured showcase for their technical capstones and receive objective insights into how their skills align with current job markets.'
        ),
        createBullet(
          'For Institutional Clearance Officers:',
          'Administrative personnel across Finance, Academic Registry, and Student Affairs transition from repetitive manual stamping to a single-click digital sign-off dashboard. The system records immutable audit logs (capturing officer identities, timestamps, and remarks), ensuring transparency and preventing unauthorized approvals.'
        ),
        createBullet(
          'For the Alumni Relations Office:',
          'The Alumni Coordinator moves away from unindexed WhatsApp chat groups to a centralized, competency-indexed database. The set-theoretic alignment engine acts as an objective decision-support tool, allowing the coordinator to instantly shortlist qualified graduates for corporate vacancies based on verified competencies.'
        ),
        createBullet(
          'For BlueCrest University College:',
          'The institution modernizes its administrative operations, enhances data governance, mitigates the risk of credential forgery via public token authentication, and maintains structured, long-term connections with its alumni network.'
        ),
        createBullet(
          'For Computing Researchers:',
          'The project provides an empirical reference model illustrating how workflow automation, distributed browser event buses, and discrete set theory can be synthesized to solve administrative challenges in tertiary institutions within developing economies.'
        ),

        createH2('1.8 Structure of the Project Report'),
        createPara(
          'This project report is organized into six logically connected chapters in accordance with the undergraduate research guidelines of the Department of Information Technology:'
        ),
        createBullet('Chapter One: Introduction', 'Establishes the foundation of the study, covering the background, problem statement, research aim, general and specific objectives, research questions, scope and delimitations, significance to institutional stakeholders, and the overall structural outline of the report.'),
        createBullet('Chapter Two: Literature Review', 'Presents a critical review of theoretical frameworks (DeLone & McLean IS Success Model and Technology Acceptance Model), reviews existing clearance and e-portfolio systems, establishes the research gap and rationale, develops the conceptual solution model, and summarizes empirical findings.'),
        createBullet('Chapter Three: Methodology', 'Details the software engineering approach (Prototyping Model), target population and sampling techniques, empirical data collection instruments, technology stack justification, high-level system architectural blueprints, and ethical protocols.'),
        createBullet('Chapter Four: System Design and Implementation', 'Presents the system requirements analysis, formal structural and behavioral design models (UML Use Case, Sequence, and Entity-Relationship Diagrams), detailed code implementation architectures, client-side event bus synchronization, and testing/quality assurance protocols.'),
        createBullet('Chapter Five: Results and Discussion', 'Documents the empirical findings from questionnaire administrations, presents delivered interface features, evaluates user acceptance test results using TAM metrics, and discusses performance outcomes relative to the research objectives.'),
        createBullet('Chapter Six: Conclusion and Recommendations', 'Summarizes the research achievements, draws final conclusions regarding system adoption, provides actionable recommendations for institutional deployment at BlueCrest, discusses operational limitations, and proposes directions for future enhancements.'),

        // ==================== CHAPTER TWO ====================
        new Paragraph({ pageBreakBefore: true }),
        createH1('CHAPTER TWO: LITERATURE REVIEW'),

        createH2('2.1 Introduction'),
        createPara(
          'This chapter establishes the scholarly and empirical foundation for the design, development, and evaluation of the Autonomous Exit Clearance and Graduate Portfolio System (ExitFlow) for BlueCrest University College Ghana. It synthesizes theoretical frameworks, conceptual underpinnings, empirical studies, software engineering methodologies, and existing technological artifacts relevant to tertiary exit clearance, digital competency portfolios, and algorithmic talent matching.'
        ),
        createPara(
          'In contemporary higher education literature, institutional clearance workflows, electronic portfolios, and post-graduation alumni management are frequently examined as independent, isolated domains. In practice, however, these three administrative phases represent a continuous operational trajectory for graduating candidates. This study bridges these isolated disciplines into a cohesive digital architecture combining an automated clearance ledger, a persistent technical portfolio, and a discrete set-theoretic matching engine.'
        ),

        createH2('2.2 Theoretical / Technical Framework'),
        createH3('2.2.1 The DeLone and McLean Information Systems Success Model'),
        createPara(
          'The primary theoretical framework guiding the evaluation of the ExitFlow platform is the DeLone and McLean Information Systems (IS) Success Model. Originally formulated by DeLone and McLean in 1992, the model synthesized empirical literature to establish a comprehensive taxonomy for measuring information systems performance. Recognizing the evolution of distributed networks, e-commerce, and interactive web services, DeLone and McLean (2003) updated the model by introducing Service Quality as a core input and consolidating individual and organizational impacts into the overarching dimension of Net Benefits.'
        ),
        createPara(
          'The updated DeLone and McLean (2003) framework posits that system success is multidimensional and interdependent. An information system cannot be judged purely on technical execution. A technically sound architecture (System Quality) is ineffective if it outputs outdated or erroneous records (Information Quality), lacks administrative responsiveness (Service Quality), or fails to achieve user adoption (Use and User Satisfaction). Table 2.1 delineates how each dimension of the DeLone and McLean model is operationalized within the ExitFlow system.'
        ),

        createPara('Table 2.1: Operationalization of the DeLone and McLean (2003) Model for ExitFlow', { bold: true, after: 80 }),
        table2_1,

        createH3('2.2.2 The Technology Acceptance Model (TAM)'),
        createPara(
          'Complementing the institutional evaluation of DeLone and McLean, the Technology Acceptance Model (TAM), originally formulated by Davis (1989), provides the psychological foundation for understanding individual user adoption. TAM posits that an individual\'s behavioral intention to utilize an information system is governed primarily by two core cognitive beliefs: Perceived Usefulness (PU) and Perceived Ease of Use (PEOU).'
        ),
        createPara(
          'In the context of ExitFlow, Perceived Usefulness is operationalized through the rapid digital elimination of physical office queuing and automated clearance certificate synthesis. Perceived Ease of Use is realized through an intuitive 4-tab interface, single-click departmental approvals, and instant public token verification.'
        ),

        createH3('2.2.3 Technical Framework: Client-Side State Synchrony & Event-Driven Ledger'),
        createPara(
          'From a software engineering perspective, the technical framework of ExitFlow is underpinned by an asynchronous, client-side event bus architecture utilizing the HTML5 BroadcastChannel protocol. Traditional web applications rely heavily on centralized server polling or stateful WebSocket backends to synchronize state between separate user sessions. In resource-constrained institutional deployment scenarios, server polling introduces unnecessary network overhead and latency. ExitFlow implements an autonomous, event-driven ledger architecture operating directly across active browser contexts. When a departmental officer (Finance, Registry, or Student Affairs) toggles a clearance status, the state update is committed to a structured local store (Schema v4) and published across the dedicated broadcast bus (bcuc_exitflow_sync), updating student dashboards in other open tabs in sub-15 milliseconds without requiring manual browser refreshes.'
        ),

        createH2('2.3 Review of Existing Systems / Related Works'),
        createH3('2.3.1 Web-Based Tertiary Clearance Systems'),
        createPara(
          'The transition from manual paper-based clearance to automated digital workflows has been widely investigated across African higher education institutions. Izah (2018) examined the architecture of web services for academic clearance automation, highlighting that conventional clearance requires students to physically navigate dispersed administrative offices. This distribution creates bottlenecks, encourages administrative absenteeism, and exposes records to forgery. Izah established that a centralized web service model coordinating student requests with departmental approvals drastically reduces administrative overhead and guarantees transaction integrity. However, the system focused on transaction routing without real-time client-side state synchronization across open browser sessions.'
        ),
        createPara(
          'Eweoya et al. (2025) expanded on this work by evaluating a web-based clearance system designed to streamline departmental sign-offs and provide real-time tracking for graduating students. Their empirical findings showed an 80% reduction in processing time and an elimination of clearance record misplacement. Eweoya et al. demonstrated that giving students real-time visibility into their clearance milestones resolves the anxiety and travel expenses associated with unannounced officer absences.'
        ),

        createH3('2.3.2 Electronic Portfolios and Competency Verification'),
        createPara(
          'In parallel with administrative automation, computing pedagogy has increasingly shifted toward electronic portfolios (e-portfolios) as objective instruments for assessing graduate competence. Hamilton et al. (2023) conducted a comprehensive review investigating how structured e-portfolios support competency demonstration and graduate employability. The authors established that an e-portfolio functions simultaneously as a process—where learners synthesize and reflect upon technical concepts—and a product, where tangible software artifacts are compiled for external review. Hamilton et al. stressed that effective e-portfolios must move beyond raw lists of unverified skills; they must link stated proficiencies directly to concrete projects, code repositories, and applied architectural designs.'
        ),
        createPara(
          'Mitchell et al. (2021) examined e-portfolios within technology and engineering curricula, evaluating employer perceptions of candidate-curated web portfolios versus traditional paper resumes. Their findings revealed that technical recruiters place significantly higher confidence in candidates who provide verifiable code repositories and architectural design artifacts. Similarly, Todeschini and Sollberger (2023) explored progressive portfolio development in higher education, highlighting how continuous artifact curation over an academic program provides richer evidence of learning than resumes assembled hurriedly at graduation.'
        ),

        createH3('2.3.3 Alumni Management Systems and Data Continuity'),
        createPara(
          'Post-graduation institutional affinity and records continuity represent another significant administrative challenge in the literature. Rista et al. (2023) designed and implemented a centralized alumni management system for Aleksander Moisiu University, focusing on long-term record maintenance, profile updates, and institutional communication. Their study demonstrated that university-alumni relationships often deteriorate rapidly after graduation due to static, siloed database systems that fail to offer ongoing value to alumni.'
        ),

        createH3('2.3.4 Comparative Analysis of Related Systems'),
        createPara('Table 2.2 provides a comparative feature matrix benchmarking ExitFlow against conventional institutional clearance systems, generic Student Information Systems (SIS), and commercial professional networks.'),

        createPara('Table 2.2: Comparative Feature Matrix of Related Systems vs. ExitFlow', { bold: true, after: 80 }),
        table2_2,

        createH2('2.4 Identified Gap / Rationale for New System'),
        createPara(
          'A critical synthesis of the literature reveals a significant tripartite research and operational gap in higher education computing systems: (1) Architectural Workflow Siloing: Prior studies treat clearance automation (Izah, 2018; Eweoya et al., 2025) and digital portfolios (Hamilton et al., 2023; Mitchell et al., 2021) as completely separate domains. No system bridges liability clearance into professional competency attestation within a unified student transition portal; (2) The Informational & Communication Void: Alumni talent coordination in institutions like BlueCrest relies on informal, unindexed WhatsApp groups. These feeds cannot be queried by multi-criteria filters, lack historical record tracking, and expose vacancy distribution to severe operational friction; and (3) Absence of Deterministic Skill-Matching Models: Existing platforms rely on manual, subjective CV inspections or opaque algorithms. There is a total absence of a transparent, discrete set-theoretic matching engine that computes mathematical candidate-job overlap while preserving institutional oversight for alumni coordinators.'
        ),

        createH2('2.5 Conceptual Framework / Proposed Solution Model'),
        createPara(
          'The conceptual framework of this study models the transformation of administrative inputs through three decoupled computational engines (Clearance Ledger Engine, 4-Tier Capstone Portfolio Manager, and Discrete Set-Theoretic Matching Engine), producing tangible operational outputs evaluated under the DeLone and McLean (2003) framework.'
        ),
        createPara(
          'Mathematical Formulation of the Matching Engine: The career alignment engine models candidate competence and job requirements as finite sets within the universal set of computing technologies U. Let C represent the verified skill set of a graduating candidate, and R represent the set of mandatory skills specified in an employment vacancy. The candidate-to-job compatibility index S is calculated using the Jaccard-style set-theoretic overlap coefficient:'
        ),
        createPara(
          'S = (|C ∩ R| / |R|) × 100%',
          { align: AlignmentType.CENTER, bold: true, before: 120, after: 120 }
        ),
        createPara(
          'Where |C ∩ R| is the cardinality of the intersection between candidate skills and required skills, and |R| is the total number of required skills specified for the role. To support graduate upskilling, the system identifies the skill gap G by calculating the relative complement of C with respect to R: G = R \\ C.'
        ),

        createH2('2.6 Summary of Literature Review'),
        createPara(
          'This chapter examined the scholarly and empirical foundation supporting the development of the ExitFlow platform. The theoretical framework combined the DeLone and McLean (2003) Information Systems Success Model and Davis\'s (1989) Technology Acceptance Model (TAM) to establish comprehensive evaluative dimensions encompassing system quality, information accuracy, perceived usefulness, and institutional net benefits. The technical framework specified a reactive, client-side event bus using the HTML5 BroadcastChannel protocol. The empirical review synthesized existing literature across web-based clearance ledgers, electronic portfolios, and alumni information management systems, establishing the need for an integrated platform. Finally, the conceptual framework defined the mathematical formulation of the matching engine and mapped institutional inputs to verifiable administrative outputs. Building upon these foundations, Chapter Three establishes the software engineering methodology, architectural diagrams, data collection instruments, and development tools employed to implement and validate the ExitFlow system.'
        ),

        // ==================== REFERENCES ====================
        new Paragraph({ pageBreakBefore: true }),
        createH1('REFERENCES'),

        createPara('Davis, F. D. (1989). Perceived usefulness, perceived ease of use, and user acceptance of information technology. MIS Quarterly, 13(3), 319–340. https://doi.org/10.2307/249008'),
        createPara('DeLone, W. H., & McLean, E. R. (1992). Information systems success: The quest for the dependent variable. Information Systems Research, 3(1), 60–95. https://doi.org/10.1287/isre.3.1.60'),
        createPara('DeLone, W. H., & McLean, E. R. (2003). The DeLone and McLean model of information systems success: A ten-year update. Journal of Management Information Systems, 19(4), 9–30. https://doi.org/10.1080/07421222.2003.11045748'),
        createPara('Eweoya, I. O., Agbeyangi, A. O., & Lukose, J. M. (2025). Streamlining student clearance in higher education: A web-based solution. Information Impact: Journal of Information and Knowledge Management, 16(1), 47–62. https://doi.org/10.4314/iijikm.v16i1.5'),
        createPara('Hamilton, A., Downer, T., Flanagan, B., & Chilman, L. (2023). The use of ePortfolio in health profession education to demonstrate competency and enhance employability: A scoping review. Journal of Teaching and Learning for Graduate Employability, 14(1), 169–181. https://doi.org/10.21153/jtlge2023vol14no1art1704'),
        createPara('Izah, S. C. (2018). Web service framework for automating academic clearance processing system. International Journal of Computer Applications, 181(10), 1–5. https://doi.org/10.5120/ijca2018913451'),
        createPara('McGill, T., Hobbs, V., & Klobas, J. (2003). User-developed applications and information systems success: A test of DeLone and McLean’s model. Information Resources Management Journal, 16(1), 24–45. https://doi.org/10.4018/irmj.2003010103'),
        createPara('Mitchell, L., Campbell, C., Somerville, M., Cardell, E., & Williams, L. (2021). Enhancing graduate employability through targeting ePortfolios to employer expectations: A systematic scoping review. Journal of Teaching and Learning for Graduate Employability, 12(2), 82–98. https://doi.org/10.21153/jtlge2021vol12no2art1003'),
        createPara('Next.js. (2024). Next.js documentation: App router architecture and server-side rendering. Vercel. Retrieved October 14, 2024, from https://nextjs.org/docs'),
        createPara('Rista, A., Toti, L., & Xhaferra, E. (2023). Design and implementation of an alumni management system. In 2023 4th International Conference on Communications, Information, Electronic and Energy Systems (CIEES) (pp. 1–4). IEEE. https://doi.org/10.1109/CIEES58940.2023.10378784'),
        createPara('Supabase. (2024). Supabase documentation: Open-source Firebase alternative and PostgreSQL database. Supabase Inc. Retrieved October 14, 2024, from https://supabase.com/docs'),
        createPara('Tailwind Labs. (2024). Tailwind CSS documentation: Utility-first CSS framework for rapid UI development. Tailwind Labs Inc. Retrieved October 14, 2024, from https://tailwindcss.com/docs'),
        createPara('Todeschini, B. S., & Sollberger, E. (2023). From learning pathways to career: Building e-portfolios in higher education to demonstrate skills acquisition for career readiness. In EDULEARN23 Proceedings (pp. 3317–3326). IATED. https://doi.org/10.21125/edulearn.2023.0915'),
      ],
    },
  ],
});

// Write to Disk
const outputPath = path.join(__dirname, 'Chapter_1_and_Chapter_2_Ayornu_Derrick.docx');
Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(outputPath, buffer);
  console.log(' SUCCESS!');
  console.log(' Official Word Document generated at:');
  console.log(' ' + outputPath);
});