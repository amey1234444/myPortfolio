export interface ArchitectureNode {
  id: string
  title: string
  tech: string
  detail: string
  position: [number, number]
}
export interface Architecture {
  summary: string
  basis: string
  nodes: ArchitectureNode[]
  edges: { from: string; to: string; label: string }[]
  flows: { name: string; path: string[] }[]
}
const positions: [number, number][] = [
  [130, 115],
  [450, 115],
  [770, 115],
  [130, 360],
  [450, 360],
  [770, 360],
]
const node = (
  id: string,
  title: string,
  tech: string,
  detail: string,
  slot: number
): ArchitectureNode => ({ id, title, tech, detail, position: positions[slot] })
const edge = (from: string, to: string, label: string) => ({ from, to, label })

export const architectures: Record<number, Architecture> = {
  8: {
    summary:
      'Web and mobile clients share one authorised API, one domain vocabulary and a relational source of truth.',
    basis: 'Repository-based overview · GRID-X README · reviewed 31 Oct 2026',
    nodes: [
      node(
        'web',
        'Control & partner web',
        'Next.js · browser',
        'The web application serves control teams, partners and inspectors. Server-managed sessions connect the interface to the API.',
        0
      ),
      node(
        'api',
        'Application API',
        'NestJS · JWT · RBAC',
        'The API authorises requests, validates workflow transitions and coordinates jobs, drawings, quality and payments.',
        1
      ),
      node(
        'db',
        'Operational records',
        'PostgreSQL · Prisma',
        'Relational records preserve jobs, revisions, inspections and financial approvals. Database transactions protect linked state changes.',
        2
      ),
      node(
        'mobile',
        'Field application',
        'Expo · React Native',
        'Inspectors and partners use the same API from the mobile app. Tokens are stored with Expo SecureStore.',
        3
      ),
      node(
        'rules',
        'Shared domain rules',
        'Zod · permissions · enums',
        'A shared package defines validation, roles and domain logic used across the web application and API.',
        4
      ),
      node(
        'ims',
        'IMS integration',
        'PostgreSQL / optional HTTP',
        'The integration reads mapped IMS data and publishes outbound facts through a GRID-X-owned outbox. It is enabled through deployment configuration.',
        5
      ),
    ],
    edges: [
      edge('web', 'api', 'HTTPS'),
      edge('mobile', 'api', 'HTTPS + JWT'),
      edge('rules', 'api', 'shared validation'),
      edge('api', 'db', 'Prisma'),
      edge('api', 'ims', 'configured adapter'),
    ],
    flows: [
      { name: 'Web request', path: ['web', 'api', 'db'] },
      { name: 'Field inspection', path: ['mobile', 'api', 'db'] },
      { name: 'Domain validation', path: ['rules', 'api', 'db'] },
    ],
  },
  6: {
    summary:
      'A durable job queue separates the web studio from model execution and keeps generated files private.',
    basis:
      'Repository-based overview · IMG Creator platform architecture · reviewed 31 Oct 2026',
    nodes: [
      node(
        'studio',
        'Browser studio',
        'Generation & private gallery',
        'The browser submits settings and displays owned results. Provider keys, database credentials and storage secrets stay on the server.',
        0
      ),
      node(
        'api',
        'Application API',
        'FastAPI · sessions · CSRF',
        'The API checks ownership, validates requests and reserves credits together with a durable generation job.',
        1
      ),
      node(
        'db',
        'Jobs & credit ledger',
        'PostgreSQL · leases',
        'Jobs and credits are committed transactionally. Workers claim jobs using leases and heartbeats rather than holding locks during inference.',
        2
      ),
      node(
        'billing',
        'Billing provider',
        'Stripe · signed webhooks',
        'Checkout and signed billing events update the subscription and credit ledger through the API.',
        3
      ),
      node(
        'worker',
        'Generation workers',
        'Hosted provider / GPU',
        'A separate worker calls the configured image provider or owns a GPU pipeline. Model weights are not loaded into web replicas.',
        4
      ),
      node(
        'storage',
        'Private image storage',
        'S3-compatible object store',
        'Workers upload results and metadata. Authenticated ownership checks control gallery access through the API.',
        5
      ),
    ],
    edges: [
      edge('studio', 'api', 'authenticated request'),
      edge('api', 'db', 'job + credits'),
      edge('api', 'billing', 'checkout / webhook'),
      edge('db', 'worker', 'claim lease'),
      edge('worker', 'storage', 'upload result'),
      edge('api', 'storage', 'ownership-checked read'),
    ],
    flows: [
      {
        name: 'Generate an image',
        path: ['studio', 'api', 'db', 'worker', 'storage'],
      },
      { name: 'View private gallery', path: ['studio', 'api', 'storage'] },
      { name: 'Billing event', path: ['billing', 'api', 'db'] },
    ],
  },
  7: {
    summary:
      'Feed ingestion, AI refinement and notification delivery communicate through Kafka while keeping durable article records.',
    basis:
      'Repository-based overview · News Platform system design · reviewed 31 Oct 2026',
    nodes: [
      node(
        'feeds',
        'RSS & Atom feeds',
        'Configured publishers',
        'External feeds provide article candidates. Feed URLs and provider settings are supplied through service configuration.',
        0
      ),
      node(
        'fetch',
        'Fetcher service',
        'Spring Boot · Rome',
        'The fetcher parses feeds, hashes canonical identifiers, skips duplicates and saves raw articles before publishing.',
        1
      ),
      node(
        'db',
        'Article persistence',
        'PostgreSQL · JPA',
        'Raw article records provide traceability. A unique content hash prevents the same item from being stored repeatedly.',
        2
      ),
      node(
        'kafka',
        'Event stream',
        'Kafka · raw / refined',
        'The news.raw and news.refined topics carry the handoffs between services. Their names represent different stages of the pipeline.',
        3
      ),
      node(
        'refine',
        'AI refiner',
        'Spring Boot · LLM client',
        'The refiner consumes raw events, calls the configured OpenAI-compatible provider and creates structured titles, summaries and tags.',
        4
      ),
      node(
        'notify',
        'Notification service',
        'Spring Boot · Telegram',
        'The notification service consumes refined events and sends them to the configured destination.',
        5
      ),
    ],
    edges: [
      edge('feeds', 'fetch', 'poll feeds'),
      edge('fetch', 'db', 'persist first'),
      edge('fetch', 'kafka', 'news.raw'),
      edge('kafka', 'refine', 'consume raw'),
      edge('refine', 'kafka', 'news.refined'),
      edge('kafka', 'notify', 'consume refined'),
    ],
    flows: [
      {
        name: 'Article lifecycle',
        path: [
          'feeds',
          'fetch',
          'db',
          'fetch',
          'kafka',
          'refine',
          'kafka',
          'notify',
        ],
      },
      {
        name: 'Refine & deliver',
        path: ['kafka', 'refine', 'kafka', 'notify'],
      },
    ],
  },
}

