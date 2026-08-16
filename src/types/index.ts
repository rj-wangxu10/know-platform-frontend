// ============ 基础类型 ============

export interface User {
  id: string;
  username: string;
  realName: string;
  email: string;
  phone?: string;
  employeeId?: string;
  avatar?: string;
  orgId: string;
  orgName: string;
  roles: string[];
  userGroups: string[];
  status: 'active' | 'disabled';
  createdAt: string;
  lastLoginAt?: string;
}

export interface Organization {
  id: string;
  name: string;
  code: string;
  parentId: string | null;
  leader?: string;
  memberCount: number;
  children?: Organization[];
}

export interface UserGroup {
  id: string;
  name: string;
  memberCount: number;
  roles: string[];
  description: string;
  members?: UserGroupMember[];
}

export interface UserGroupMember {
  id: string;
  name: string;
  type: 'user' | 'agent' | 'mcp' | 'skill';
  joinedAt: string;
  remark?: string;
}

export interface Role {
  id: string;
  name: string;
  type: 'system' | 'custom';
  permissionCount: number;
  userCount: number;
  description?: string;
  permissions?: PermissionMatrix;
}

export interface PermissionMatrix {
  functional: Record<string, Record<string, 'allow' | 'deny' | 'na'>>;
  dataScope: {
    kbScope: 'all' | 'specified' | 'self';
    specifiedKbs?: string[];
    canEditOrgDoc: boolean;
    canEditAllDoc: boolean;
    canDownloadDoc: boolean;
  };
  api: Record<string, boolean>;
}

export type AIUserType = 'agent' | 'mcp' | 'skill' | 'api_client';

export interface AIUser {
  id: string;
  name: string;
  type: AIUserType;
  description?: string;
  roleId: string;
  roleName: string;
  apiKey: string;
  status: 'active' | 'disabled';
  authMethod: 'api_key' | 'oauth2';
  callbackUrl?: string;
  ipWhitelist?: string[];
  accessibleKbs?: string[];
  accessLimits?: {
    apiRestriction: boolean;
    allowedApis?: string[];
    timeRestriction: boolean;
    timeRange?: [string, string];
    qpsLimit?: number;
    allowDownload: boolean;
  };
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  operator: string;
  operatorType: 'user' | 'agent' | 'mcp' | 'skill';
  action: string;
  resource: string;
  resourceId: string;
  result: 'success' | 'fail';
  detail?: string;
  ip: string;
}

// ============ 知识库类型 ============

export interface KnowledgeBase {
  id: string;
  name: string;
  description?: string;
  icon: string;
  category: string;
  categoryName: string;
  docCount: number;
  chunkCount: number;
  embeddingModel: string;
  chunkTemplate: string;
  visibility: 'public' | 'controlled' | 'private';
  creator: string;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'parsing' | 'error';
  tags?: string[];
}

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  path?: string;
  kbCount?: number;
  docCount?: number;
  children?: Category[];
}

export interface ChunkTemplate {
  id: string;
  name: string;
  type: 'preset' | 'custom';
  basedOn?: string;
  icon: string;
  description: string;
  applicableFormats: string[];
  usageCount?: number;
  config: ChunkTemplateConfig;
}

export interface ChunkTemplateConfig {
  chunkTokenNum: number;
  delimiter: string[];
  layoutRecognize: string;
  autoKeywords: boolean;
  keywordCount?: number;
  autoQuestions: boolean;
  questionCount?: number;
  raptor: boolean;
  knowledgeGraph: boolean;
  html4excel?: boolean;
  visionModel?: string;
  pages?: string;
  tableColumnMode?: string;
}

export interface Document {
  id: string;
  name: string;
  kbId: string;
  kbName: string;
  category: string;
  size: number;
  format: string;
  chunkCount: number;
  status: 'ready' | 'parsing' | 'pending' | 'error';
  progress?: number;
  uploader: string;
  uploadedAt: string;
  tags?: string[];
  canEdit?: boolean;
  canDelete?: boolean;
  canDownload?: boolean;
}

