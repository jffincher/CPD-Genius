import { Institution } from '../types';

export const INSTITUTIONS: Institution[] = [
  // Engineering Institutions
  {
    id: 'iet',
    acronym: 'IET',
    name: 'Institution of Engineering and Technology',
    sector: 'engineering',
    region: 'UK / Global',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual',
    framework: 'UK-SPEC & IET CPD Policy',
    accentHex: '#4f1d6e',
    requirements: [
      'Complete a balanced mix of structured, unstructured, and work-based learning.',
      'Maintain reflective statements explaining how each activity improved competence.',
      'Align learning objectives with current role and career development plans.',
      'Retain supporting evidence (certificates, notes, project outputs) for annual audit.'
    ],
    declarationText:
      'I confirm that the Continuing Professional Development activities recorded above are an accurate account of my learning undertaken in accordance with the Institution of Engineering and Technology (IET) CPD Code of Practice.',
    website: 'https://www.theiet.org',
  },
  {
    id: 'imeche',
    acronym: 'IMechE',
    name: 'Institution of Mechanical Engineers',
    sector: 'engineering',
    region: 'UK / Global',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual',
    framework: 'UK-SPEC CPD Standard',
    accentHex: '#9b1c2e',
    requirements: [
      'Record planned and unplanned CPD activities covering technical and professional skills.',
      'Document key learning outcomes and direct benefit to engineering practice.',
      'Demonstrate ongoing competence against UK-SPEC standards.',
      'Keep verifiable evidence ready for random CPD monitoring review.'
    ],
    declarationText:
      'I declare that this CPD summary accurately reflects my professional development completed during the reporting period in line with Institution of Mechanical Engineers (IMechE) requirements.',
    website: 'https://www.imeche.org',
  },
  {
    id: 'ice',
    acronym: 'ICE',
    name: 'Institution of Civil Engineers',
    sector: 'engineering',
    region: 'UK / Global',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual',
    framework: 'ICE Development Plan & Record',
    accentHex: '#003d6b',
    requirements: [
      'Maintain both a Development Action Plan (DAP) and a Personal Development Record (PDR).',
      'Include formal training, on-the-job learning, private study, and professional service.',
      'Prioritise safety, ethics, and sustainability within annual development goals.',
      'Reflect on how each activity enhanced engineering judgement and competence.'
    ],
    declarationText:
      'I certify that this Personal Development Record is a true and complete summary of my CPD activities aligned with Institution of Civil Engineers (ICE) attributes and obligations.',
    website: 'https://www.ice.org.uk',
  },
  {
    id: 'ihe',
    acronym: 'IHE',
    name: 'Institute of Highway Engineers',
    sector: 'engineering',
    region: 'UK / Global',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual',
    framework: 'UK-SPEC & IHE CPD Policy',
    accentHex: '#005a9c',
    requirements: [
      'Complete a minimum of 30 hours of planned and unplanned CPD each year.',
      'Maintain a balanced mix of formal training, work-based learning, and private study in highways and transportation.',
      'Record reflective statements detailing how each activity supported competence and road/public safety.',
      'Retain supporting evidence and development plans for IHE annual CPD audit.'
    ],
    declarationText:
      'I confirm that the Continuing Professional Development activities recorded above are an accurate account of my learning undertaken in accordance with the Institute of Highway Engineers (IHE) CPD requirements.',
    website: 'https://www.theihe.org',
  },
  {
    id: 'icheme',
    acronym: 'IChemE',
    name: 'Institution of Chemical Engineers',
    sector: 'engineering',
    region: 'UK / Global',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual',
    framework: 'IChemE CPD Framework',
    accentHex: '#006f51',
    requirements: [
      'Cover process safety, sustainability, ethics, and core chemical engineering competence.',
      'Record reflection on how learning was applied in practice.',
      'Ensure activities represent a varied range of formal and informal formats.',
      'Submit logs promptly if selected for IChemE annual CPD audit.'
    ],
    declarationText:
      'I confirm that the activities listed in this summary accurately represent my continuing professional development completed in compliance with IChemE CPD standards.',
    website: 'https://www.icheme.org',
  },
  {
    id: 'istructe',
    acronym: 'IStructE',
    name: 'Institution of Structural Engineers',
    sector: 'engineering',
    region: 'UK / Global',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual',
    framework: 'IStructE Annual CPD Return',
    accentHex: '#1f4e79',
    requirements: [
      'Submit an annual CPD return demonstrating maintained structural safety competence.',
      'Incorporate codes, standards updates, technical seminars, and ethical practice.',
      'Provide reflective notes on practical application to design or site work.',
      'Retain supporting documentation for at least three years.'
    ],
    declarationText:
      'I declare that this annual CPD return is an honest and accurate summary of the professional development activities I have completed as a member of IStructE.',
    website: 'https://www.istructe.org',
  },
  {
    id: 'cibse',
    acronym: 'CIBSE',
    name: 'Chartered Institution of Building Services Engineers',
    sector: 'engineering',
    region: 'UK / Global',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual',
    framework: 'UK-SPEC & CIBSE CPD Audit',
    accentHex: '#0e7490',
    requirements: [
      'Include technical updates on building performance, net zero, and fire/life safety.',
      'Balance formal courses, CIBSE events, reading, and mentoring contributions.',
      'Record clear reflective statements linking learning to professional role.',
      'Maintain a complete annual record for potential audit verification.'
    ],
    declarationText:
      'I confirm that the CPD record summarised above is accurate and meets the obligations expected of a member of the Chartered Institution of Building Services Engineers (CIBSE).',
    website: 'https://www.cibse.org',
  },
  {
    id: 'raes',
    acronym: 'RAeS',
    name: 'Royal Aeronautical Society',
    sector: 'engineering',
    region: 'UK / Global',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual',
    framework: 'UK-SPEC Aerospace Standard',
    accentHex: '#1e3a8a',
    requirements: [
      'Maintain technical currency across aerospace engineering, airworthiness, and safety.',
      'Capture formal training, technical publications, lectures, and committee service.',
      'Document personal reflections on learning impact and professional growth.',
      'Keep evidence accessible for Engineering Council registration audits.'
    ],
    declarationText:
      'I verify that this summary represents an accurate record of my Continuing Professional Development undertaken in accordance with Royal Aeronautical Society (RAeS) guidance.',
    website: 'https://www.aerosociety.com',
  },
  {
    id: 'bcs',
    acronym: 'BCS',
    name: 'BCS, The Chartered Institute for IT',
    sector: 'engineering',
    region: 'UK',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual',
    framework: 'SFIAplus & BCS CPD Standard',
    accentHex: '#1d4ed8',
    requirements: [
      'Align learning to relevant SFIAplus skills and current digital/IT responsibilities.',
      'Include ethics, data governance, cybersecurity, and emerging technical skills.',
      'Record concise reflections describing outcomes achieved.',
      'Review and refresh development goals at least once per year.'
    ],
    declarationText:
      'I confirm that the professional development logged above is accurate and fulfills my annual CPD commitment to BCS, The Chartered Institute for IT.',
    website: 'https://www.bcs.org',
  },
  {
    id: 'ieee',
    acronym: 'IEEE',
    name: 'Institute of Electrical and Electronics Engineers',
    sector: 'engineering',
    region: 'Global',
    annualTargetHours: 30,
    cpdUnit: 'PDH',
    cycleLength: 'Annual',
    framework: 'IEEE Professional Development Hours (PDH)',
    accentHex: '#00629b',
    requirements: [
      'Log Professional Development Hours (PDHs) across technical conferences, courses, and standards.',
      'Include ethics and emerging technology education relevant to your field.',
      'Retain certificates of completion or attendance logs for licensing boards.',
      'Document practical relevance of each learning activity.'
    ],
    declarationText:
      'I attest that the Professional Development Hours (PDH) documented in this report accurately reflect activities completed during the stated reporting period.',
    website: 'https://www.ieee.org',
  },
  {
    id: 'asme',
    acronym: 'ASME',
    name: 'American Society of Mechanical Engineers',
    sector: 'engineering',
    region: 'US / Global',
    annualTargetHours: 30,
    cpdUnit: 'PDH',
    cycleLength: 'Annual',
    framework: 'ASME / NCEES Continuing Education',
    accentHex: '#003a70',
    requirements: [
      'Track PDH/CEU credits across codes & standards, safety, and mechanical design.',
      'Maintain supporting documentation for state PE licence renewal requirements.',
      'Include ethics courses where required by licensing jurisdiction.',
      'Retain records for at least 3–5 years following renewal.'
    ],
    declarationText:
      'I certify that this summary accurately documents my continuing education and Professional Development Hours completed in alignment with ASME standards.',
    website: 'https://www.asme.org',
  },
  {
    id: 'ea',
    acronym: 'EA',
    name: 'Engineers Australia',
    sector: 'engineering',
    region: 'Australia',
    annualTargetHours: 50,
    cpdUnit: 'hours',
    cycleLength: '3-Year Cycle (150 hrs)',
    framework: 'EA Chartered CPD Policy',
    accentHex: '#00558c',
    requirements: [
      'Achieve a minimum of 150 CPD hours over a rolling 3-year period (approx. 50 hrs/year).',
      'Include at least 50 hours in your area of practice and 10 hours on risk management.',
      'Include at least 15 hours on business and management skills.',
      'Record reflection on how each CPD activity contributed to engineering competence.'
    ],
    declarationText:
      'I declare that the CPD activities detailed in this report are a true and accurate record meeting Engineers Australia Continuing Professional Development requirements.',
    website: 'https://www.engineersaustralia.org.au',
  },

  // Medical & Healthcare Institutions
  {
    id: 'gmc',
    acronym: 'GMC',
    name: 'General Medical Council',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 50,
    cpdUnit: 'credits',
    cycleLength: '5-Year Revalidation (250 credits)',
    framework: 'GMC Good Medical Practice & Appraisal',
    accentHex: '#005eb8',
    requirements: [
      'Aim for 50 CPD credits annually (250 across a 5-year revalidation cycle).',
      'Cover your entire scope of practice, including clinical, teaching, and leadership roles.',
      'Focus on reflective learning and impact on patient safety and care quality.',
      'Prepare summary evidence annually for Medical Appraisal and Revalidation.'
    ],
    declarationText:
      'I confirm that the CPD activities and reflections presented above are an accurate record of my learning across my scope of practice in accordance with GMC Good Medical Practice.',
    website: 'https://www.gmc-uk.org',
  },
  {
    id: 'rcp',
    acronym: 'RCP',
    name: 'Royal College of Physicians',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 50,
    cpdUnit: 'credits',
    cycleLength: 'Annual / 5-Year Cycle',
    framework: 'Federation of the Royal Colleges CPD Scheme',
    accentHex: '#005a8b',
    requirements: [
      'Earn at least 50 CPD credits per year (minimum 25 external credits recommended).',
      'Include clinical updates, patient safety, ethics, and non-clinical leadership skills.',
      'Record reflective statements detailing changes made to clinical practice.',
      'Balance approved external events, internal meetings, and personal learning.'
    ],
    declarationText:
      'I confirm that this CPD summary accurately reflects my educational and reflective activities undertaken in compliance with the Royal College of Physicians CPD scheme.',
    website: 'https://www.rcp.ac.uk',
  },
  {
    id: 'rcs',
    acronym: 'RCS Eng',
    name: 'Royal College of Surgeons of England',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 50,
    cpdUnit: 'credits',
    cycleLength: '5-Year Revalidation (250 hrs)',
    framework: 'Intercollegiate CPD Framework',
    accentHex: '#155e75',
    requirements: [
      'Complete 50 CPD hours/credits per year across clinical, academic, and professional domains.',
      'Document reflection linking surgical education to patient outcomes and safety.',
      'Include morbidity & mortality meetings, simulations, and peer-reviewed learning.',
      'Keep certificates and attendance logs ready for annual appraisal.'
    ],
    declarationText:
      'I certify that the CPD activities summarised above are a true reflection of my surgical and professional development during the reporting period.',
    website: 'https://www.rcseng.ac.uk',
  },
  {
    id: 'rcgp',
    acronym: 'RCGP',
    name: 'Royal College of General Practitioners',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 50,
    cpdUnit: 'credits',
    cycleLength: 'Annual / 5-Year Appraisal',
    framework: 'RCGP Revalidation CPD Guidance',
    accentHex: '#0f766e',
    requirements: [
      'Demonstrate at least 50 CPD credits per year focused on impact and quality improvement.',
      'Include safeguarding, basic life support updates, and primary care clinical topics.',
      'Capture concise reflections showing what changed in patient care.',
      'Maintain a balanced spread across your whole scope of general practice.'
    ],
    declarationText:
      'I confirm that this CPD log is an honest and accurate record of my learning and reflection undertaken in support of my annual GP appraisal and revalidation.',
    website: 'https://www.rcgp.org.uk',
  },
  {
    id: 'rcpath',
    acronym: 'RCPath',
    name: 'Royal College of Pathologists',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 50,
    cpdUnit: 'credits',
    cycleLength: 'Annual / 5-Year Cycle',
    framework: 'RCPath CPD Scheme',
    accentHex: '#7c2d12',
    requirements: [
      'Obtain a minimum of 50 CPD credits per year across clinical, academic, and management areas.',
      'Include quality assurance, EQA review, and patient safety reflections.',
      'Balance external accredited courses with internal laboratory/MDT learning.',
      'Retain supporting certificates for annual appraisal verification.'
    ],
    declarationText:
      'I declare that the CPD credits and reflections recorded above accurately represent my learning in line with Royal College of Pathologists CPD scheme rules.',
    website: 'https://www.rcpath.org',
  },
  {
    id: 'rcr',
    acronym: 'RCR',
    name: 'Royal College of Radiologists',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 50,
    cpdUnit: 'credits',
    cycleLength: 'Annual / 5-Year Cycle',
    framework: 'RCR CPD Scheme',
    accentHex: '#3730a3',
    requirements: [
      'Record 50 CPD credits annually (250 over 5 years) spanning clinical radiology or oncology.',
      'Include radiation safety, governance, multidisciplinary meetings, and imaging updates.',
      'Add reflective commentary demonstrating impact on diagnostic or treatment quality.',
      'Keep verifiable evidence for annual appraisal and RCR audit.'
    ],
    declarationText:
      'I confirm that this CPD summary is an accurate account of my completed activities and reflections in accordance with Royal College of Radiologists requirements.',
    website: 'https://www.rcr.ac.uk',
  },
  {
    id: 'rcpsych',
    acronym: 'RCPsych',
    name: 'Royal College of Psychiatrists',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 50,
    cpdUnit: 'credits',
    cycleLength: 'Annual / 5-Year Cycle',
    framework: 'RCPsych Peer Group CPD',
    accentHex: '#5b21b6',
    requirements: [
      'Complete 50 CPD hours per year, typically with at least 30 clinical/academic hours.',
      'Participate in a CPD peer group and include Personal Development Plan (PDP) links.',
      'Document reflections on mental health legislation, ethics, and patient care impact.',
      'Retain sign-off certificates for annual appraisal.'
    ],
    declarationText:
      'I confirm that the activities recorded above accurately reflect my CPD completed in accordance with the Royal College of Psychiatrists CPD framework.',
    website: 'https://www.rcpsych.ac.uk',
  },
  {
    id: 'nmc',
    acronym: 'NMC',
    name: 'Nursing and Midwifery Council',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 12,
    cpdUnit: 'hours',
    cycleLength: '3-Year Revalidation (35 hrs)',
    framework: 'NMC Revalidation Standards',
    accentHex: '#047857',
    requirements: [
      'Complete 35 hours of CPD every 3 years (~12 hrs/year), with at least 20 participatory hours.',
      'Relate each activity to the NMC Code (Prioritise people, Practise effectively, Preserve safety, Promote professionalism).',
      'Maintain five written reflective accounts tied to CPD and feedback.',
      'Keep accurate dates, provider details, and method of learning for confirmer review.'
    ],
    declarationText:
      'I declare that the CPD hours and reflective accounts recorded above accurately support my Nursing and Midwifery Council (NMC) revalidation requirements.',
    website: 'https://www.nmc.org.uk',
  },
  {
    id: 'gphc',
    acronym: 'GPhC',
    name: 'General Pharmaceutical Council',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: 'Annual Revalidation',
    framework: 'GPhC Revalidation Framework',
    accentHex: '#166534',
    requirements: [
      'Submit four CPD records annually (at least two planned) reflecting real practice.',
      'Show clear benefit to patients or service users in each reflection.',
      'Maintain records for peer discussion and reflective account submissions.',
      'Retain supporting evidence of learning activities.'
    ],
    declarationText:
      'I confirm that these CPD records are an accurate summary of my learning undertaken to meet General Pharmaceutical Council (GPhC) revalidation standards.',
    website: 'https://www.pharmacyregulation.org',
  },
  {
    id: 'gdc',
    acronym: 'GDC',
    name: 'General Dental Council',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 20,
    cpdUnit: 'hours',
    cycleLength: '5-Year Enhanced CPD (100 hrs)',
    framework: 'GDC Enhanced CPD Scheme',
    accentHex: '#0369a1',
    requirements: [
      'Complete verifiable CPD totaling 100 hours (dentists) or 50–75 hours (DCPs) per 5-year cycle.',
      'Complete at least 10 hours over any rolling two-year period.',
      'Include recommended topics: medical emergencies, disinfection/decontamination, and radiography.',
      'Align entries with a maintained Personal Development Plan (PDP).'
    ],
    declarationText:
      'I declare that this CPD summary is an accurate record of my Enhanced CPD activities undertaken in compliance with General Dental Council (GDC) requirements.',
    website: 'https://www.gdc-uk.org',
  },
  {
    id: 'hcpc',
    acronym: 'HCPC',
    name: 'Health and Care Professions Council',
    sector: 'medical',
    region: 'UK',
    annualTargetHours: 30,
    cpdUnit: 'hours',
    cycleLength: '2-Year Renewal Cycle',
    framework: 'HCPC CPD Standards',
    accentHex: '#0f4c81',
    requirements: [
      'Maintain a continuous, up-to-date, and accurate record of CPD activities.',
      'Demonstrate a mixture of learning activities relevant to current or future practice.',
      'Ensure CPD improves the quality of work and benefits service users.',
      'Be prepared to submit a written CPD profile if selected for audit.'
    ],
    declarationText:
      'I certify that this CPD summary is a true and accurate record of my continuing professional development meeting Health and Care Professions Council (HCPC) standards.',
    website: 'https://www.hcpc-uk.org',
  },
  {
    id: 'ama',
    acronym: 'AMA',
    name: 'American Medical Association',
    sector: 'medical',
    region: 'US',
    annualTargetHours: 50,
    cpdUnit: 'credits',
    cycleLength: 'Annual / State Cycle',
    framework: 'AMA PRA Category 1 Credit™',
    accentHex: '#1e293b',
    requirements: [
      'Track AMA PRA Category 1 & Category 2 Credits applicable to state licensure and MOC.',
      'Include ethics, prescribing safety, and specialty clinical updates.',
      'Retain certificates issued by ACCME-accredited providers for audit.',
      'Document practice improvements resulting from educational activities.'
    ],
    declarationText:
      'I attest that the continuing medical education (CME) activities summarised above accurately reflect credits earned during the reporting period.',
    website: 'https://www.ama-assn.org',
  },
];

export const getInstitutionById = (id: string): Institution | undefined =>
  INSTITUTIONS.find((inst) => inst.id === id);