// These smaller projects have a deliberately conceptual view: only the
// responsibilities and technologies already described in the portfolio.
const conceptual = (
  summary: string,
  nodes: ArchitectureNode[],
  edges: Architecture['edges'],
  path: string[]
): Architecture => ({
  summary,
  nodes,
  edges,
  flows: [{ name: 'Explore the flow', path }],
  basis: 'Conceptual overview · based on the documented portfolio stack',
})
architectures[0] = conceptual(
  'The web interface connects application data and conversational workflows through a backend.',
  [
    node(
      'web',
      'Web experience',
      'Next.js · TypeScript',
      'The interface presents the creative platform and accepts user interactions.',
      0
    ),
    node(
      'api',
      'Application backend',
      'Express.js',
      'The backend handles application requests and coordinates data access and conversation logic.',
      1
    ),
    node(
      'db',
      'Application data',
      'MongoDB',
      'Application records are stored in MongoDB.',
      2
    ),
    node(
      'ai',
      'Conversation workflow',
      'LangChain · LangGraph',
      'Conversational logic is organised through LangChain and LangGraph. This overview does not claim a particular model or hosting setup.',
      4
    ),
  ],
  [
    edge('web', 'api', 'request'),
    edge('api', 'db', 'read / write'),
    edge('api', 'ai', 'conversation'),
  ],
  ['web', 'api', 'ai']
)
architectures[1] = conceptual(
  'An authenticated interface records shared expenses and presents the balances between group members.',
  [
    node(
      'web',
      'Expense interface',
      'Next.js · TypeScript',
      'Users enter shared expenses and review group balances.',
      0
    ),
    node(
      'auth',
      'Identity',
      'Clerk',
      'Clerk provides authentication for the application.',
      3
    ),
    node(
      'data',
      'Application backend',
      'Convex',
      'Convex supplies application data and backend functions for shared costs.',
      1
    ),
    node(
      'view',
      'Group balances',
      'Web interface',
      'The interface presents the results of the shared-expense workflow.',
      2
    ),
  ],
  [
    edge('auth', 'web', 'identity'),
    edge('web', 'data', 'expense request'),
    edge('data', 'view', 'updated data'),
  ],
  ['auth', 'web', 'data', 'view']
)
architectures[2] = conceptual(
  'Contest data collection and analysis sit behind a React interface and an Express API.',
  [
    node(
      'web',
      'Review interface',
      'React · Vite',
      'The interface starts a review and presents the result.',
      0
    ),
    node(
      'api',
      'Analysis backend',
      'Node.js · Express',
      'The backend coordinates collection and plagiarism-checking work.',
      1
    ),
    node(
      'db',
      'Stored records',
      'MongoDB',
      'MongoDB stores application and collected contest records.',
      2
    ),
    node(
      'collect',
      'Data collection',
      'Puppeteer',
      'Browser automation gathers the contest data needed by the application.',
      4
    ),
  ],
  [
    edge('web', 'api', 'review request'),
    edge('api', 'collect', 'collect'),
    edge('collect', 'db', 'store'),
    edge('api', 'db', 'query'),
  ],
  ['web', 'api', 'collect', 'db']
)
architectures[3] = conceptual(
  'The Android application captures notes and uses Firebase for its backend data.',
  [
    node(
      'input',
      'Capture a note',
      'Android interface',
      'A user writes or edits a note on the device.',
      0
    ),
    node(
      'app',
      'Application logic',
      'Java',
      'The Android application coordinates the note-taking workflow.',
      1
    ),
    node(
      'data',
      'Backend data',
      'Firebase',
      'Firebase provides the backend used by the project. Specific offline guarantees are not asserted here.',
      2
    ),
  ],
  [edge('input', 'app', 'user action'), edge('app', 'data', 'save / retrieve')],
  ['input', 'app', 'data']
)
architectures[4] = conceptual(
  'A Python computer-vision workflow explores emotion patterns in image data.',
  [
    node(
      'data',
      'Image dataset',
      'Kaggle dataset',
      'Image examples provide the input for the experiment.',
      0
    ),
    node(
      'process',
      'Image processing',
      'Python · OpenCV',
      'OpenCV processes visual inputs for the emotion-detection experiment.',
      1
    ),
    node(
      'result',
      'Emotion output',
      'Experimental result',
      'The workflow produces an emotion-related result. No accuracy or production validation is claimed.',
      2
    ),
  ],
  [
    edge('data', 'process', 'image input'),
    edge('process', 'result', 'analysis'),
  ],
  ['data', 'process', 'result']
)
architectures[5] = conceptual(
  'A graph representation makes circular relationships in market data easier to investigate.',
  [
    node(
      'data',
      'Market relationships',
      'Input data',
      'Relationship data is supplied to the analysis workflow.',
      0
    ),
    node(
      'graph',
      'Graph construction',
      'Python',
      'Entities and their relationships are represented as nodes and edges.',
      1
    ),
    node(
      'detect',
      'Cycle analysis',
      'Graph techniques',
      'The analysis looks for circular patterns in the relationship graph.',
      2
    ),
    node(
      'review',
      'Review candidates',
      'Investigation output',
      'Detected patterns are candidates for review, not proof of fraud.',
      5
    ),
  ],
  [
    edge('data', 'graph', 'build graph'),
    edge('graph', 'detect', 'traverse'),
    edge('detect', 'review', 'flag patterns'),
  ],
  ['data', 'graph', 'detect', 'review']
)