export interface Chunk {
  id: string;
  index: number;
  content: string;
  tokenCount: number;
  keywords?: string[];
  questions?: string[];
}

export interface SearchResult {
  id: string;
  docName: string;
  kbName: string;
  category: string;
  content: string;
  score: number;
  chunkIndex: number;
  author: string;
  createdAt: string;
  format: string;
  size: string;
  canDownload?: boolean;
}

// ============ 分享类型 ============

export interface Share {
  id: string;
  contentName: string;
  contentType: 'document' | 'knowledge_base';
  shareMethod: 'link' | 'specified' | 'public';
  receiver: string;
  receiverCount?: number;
  accessCount: number;
  status: 'active' | 'pending' | 'expired' | 'cancelled';
  createdAt: string;
  expireAt?: string;
  shareUrl?: string;
  password?: string;
  permissions?: string[];
  hasWatermark?: boolean;
  maxAccess?: number;
}

export interface ShareAccessLog {
  id: string;
  accessTime: string;
  visitor: string;
  accessMethod: string;
  ip: string;
  operations: string[];
}

// ============ 交接类型 ============

export interface HandoverTask {
  id: string;
  taskNo: string;
  fromUser: string;
  fromOrg: string;
  toUser?: string;
  toOrg?: string;
  reason: string;
  expectedDate?: string;
  deadline: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: 'high' | 'medium' | 'low';
  assets: HandoverAssets;
  initiator?: string;
}

export interface HandoverAssets {
  knowledgeBases: HandoverAsset[];
  documents: HandoverAsset[];
  shares: HandoverAsset[];
  templates: HandoverAsset[];
  favorites: HandoverAsset[];
  reviews: HandoverAsset[];
  userGroups: HandoverAsset[];
  aiUsers: HandoverAsset[];
}

export interface HandoverAsset {
  id: string;
  name: string;
  count?: number;
  transferMethod?: string;
  targetPermission?: string;
  selected: boolean;
}

// ============ 模型类型 ============

export interface ModelProvider {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'inactive';
  apiBase: string;
  models: Model[];
}

export interface Model {
  id: string;
  name: string;
  provider: string;
  type: 'embedding' | 'chat' | 'vision' | 'asr' | 'reranker';
  dimension?: number;
  maxToken?: number;
  status: 'active' | 'inactive';
}

// ============ 个人空间类型 ============

export interface PersonalStat {
  accessibleKbs: number;
  recentDocs: number;
  favorites: number;
  myShares: number;
  sharedToMe: number;
  pendingShares: number;
}

export interface RecentDoc {
  id: string;
  name: string;
  kbName: string;
  accessedAt: string;
}

export interface FavoriteDoc {
  id: string;
  name: string;
  kbName: string;
}

// ============ 知识图谱类型 ============

export interface GraphNode {
  id: string;
  label: string;
  type: 'entity' | 'concept' | 'document' | 'person' | 'org' | 'technology' | 'event';
  properties?: Record<string, string>;
  weight?: number;
  docId?: string;
  docName?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  type: 'related_to' | 'belongs_to' | 'created_by' | 'uses' | 'mentions' | 'part_of' | 'depends_on' | 'references';
  weight?: number;
}

export interface KnowledgeGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphEntity {
  id: string;
  name: string;
  type: string;
  typeLabel: string;
  mentionCount: number;
  docCount: number;
  relations: number;
  source: string;
  confidence: number;
  extractedAt: string;
}

export interface GraphRelation {
  id: string;
  sourceEntity: string;
  sourceType: string;
  relation: string;
  targetEntity: string;
  targetType: string;
  confidence: number;
  docName: string;
  extractedAt: string;
}

export interface GraphBuildTask {
  id: string;
  kbId: string;
  kbName: string;
  docCount: number;
  entityCount: number;
  relationCount: number;
  status: 'completed' | 'processing' | 'pending' | 'failed';
  progress?: number;
  model: string;
  startedAt: string;
  completedAt?: string;
  duration?: string;
}
